import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { useAuth } from '@/hooks/useAuth';
import { isHomeSocialFeedKey, liveListKey } from '@/hooks/useFeed';
import {
  checkinCtaTitle,
  isCheckinPrimary,
  isSubmittedCheckin,
  type ChallengeCheckin,
  type CheckinPhase,
} from '@/lib/challengeCheckin';
import { incrementDaysCompleted } from '@/lib/checkin/progress';
import { checkinPointValue } from '@/lib/challengePoints';
import { parseChallengeCheckin, saveCheckinProof, submitCheckin } from '@/lib/challenges/stagedCheckin';
import { parseProofParts, proofImageUrls } from '@/lib/challengeProofs';
import { cancelCheckoutReminder, scheduleCheckoutReminder } from '@/lib/health/localNudges';
import { usesComparablePointsScoring, usesPointsBoard } from '@/lib/challengeExperience';
import { allowsMultiCheckin } from '@/lib/loggable';
import { heroRingActive } from '@/lib/challengeStart';
import { supabase } from '@/lib/supabase';
import type { Challenge } from '@/lib/types';
import {
  challengeClockTz,
  checkinPeriodKey,
  checkinPeriodKeyCandidates,
  normalizePeriodKey,
  periodKeyFor,
  type CheckinPeriodChallenge,
} from '@/lib/checkinPeriod';
import { dateStampInZone } from '@/lib/officialDays';
import { HOME_PULSE_KEY } from '@/lib/homePulse';
import { OFFICIAL_COIN_DAYS_KEY, OFFICIAL_COIN_KEY, type OfficialCoinDay, type OfficialCoinStatus } from '@/hooks/useOfficialCoin';
import { isOfficialCoinChallenge, officialCoinDateStamp, officialCoinKind } from '@/lib/officialCoin';
import { isOfficialSeriesChallenge } from '@/lib/officialSeries';
import { officialBoardDayComplete } from '@/lib/checkin/officialDay';
import { getErrorMessage } from '@/utils/errors';
import { reportAppError } from '@/lib/appErrors';
import { checkedInForCurrentPeriod } from '@/lib/lobbyChallenge';
import { mergeFeedMediaIntoParts, mergePeriodCheckinRows, periodCheckinIds, rowMatchesOfficialPeriod } from '@/lib/checkin/periodMerge';
import { signedProofUrl } from '@/utils/upload';

const CHECKIN_COLUMNS =
  'id, user_id, challenge_id, period_key, status, proof_parts, pre_selfie_url, post_selfie_url, hr_monitor_url, notes, metric_values, health_workout_id, workout_submission_id, started_at, submitted_at, created_at, updated_at, logged_by';

type PeriodChallenge = CheckinPeriodChallenge & {
  frequency?: string | null;
  target_count?: number | null;
  days_required?: number | null;
  length_value?: number | null;
  challenge_type?: string | null;
  scoring_method?: string | null;
  comparable_points_config?: unknown;
  scoring_config?: unknown;
  is_official?: boolean | null;
  category?: string | null;
};

export type ChallengeCheckinView = ChallengeCheckin & {
  phase: CheckinPhase;
  ctaTitle: string;
  isPrimary: boolean;
};

function checkinQueryKey(challengeId: string | undefined, userId: string | undefined) {
  return ['challenge-checkin', challengeId, userId] as const;
}

function writeCheckinCache(
  queryClient: ReturnType<typeof useQueryClient>,
  challengeId: string,
  userId: string,
  row: ChallengeCheckin,
) {
  queryClient.setQueriesData({ queryKey: checkinQueryKey(challengeId, userId) }, asView(row));
}

function isMissingRelation(message: string): boolean {
  const text = message.toLowerCase();
  return (
    text.includes('does not exist') ||
    text.includes('schema cache') ||
    text.includes('42p01') ||
    text.includes('42703') ||
    text.includes('pgrst')
  );
}

async function fetchPostsMediaForCheckins(checkinIds: string[]): Promise<string[]> {
  if (checkinIds.length === 0) {
    return [];
  }
  const result = await supabase
    .from('posts')
    .select('media_urls, created_at')
    .in('checkin_id', checkinIds)
    .order('created_at', { ascending: true });
  if (result.error) {
    return [];
  }
  const urls: string[] = [];
  for (const row of result.data ?? []) {
    const list = Array.isArray((row as { media_urls?: unknown }).media_urls)
      ? ((row as { media_urls: unknown[] }).media_urls)
      : [];
    for (const item of list) {
      const url = String(item ?? '').trim();
      if (url) {
        urls.push(url);
      }
    }
  }
  return urls;
}

async function fetchPeriodCheckin(
  challengeId: string,
  userId: string,
  date: string,
): Promise<ChallengeCheckin | null> {
  const result = await supabase
    .from('challenge_checkins')
    .select(CHECKIN_COLUMNS)
    .eq('challenge_id', challengeId)
    .eq('user_id', userId)
    .eq('period_key', date)
    .order('created_at', { ascending: true });
  if (result.error) {
    if (isMissingRelation(result.error.message)) {
      return null;
    }
    reportAppError({
      route: 'checkin_fetch',
      error: result.error,
      payload: { challenge_id: challengeId },
    });
    throw new Error(getErrorMessage(result.error));
  }
  const rows = ((result.data ?? []) as Record<string, unknown>[]);
  const merged = mergePeriodCheckinRows(rows);
  if (!merged) {
    return null;
  }
  const feedUrls = await fetchPostsMediaForCheckins(periodCheckinIds(rows));
  if (feedUrls.length > 0) {
    merged.proof_parts = mergeFeedMediaIntoParts(parseProofParts(merged.proof_parts), feedUrls);
  }
  return hydrateCheckin(merged);
}

async function hydrateCheckin(data: Record<string, unknown>): Promise<ChallengeCheckin> {
  const parsed = parseChallengeCheckin(data);
  const parts = { ...parsed.proof_parts };
  await Promise.all(
    Object.entries(parts).map(async ([id, part]) => {
      const signed = await Promise.all(
        proofImageUrls(part).map(async (url) => (await signedProofUrl(url)) ?? url),
      );
      if (signed.length === 0 && !part.url) {
        return;
      }
      parts[id] = {
        ...part,
        url: signed[0] ?? ((await signedProofUrl(part.url)) ?? part.url),
        urls: signed,
      };
    }),
  );
  const signLegacy = async (url?: string | null) => {
    const raw = String(url ?? '').trim();
    if (!raw) {
      return null;
    }
    return (await signedProofUrl(raw)) ?? raw;
  };
  return {
    ...parsed,
    proof_parts: parts,
    pre_selfie_url: await signLegacy(parsed.pre_selfie_url),
    post_selfie_url: await signLegacy(parsed.post_selfie_url),
    hr_monitor_url: await signLegacy(parsed.hr_monitor_url),
  };
}

function isSubmittedToday(
  row: { status?: string | null; submitted_at?: string | null; period_key?: unknown },
  challenge?: PeriodChallenge | null,
): boolean {
  if (!isSubmittedCheckin(row)) {
    return false;
  }
  const key = normalizePeriodKey(row.period_key);
  if (key && key === checkinPeriodKey(challenge)) {
    return true;
  }
  if (!row.submitted_at) {
    return false;
  }
  const submitted = new Date(row.submitted_at);
  if (Number.isNaN(submitted.getTime())) {
    return false;
  }
  const tz = challengeClockTz(challenge);
  return dateStampInZone(submitted, tz) === checkinPeriodKey(challenge);
}

export async function fetchCheckinHistory(
  challengeId: string,
  userId: string,
): Promise<
  Array<{
    period_key: string | null;
    status: string | null;
    submitted_at: string | null;
    proof_parts: unknown;
    metric_values?: unknown;
  }>
> {
  const recent = await supabase
    .from('challenge_checkins')
    .select('period_key, status, submitted_at, proof_parts, metric_values')
    .eq('challenge_id', challengeId)
    .eq('user_id', userId)
    .order('period_key', { ascending: false })
    .limit(120);
  if (recent.error) {
    if (isMissingRelation(recent.error.message)) {
      return [];
    }
    throw new Error(getErrorMessage(recent.error));
  }
  return (recent.data ?? []) as Array<{
    period_key: string | null;
    status: string | null;
    submitted_at: string | null;
    proof_parts: unknown;
    metric_values?: unknown;
  }>;
}

export function useCheckinHistory(
  challengeId: string | undefined,
  enabled = true,
  subjectUserId?: string | null,
) {
  const { user } = useAuth();
  const userId = subjectUserId?.trim() || user?.id;
  return useQuery({
    queryKey: ['checkin-history', challengeId, userId],
    enabled: Boolean(challengeId && userId && enabled),
    queryFn: () => fetchCheckinHistory(challengeId!, userId!),
  });
}

function isOfficialPeriodChallenge(challenge?: PeriodChallenge | null): boolean {
  return Boolean(
    challenge && (isOfficialSeriesChallenge(challenge) || isOfficialCoinChallenge(challenge as never)),
  );
}

/**
 * Official Weekly and Monthly share one period. An empty row for today's key must not hide
 * the check-in that already has the selfies.
 */
async function fetchMergedOfficialCheckin(
  challengeId: string,
  userId: string,
  challenge: PeriodChallenge | null | undefined,
  key: string,
): Promise<ChallengeCheckin | null> {
  const recent = await supabase
    .from('challenge_checkins')
    .select(CHECKIN_COLUMNS)
    .eq('challenge_id', challengeId)
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(12);
  if (recent.error) {
    if (isMissingRelation(recent.error.message)) {
      return null;
    }
    throw new Error(getErrorMessage(recent.error));
  }
  if (isOfficialCoinChallenge(challenge as never)) {
    const today = normalizePeriodKey(key) || officialCoinDateStamp(new Date());
    const exactRows = ((recent.data ?? []) as unknown as Record<string, unknown>[]).filter(
      (row) => normalizePeriodKey(row.period_key) === today,
    );
    const mergedToday = mergePeriodCheckinRows(exactRows);
    if (!mergedToday) {
      return null;
    }
    const feedUrls = await fetchPostsMediaForCheckins(periodCheckinIds(exactRows));
    if (feedUrls.length > 0) {
      mergedToday.proof_parts = mergeFeedMediaIntoParts(parseProofParts(mergedToday.proof_parts), feedUrls);
    }
    return hydrateCheckin(mergedToday);
  }
  const candidates = new Set(checkinPeriodKeyCandidates(challenge).map(normalizePeriodKey));
  if (key) {
    candidates.add(key);
  }
  const zone = challengeClockTz(challenge);
  const rows = ((recent.data ?? []) as unknown as Record<string, unknown>[]).filter((row) =>
    rowMatchesOfficialPeriod(row, [...candidates], zone),
  );
  const merged = mergePeriodCheckinRows(rows);
  if (!merged) {
    return null;
  }
  if (allowsMultiCheckin(challenge) && isSubmittedCheckin(merged as ChallengeCheckin)) {
    return null;
  }
  const feedUrls = await fetchPostsMediaForCheckins(periodCheckinIds(rows));
  if (feedUrls.length > 0) {
    merged.proof_parts = mergeFeedMediaIntoParts(parseProofParts(merged.proof_parts), feedUrls);
  }
  return hydrateCheckin(merged);
}

export async function fetchCurrentPeriodCheckin(
  challengeId: string,
  userId: string,
  challenge?: PeriodChallenge | null,
  date?: string,
): Promise<ChallengeCheckin | null> {
  const key = normalizePeriodKey(date ?? periodKeyFor(challenge));
  // Official Coin: today's Chicago period only. Private / 30-Day / points stay on the lookup below.
  if (isOfficialCoinChallenge(challenge as never)) {
    const merged = await fetchMergedOfficialCheckin(challengeId, userId, challenge, key);
    return merged;
  }
  if (isOfficialPeriodChallenge(challenge)) {
    const merged = await fetchMergedOfficialCheckin(challengeId, userId, challenge, key);
    if (merged) {
      return merged;
    }
  }
  const exact = key ? await fetchPeriodCheckin(challengeId, userId, key) : null;
  if (exact && !(allowsMultiCheckin(challenge) && isSubmittedCheckin(exact))) {
    return exact;
  }
  const recent = await supabase
    .from('challenge_checkins')
    .select(CHECKIN_COLUMNS)
    .eq('challenge_id', challengeId)
    .eq('user_id', userId)
    .order('period_key', { ascending: false })
    .limit(12);
  if (recent.error) {
    if (isMissingRelation(recent.error.message)) {
      return null;
    }
    throw new Error(getErrorMessage(recent.error));
  }
  const candidates = new Set(checkinPeriodKeyCandidates(challenge).map(normalizePeriodKey));
  const rows = (recent.data ?? []) as Record<string, unknown>[];
  const periodRows = rows.filter((row) => candidates.has(normalizePeriodKey(row.period_key)));
  const merged = mergePeriodCheckinRows(periodRows.length > 0 ? periodRows : rows.filter((row) =>
    isSubmittedToday(
      {
        status: typeof row.status === 'string' ? row.status : null,
        submitted_at: typeof row.submitted_at === 'string' ? row.submitted_at : null,
        period_key: row.period_key,
      },
      challenge,
    ),
  ));
  if (!merged) {
    return null;
  }
  if (allowsMultiCheckin(challenge) && isSubmittedCheckin(merged)) {
    return null;
  }
  const feedUrls = await fetchPostsMediaForCheckins(periodCheckinIds(periodRows.length > 0 ? periodRows : [merged]));
  if (feedUrls.length > 0) {
    merged.proof_parts = mergeFeedMediaIntoParts(parseProofParts(merged.proof_parts), feedUrls);
  }
  return hydrateCheckin(merged);
}

function phaseFromRow(row: ChallengeCheckin | null): CheckinPhase {
  if (!row) {
    return 'none';
  }
  if (isSubmittedCheckin(row)) {
    return 'submitted';
  }
  return row.status;
}

function asView(row: ChallengeCheckin | null): ChallengeCheckinView {
  const phase = phaseFromRow(row);
  return {
    ...(row ?? {
      id: '',
      user_id: '',
      challenge_id: '',
      period_key: '',
      status: 'in_progress',
      proof_parts: {},
      started_at: '',
      created_at: '',
    }),
    phase,
    ctaTitle: checkinCtaTitle(phase),
    isPrimary: isCheckinPrimary(phase),
  };
}

export function useSubmittedCheckinCount(
  challengeId: string | undefined,
  challenge?: {
    status?: string | null;
    starts_at?: string | null;
    ends_at?: string | null;
  } | null,
) {
  const { user } = useAuth();
  const liveWindow = heroRingActive(challenge?.status);
  const windowKey = liveWindow ? (challenge?.starts_at ?? 'live') : 'not-live';

  return useQuery({
    queryKey: ['submitted-checkins', challengeId, user?.id, windowKey],
    enabled: Boolean(challengeId && user?.id),
    queryFn: async (): Promise<number> => {
      if (!liveWindow) {
        return 0;
      }
      // Count live challenge_checkins only. posts.hidden_from_home must not join or filter this.
      let query = supabase
        .from('challenge_checkins')
        .select('id', { count: 'exact', head: true })
        .eq('challenge_id', challengeId!)
        .eq('user_id', user!.id)
        .eq('status', 'submitted')
        .not('submitted_at', 'is', null);
      const { count, error } = await query;
      if (error) {
        if (isMissingRelation(error.message)) {
          return 0;
        }
        throw new Error(getErrorMessage(error));
      }
      return Math.max(0, count ?? 0);
    },
  });
}

export function usePeriodCheckin(
  challengeId: string | undefined,
  challenge?: PeriodChallenge | null,
  subjectUserId?: string | null,
  /** Official Coin only. A past Chicago day. Omitted means today. */
  dateOverride?: string | null,
) {
  const { user } = useAuth();
  const userId = subjectUserId?.trim() || user?.id;
  const date = dateOverride || periodKeyFor(challenge);
  const official = isOfficialPeriodChallenge(challenge);

  return useQuery({
    queryKey: [
      ...checkinQueryKey(challengeId, userId),
      challengeClockTz(challenge),
      date,
      String((challenge as { official_kind?: string | null } | null | undefined)?.official_kind ?? ''),
      String(challenge?.series_id ?? ''),
    ],
    enabled: Boolean(challengeId && userId && challenge),
    refetchInterval: official ? 30_000 : false,
    queryFn: async (): Promise<ChallengeCheckinView> => {
      const row = await fetchCurrentPeriodCheckin(challengeId!, userId!, challenge, date);
      return asView(row);
    },
  });
}

export function useSaveCheckinProof(challengeId: string | undefined) {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: saveCheckinProof,
    onSuccess: (row) => {
      if (!challengeId || !user?.id) {
        return;
      }
      writeCheckinCache(queryClient, challengeId, row.user_id || user.id, row);
      const cached = queryClient.getQueryData<Challenge>(['challenge', challengeId]);
      if (usesComparablePointsScoring(cached)) {
        void queryClient.invalidateQueries({ queryKey: liveListKey(challengeId) });
        void queryClient.invalidateQueries({ queryKey: ['challenge-participants', challengeId] });
        void queryClient.invalidateQueries({ queryKey: ['my-participation', challengeId] });
      } else {
        void queryClient.invalidateQueries({
          predicate: (query) => isHomeSocialFeedKey(query.queryKey),
        });
      }
      void queryClient.invalidateQueries({ queryKey: ['challenge-checkin'] });
      void queryClient.invalidateQueries({ queryKey: ['loggable-challenge'] });
      void queryClient.invalidateQueries({ queryKey: ['checkin-history'] });
      if (row.post_selfie_url || row.status === 'submitted') {
        void cancelCheckoutReminder(row.id);
      } else if (row.status === 'in_progress' || row.status === 'ready') {
        void scheduleCheckoutReminder({
          checkinId: row.id,
          challengeId,
          userId: user.id,
          beganAt: row.started_at,
          minMinutes: cached?.min_minutes,
          frequency: cached?.frequency,
          startsAt: cached?.starts_at,
          isOfficial: cached?.is_official,
          seriesId: cached?.series_id,
          timezone: cached?.timezone,
          daysRequired: cached?.days_required,
          dayWindows: cached?.day_windows,
        });
      }
    },
  });
}

export function useSubmitCheckin(
  challengeId: string | undefined,
  forUserId?: string | null,
  opts?: { officialCoin?: boolean },
) {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const officialCoin = Boolean(opts?.officialCoin);

  return useMutation({
    mutationFn: (vars?: { countDay?: boolean; periodKey?: string | null }) =>
      submitCheckin(challengeId!, forUserId, { officialCoin, periodKey: vars?.periodKey }),
    onSuccess: (row, vars) => {
      if (row?.id) {
        void cancelCheckoutReminder(row.id);
      }
      if (!challengeId) {
        return;
      }
      if (row && user?.id) {
        const subjectId = row.user_id || forUserId?.trim() || user.id;
        const cachedChallenge = queryClient.getQueryData<Challenge>(['challenge', challengeId]);
        if (allowsMultiCheckin(cachedChallenge)) {
          queryClient.setQueriesData({ queryKey: checkinQueryKey(challengeId, subjectId) }, asView(null));
        } else {
          writeCheckinCache(queryClient, challengeId, subjectId, row);
        }
        const countDay = vars?.countDay !== false;
        const bumpPoints =
          usesPointsBoard(cachedChallenge) && !usesComparablePointsScoring(cachedChallenge);
        const award = bumpPoints ? checkinPointValue(cachedChallenge) : 0;
        const roomIds = new Set<string>([challengeId]);
        if (officialCoin && countDay) {
          for (const [, status] of queryClient.getQueriesData<OfficialCoinStatus>({
            queryKey: [OFFICIAL_COIN_KEY],
          })) {
            const weeklyId = status?.weekly?.challenge.id;
            const monthlyId = status?.monthly?.challenge.id;
            if (weeklyId) {
              roomIds.add(weeklyId);
            }
            if (monthlyId) {
              roomIds.add(monthlyId);
            }
          }
        }
        for (const roomId of roomIds) {
          const pointsHere = roomId === challengeId && bumpPoints;
          queryClient.setQueryData<ChallengeParticipantLike[]>(
            ['challenge-participants', roomId],
            (current) =>
              (current ?? []).map((item) =>
                item.user_id === subjectId
                  ? {
                      ...item,
                      days_completed: incrementDaysCompleted(Number(item.days_completed) || 0, !countDay),
                      points: pointsHere ? (Number(item.points) || 0) + award : item.points,
                    }
                  : item,
              ),
          );
          queryClient.setQueryData(
            ['my-participation', roomId, user.id],
            (current: ChallengeParticipantLike | null | undefined) =>
              current
                ? {
                    ...current,
                    days_completed: incrementDaysCompleted(Number(current.days_completed) || 0, !countDay),
                    points: pointsHere ? (Number(current.points) || 0) + award : current.points,
                  }
                : current,
          );
        }
        queryClient.setQueriesData<number>(
          { queryKey: ['submitted-checkins', challengeId] },
          (current) => incrementDaysCompleted(Number(current) || 0, !countDay),
        );
        if (officialCoin && countDay) {
          const periodKey =
            normalizePeriodKey(row.period_key) || officialCoinDateStamp(row.submitted_at || new Date());
          queryClient.setQueriesData<Map<string, OfficialCoinDay[]>>(
            { queryKey: [OFFICIAL_COIN_DAYS_KEY] },
            (current) => {
              if (!current || !periodKey) {
                return current;
              }
              const next = new Map(current);
              const list = [...(next.get(subjectId) ?? [])];
              if (list.some((item) => item.periodKey === periodKey)) {
                return current;
              }
              list.push({
                day: list.length + 1,
                periodKey,
                userId: subjectId,
                checkinId: row.id,
                postId: null,
              });
              list.sort((a, b) => a.periodKey.localeCompare(b.periodKey));
              next.set(
                subjectId,
                list.map((item, index) => ({ ...item, day: index + 1 })),
              );
              return next;
            },
          );
        }
      }
      const cachedForFeed = queryClient.getQueryData<Challenge>(['challenge', challengeId]);
      if (usesComparablePointsScoring(cachedForFeed)) {
        void queryClient.invalidateQueries({ queryKey: liveListKey(challengeId) });
      } else {
        void queryClient.invalidateQueries({
          predicate: (query) => isHomeSocialFeedKey(query.queryKey),
        });
      }
      if (officialCoin) {
        // One Send lands on both rooms. Refresh the sibling Board and Live too.
        void queryClient.invalidateQueries({ queryKey: ['challenge-participants'] });
        void queryClient.invalidateQueries({ queryKey: ['my-participation'] });
        void queryClient.invalidateQueries({ queryKey: ['official-coin-days'] });
        void queryClient.invalidateQueries({ queryKey: ['submitted-checkins'] });
        void queryClient.invalidateQueries({ queryKey: [HOME_PULSE_KEY] });
      }
      void queryClient.invalidateQueries({ queryKey: ['workout-submission', challengeId] });
      void queryClient.invalidateQueries({ queryKey: ['challenge-completions', challengeId] });
      void queryClient.invalidateQueries({ queryKey: ['submitted-checkins', challengeId] });
      void queryClient.invalidateQueries({ queryKey: ['logged-workout-days', challengeId] });
      void queryClient.invalidateQueries({ queryKey: ['challenge-participants', challengeId] });
      void queryClient.invalidateQueries({ queryKey: ['my-participation', challengeId] });
      void queryClient.invalidateQueries({ queryKey: ['period-misses', challengeId] });
      void queryClient.invalidateQueries({ queryKey: ['my-challenge-progress'] });
      void queryClient.invalidateQueries({ queryKey: ['challenge', challengeId] });
      void queryClient.invalidateQueries({ queryKey: ['loggable-challenge'] });
      void queryClient.invalidateQueries({ queryKey: ['challenge-checkin'] });
      void queryClient.invalidateQueries({ queryKey: ['checkin-history'] });
      void queryClient.invalidateQueries({ queryKey: ['notifications'] });
      void queryClient.invalidateQueries({ queryKey: ['profile'] });
    },
  });
}

type ChallengeParticipantLike = {
  user_id: string;
  days_completed?: number | null;
  points?: number | null;
};

export function parseCheckinParts(value: unknown) {
  return parseProofParts(value);
}

export function useLobbyTodayCheckins(
  challenges: Array<CheckinPeriodChallenge & { id: string }>,
) {
  const { user } = useAuth();
  const ids = challenges.map((row) => row.id).filter(Boolean);
  return useQuery({
    queryKey: ['lobby-today-checkins', user?.id, ids.join(',')],
    enabled: Boolean(user?.id) && ids.length > 0,
    queryFn: async (): Promise<Set<string>> => {
      const { data, error } = await supabase
        .from('challenge_checkins')
        .select('challenge_id, period_key, status, submitted_at, proof_parts, pre_selfie_url, post_selfie_url, hr_monitor_url, health_workout_id')
        .eq('user_id', user!.id)
        .in('challenge_id', ids);
      if (error) {
        throw new Error(getErrorMessage(error));
      }
      const byId = new Map(challenges.map((row) => [row.id, row]));
      const submitted = new Set<string>();
      const officialHits = new Set<string>();
      for (const row of data ?? []) {
        const challengeId = String((row as { challenge_id?: string }).challenge_id ?? '');
        const challenge = byId.get(challengeId);
        if (!challengeId || !challenge) {
          continue;
        }
        const kind = officialCoinKind(challenge);
        if (kind) {
          const onToday =
            normalizePeriodKey((row as { period_key?: unknown }).period_key) === checkinPeriodKey(challenge);
          if (onToday && officialBoardDayComplete(challenge, row as never)) {
            officialHits.add(kind);
          }
          continue;
        }
        if (checkedInForCurrentPeriod(row, challenge)) {
          submitted.add(challengeId);
        }
      }
      if (officialHits.size > 0) {
        for (const challenge of challenges) {
          if (officialCoinKind(challenge)) {
            submitted.add(challenge.id);
          }
        }
      }
      return submitted;
    },
  });
}
