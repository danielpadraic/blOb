import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Alert, Platform, Pressable, ScrollView, TextInput, useWindowDimensions, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useQueryClient } from '@tanstack/react-query';

import { Avatar } from '@/components/ui/Avatar';
import { AppText } from '@/components/ui/AppText';
import { ChromeOverlay } from '@/components/ui/ChromeOverlay';
import { Input } from '@/components/ui/Input';
import { KeyboardFormShell } from '@/components/ui/KeyboardFormShell';
import { GoalRing } from '@/components/dashboard/GoalRing';
import { MascotState } from '@/components/mascot/MascotState';
import { useAuth } from '@/hooks/useAuth';
import { useMyInterests } from '@/hooks/useInterests';
import { useFriendCount } from '@/hooks/useSocial';
import { sourceChipLabel, useFitnessDashboard, type DashboardChip } from '@/hooks/useFitnessDashboard';
import {
  dismissHomePrompt,
  homePromptVisible,
  hydrateHomePrompt,
  markHomeVisited,
} from '@/lib/dashboard/homePrompt';
import { HOME_QUERY_TYPE_OR } from '@/lib/homeFeed';
import { readDashboardRange, writeDashboardRange } from '@/lib/dashboard/rangeChoice';
import type { DayMark } from '@/lib/dashboard/calendar';
import { cardioLines, exerciseChipNames, muscleChipKeys, muscleLabel, poundChart, poundEmptyCopy } from '@/lib/dashboard/effort';
import { isMuscleKey } from '@/lib/lift/muscles';
import { weekdayLetter } from '@/lib/dashboard/calendar';
import { dashboardZone, rangeWindowLabel, type DashboardRange } from '@/lib/dashboard/range';
import {
  convertGoalAmount,
  daysInMonth,
  daysInYear,
  DEFAULT_RING_GOALS,
  exerciseGoalEdited,
  exerciseSeedFromInterests,
  readRingGoals,
  ringProgress,
  ringTotals,
  scaledRingGoal,
  writeRingGoals,
  type GoalCadence,
  type RingGoals,
} from '@/lib/dashboard/ringGoals';
import { isWideDashboardWindow } from '@/lib/dashboard/wide';
import { copy } from '@/lib/copy';
import { healthHowToLine } from '@/lib/health/howTo';
import { useHealthLogPrompt } from '@/hooks/useHealthLogPrompt';
import { formatHealthDuration } from '@/lib/health/durationChip';
import { checkinSubmitHref, MULTI_CHECKIN_HREF } from '@/lib/routes';
import { getHealthProvider } from '@/services/health';
import { reportAppError } from '@/lib/appErrors';
import { tabBarLift, THEME, themeShadow } from '@/lib/theme';
import type { Profile } from '@/lib/types';
import { supabase } from '@/lib/supabase';
import { getErrorMessage } from '@/utils/errors';
import { useQuery } from '@tanstack/react-query';

const RANGES: DashboardRange[] = ['today', 'week', 'last7', 'month', 'last30', 'year', 'custom'];
const RANGE_LABEL: Record<DashboardRange, string> = {
  today: 'Today',
  week: 'Week',
  last7: 'Last 7 days',
  month: 'Month',
  last30: 'Last 30 days',
  year: 'Year',
  custom: 'Custom',
};

const PHONE_CHIPS: DashboardChip[] = ['fitness', 'challenges', 'sleep', 'nutrition', 'all'];
const CHIP_LABEL: Record<DashboardChip, string> = {
  fitness: 'Fitness',
  challenges: 'Challenges',
  sleep: 'Sleep',
  nutrition: 'Nutrition',
  all: 'All',
};

export function FitnessDashboard({ profile }: { profile: Profile }) {
  const router = useRouter();
  const { signOut } = useAuth();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const wide = isWideDashboardWindow(width, Platform.OS);
  const friends = useFriendCount(profile.id);
  const [range, setRange] = useState<DashboardRange>('week');
  const [customStart, setCustomStart] = useState('');
  const [customEnd, setCustomEnd] = useState('');
  const [chip, setChip] = useState<DashboardChip>('fitness');
  const [muscle, setMuscle] = useState<string | null>(null);
  const [exercise, setExercise] = useState<string | null>(null);
  const [cardioType, setCardioType] = useState<string | null>(null);
  const [barHint, setBarHint] = useState('');
  const [ringHint, setRingHint] = useState('');
  const workoutPrompt = useHealthLogPrompt();
  const [openDay, setOpenDay] = useState<string | null>(null);
  const [goals, setGoals] = useState<RingGoals>(DEFAULT_RING_GOALS);
  const [goalsOpen, setGoalsOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [exerciseLocked, setExerciseLocked] = useState(false);
  const [goalsReady, setGoalsReady] = useState(false);
  const exerciseSeeded = useRef(false);
  const interests = useMyInterests();
  const [promptTick, setPromptTick] = useState(0);
  const custom = range === 'custom' && customStart && customEnd ? { start: customStart, end: customEnd } : null;
  const dash = useFitnessDashboard(range, custom);
  const prompt = useQuery({
    queryKey: ['home-prompt', profile.id, promptTick],
    queryFn: async () => {
      await hydrateHomePrompt(profile.id);
      const posts = await supabase
        .from('posts')
        .select('id, created_at, author_id')
        .is('deleted_at', null)
        .or(HOME_QUERY_TYPE_OR)
        .or('hidden_from_home.is.null,hidden_from_home.eq.false')
        .order('created_at', { ascending: false })
        .limit(12);
      const rows = (posts.data ?? []) as Array<{ id: string; created_at: string; author_id: string }>;
      const next = rows.find((row) => row.author_id !== profile.id && homePromptVisible(profile.id, row.created_at));
      if (!next) {
        return null;
      }
      const person = await supabase
        .from('profiles')
        .select('display_name, username')
        .eq('id', next.author_id)
        .maybeSingle();
      const name =
        String(person.data?.display_name ?? '').trim() ||
        (person.data?.username ? `@${person.data.username}` : 'Someone');
      return { id: next.id, createdAt: next.created_at, name };
    },
  });

  useEffect(() => {
    void hydrateHomePrompt(profile.id).then(() => setPromptTick((n) => n + 1));
    void readDashboardRange().then((stored) => {
      setRange(stored.range);
      setCustomStart(stored.custom?.start ?? '');
      setCustomEnd(stored.custom?.end ?? '');
    });
    exerciseSeeded.current = false;
    setGoalsReady(false);
    void readRingGoals().then((stored) => {
      setGoals(stored.goals);
      setExerciseLocked(stored.exerciseEdited);
      setGoalsReady(true);
    });
  }, [profile.id]);

  function chooseRange(next: DashboardRange) {
    setRange(next);
    writeDashboardRange({
      range: next,
      custom: customStart && customEnd ? { start: customStart, end: customEnd } : null,
    });
  }

  function chooseCustom(start: string, end: string) {
    setCustomStart(start);
    setCustomEnd(end);
    writeDashboardRange({ range: 'custom', custom: start && end ? { start, end } : null });
  }

  const showFitness = chip === 'fitness' || chip === 'all';
  const showChallenges = chip === 'challenges' || chip === 'all' || chip === 'fitness';
  const model = dash.model;
  const muscles = muscleChipKeys(model.effortSessions);
  const exercises = muscle ? exerciseChipNames(model.effortSessions, muscle) : [];
  const axisLabel = (day: string) =>
    range === 'week' || range === 'last7' ? weekdayLetter(day) : day.slice(8, 10);
  const pounds = useMemo(
    () => poundChart(model.effortSessions, model.dayKeys, { muscle, exercise }, axisLabel),
    [axisLabel, exercise, model.dayKeys, model.effortSessions, muscle],
  );
  const poundChip = Boolean(muscle || exercise);
  const showPounds = pounds.total > 0 || poundChip;
  const poundEmptyName = exercise ? exercise : muscle && isMuscleKey(muscle) ? muscleLabel(muscle) : muscle;
  const cardio = useMemo(
    () => cardioLines(model.effortSessions, model.dayKeys, cardioType),
    [cardioType, model.dayKeys, model.effortSessions],
  );
  const sleepCard = model.bodyCards.find((card) => card.key === 'sleep') ?? null;
  const bodyCards = model.bodyCards.filter(
    (card) => card.key !== 'sleep' && card.key !== 'move' && card.key !== 'exercise' && card.key !== 'stand',
  );
  const exerciseSeed = useMemo(() => {
    const chips = interests.mine.data?.chips ?? [];
    return exerciseSeedFromInterests(
      chips.map((row) => ({
        label: row.catalog?.label ?? '',
        slug: row.catalog?.slug ?? '',
        room: row.catalog?.room_slug ?? '',
        qtyKind: row.catalog?.qty_kind ?? null,
        goalQty: row.goal_qty == null || row.goal_qty === '' ? null : Number(row.goal_qty),
        currentQty: row.current_qty == null || row.current_qty === '' ? null : Number(row.current_qty),
        goalPeriod: row.goal_qty_period,
        currentPeriod: row.qty_period,
      })),
    );
  }, [interests.mine.data?.chips]);
  useEffect(() => {
    if (!goalsReady || exerciseLocked || exerciseSeeded.current || interests.mine.isLoading) {
      return;
    }
    exerciseSeeded.current = true;
    if (!exerciseSeed) {
      return;
    }
    setGoals((current) => ({
      ...current,
      exercise: { amount: exerciseSeed.minutes, cadence: exerciseSeed.cadence },
    }));
  }, [exerciseLocked, exerciseSeed, goalsReady, interests.mine.isLoading]);
  const ringZone = dashboardZone(null);
  const ringValues = ringTotals(model.bodyDays, model.dayKeys, model.trainedMinutes);
  const windowText = rangeWindowLabel(model.dayKeys);
  const goalScale = {
    customDays: model.dayKeys.length,
    monthDays: ringZone ? daysInMonth(new Date(), ringZone) : model.dayKeys.length || 30,
    yearDays: ringZone ? daysInYear(new Date(), ringZone) : 365,
  };
  const ringView = (['move', 'exercise', 'stand'] as const).map((key) => {
    const goal = scaledRingGoal({
      amount: goals[key].amount,
      cadence: goals[key].cadence,
      range,
      ...goalScale,
    });
    const value = ringValues[key];
    const unit = key === 'move' ? 'cal' : key === 'exercise' ? 'min' : 'hr';
    const shown = key === 'stand' ? Math.round(value * 10) / 10 : Math.round(value);
    const goalShown = key === 'stand' ? Math.round(goal * 10) / 10 : Math.round(goal);
    const withUnit = `${shown} ${unit}`;
    const windowName = windowText ? `${RANGE_LABEL[range]} · ${windowText}` : RANGE_LABEL[range];
    return {
      key,
      value,
      progress: ringProgress(value, goal),
      inside: withUnit.length <= 6 ? withUnit : String(shown),
      name: key === 'move' ? 'MOVE' : key === 'exercise' ? 'EXERCISE' : 'STAND',
      compare: `${shown} / ${goalShown} ${unit}`,
      tap: `${key === 'move' ? 'Move' : key === 'exercise' ? 'Exercise' : 'Stand'} · ${shown} ${unit} of ${goalShown} ${unit} · ${windowName}`,
      color: key === 'stand' ? THEME.gold : key === 'exercise' ? THEME.circle : THEME.accent,
    };
  });
  const ringSource = model.bodyCards.find((card) => card.key === 'move' || card.key === 'exercise' || card.key === 'stand')?.source;
  const queryClient = useQueryClient();
  const friendCount = friends.data ?? 0;
  const liveCount = model.challenges.length;
  const meta = [
    friendCount > 0 ? `${friendCount} friends` : '',
    liveCount > 0 ? `${liveCount} live` : '',
  ].filter(Boolean);

  function openHome() {
    markHomeVisited(profile.id);
    router.navigate('/feed');
  }

  async function onSignOut() {
    if (signingOut) {
      return;
    }
    setSigningOut(true);
    try {
      await signOut();
      router.replace('/(auth)/login');
    } catch (error) {
      reportAppError({ route: 'profile/sign-out', error });
      Alert.alert('Couldn’t sign out', getErrorMessage(error));
    } finally {
      setSigningOut(false);
    }
  }

  return (
    <View style={{ flex: 1 }}>
    <ScrollView
      style={{ flex: 1 }}
      contentContainerStyle={{
        paddingTop: 10,
        paddingBottom: wide ? 32 : tabBarLift(insets.bottom) + 88,
        gap: 12,
      }}>
      <AppText style={{ fontSize: 28, fontWeight: '800', color: THEME.textPrimary }}>You</AppText>
      <View style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}>
        <Avatar uri={profile.avatar_url} name={profile.display_name ?? profile.username} size={64} />
        <View style={{ flex: 1, minWidth: 0 }}>
          <AppText style={{ fontSize: 22, fontWeight: '800', color: THEME.textPrimary }} numberOfLines={1}>
            {profile.display_name ?? profile.username}
          </AppText>
          <Pressable accessibilityRole="button" onPress={() => router.push('/profile/edit')}>
            <AppText style={{ color: THEME.textMuted }}>@{profile.username} · Edit profile</AppText>
          </Pressable>
          {meta.length > 0 ? (
            <AppText style={{ color: THEME.textMuted, marginTop: 2 }}>{meta.join(' · ')}</AppText>
          ) : null}
        </View>
      </View>

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        <TextButton title="Edit profile" onPress={() => router.push('/profile/edit')} filled />
        <TextButton
          title="View public"
          onPress={() =>
            router.push({ pathname: '/profile/u/[username]', params: { username: profile.username } })
          }
        />
        <TextButton title="Settings" onPress={() => router.push('/profile/account')} />
        <TextButton
          title={signingOut ? 'Signing out…' : 'Sign out'}
          disabled={signingOut}
          onPress={() => void onSignOut()}
        />
      </View>

      {workoutPrompt.workout && workoutPrompt.targets[0] ? (
        <View
          style={{
            backgroundColor: THEME.surface,
            borderRadius: 20,
            borderWidth: 1,
            borderColor: THEME.border,
            paddingHorizontal: 16,
            paddingVertical: 14,
            gap: 10,
            ...themeShadow('card'),
          }}>
          <AppText style={{ fontSize: 16, fontWeight: '800', color: THEME.textPrimary }}>
            {copy('health.prompt', 'gentle', {
              duration: formatHealthDuration(workoutPrompt.workout.durationSec) ?? '',
              activity: workoutPrompt.workout.activityLabel,
            })}
          </AppText>
          {workoutPrompt.targets.length > 1 ? (
            <AppText style={{ color: THEME.textMuted, fontSize: 13 }}>
              {workoutPrompt.targets.map((target) => target.title).filter(Boolean).join(' · ')}
            </AppText>
          ) : null}
          <View style={{ flexDirection: 'row', gap: 16, alignItems: 'center' }}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Begin check-in"
              onPress={() =>
                router.push(
                  workoutPrompt.targets.length === 1
                    ? checkinSubmitHref(workoutPrompt.targets[0].id)
                    : MULTI_CHECKIN_HREF,
                )
              }
              style={{
                backgroundColor: THEME.primary,
                borderRadius: 999,
                paddingHorizontal: 16,
                paddingVertical: 10,
              }}>
              <AppText style={{ color: THEME.primaryForeground, fontWeight: '800' }}>
                {copy('health.beginCheckin')}
              </AppText>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={copy('health.notNow')}
              onPress={() => void workoutPrompt.dismiss()}
              style={{ minHeight: 44, justifyContent: 'center' }}>
              <AppText style={{ color: THEME.textMuted, fontWeight: '700' }}>{copy('health.notNow')}</AppText>
            </Pressable>
          </View>
        </View>
      ) : null}

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
        {RANGES.map((item) => (
          <QuietFilter key={item} label={RANGE_LABEL[item]} on={item === range} onPress={() => chooseRange(item)} />
        ))}
      </View>

      {range === 'custom' ? (
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <TextInput
            value={customStart}
            onChangeText={(value) => chooseCustom(value, customEnd)}
            placeholder="Start YYYY-MM-DD"
            placeholderTextColor={THEME.textMuted}
            autoCapitalize="none"
            style={dateField}
          />
          <TextInput
            value={customEnd}
            onChangeText={(value) => chooseCustom(customStart, value)}
            placeholder="End YYYY-MM-DD"
            placeholderTextColor={THEME.textMuted}
            autoCapitalize="none"
            style={dateField}
          />
        </View>
      ) : null}

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 14 }}>
        {PHONE_CHIPS.map((item) => (
          <QuietFilter
            key={item}
            label={item === 'nutrition' ? 'Nutrition · soon' : CHIP_LABEL[item]}
            on={item === chip}
            onPress={() => setChip(item)}
          />
        ))}
      </View>

      {prompt.data ? (
        <View
          accessibilityRole="alert"
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: 12,
            minHeight: 52,
            paddingHorizontal: 16,
            paddingVertical: 10,
            borderRadius: 20,
            borderWidth: 1,
            borderColor: THEME.border,
            backgroundColor: THEME.surface,
            ...themeShadow('card'),
          }}>
          <View style={{ flex: 1, minWidth: 0 }}>
            <AppText style={{ fontWeight: '800', color: THEME.textPrimary }} numberOfLines={1}>
              New on Home
            </AppText>
            <AppText style={{ color: THEME.textMuted, fontSize: 13 }} numberOfLines={1}>
              {prompt.data.name} posted
            </AppText>
          </View>
          <Pressable accessibilityRole="button" accessibilityLabel="Open Home" onPress={openHome} style={{ minHeight: 44, justifyContent: 'center' }}>
            <AppText style={{ fontWeight: '800', color: THEME.accent }}>Open Home</AppText>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Dismiss"
            onPress={() => {
              dismissHomePrompt(profile.id, prompt.data?.createdAt ?? '');
              setPromptTick((n) => n + 1);
            }}
            style={{ minHeight: 44, justifyContent: 'center' }}>
            <AppText style={{ color: THEME.textMuted, fontWeight: '700' }}>Dismiss</AppText>
          </Pressable>
        </View>
      ) : null}

      {chip === 'nutrition' ? <AppText style={{ color: THEME.textMuted }}>Later</AppText> : null}
      {chip === 'sleep' && !sleepCard ? <AppText style={{ color: THEME.textMuted }}>Later</AppText> : null}

      {showFitness && model.checkinCells.length > 0 ? (
        <Card
          title={model.checkinLabel ? `Check-ins · ${model.checkinLabel}` : 'Check-ins'}
          chip="Check-in">
          <CheckinCalendar
            cells={model.checkinCells}
            marks={model.checkinMarks}
            header={model.checkinHeader}
            onOpen={(day) => {
              const peeks = model.checkinPeeks[day] ?? [];
              if (peeks.length === 0) {
                return;
              }
              setOpenDay(day);
            }}
          />
          {openDay && (model.checkinPeeks[openDay]?.length ?? 0) > 0 ? (
            <View style={{ gap: 6, marginTop: 4 }}>
              {model.checkinPeeks[openDay]?.map((item) => (
                <View key={`${openDay}-${item.title}`} style={{ gap: 4 }}>
                  <AppText style={{ fontWeight: '700', color: THEME.textPrimary }}>{item.title}</AppText>
                  <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
                    {item.proofs.map((proof) => (
                      <AppText key={proof} style={{ fontSize: 12, fontWeight: '700', color: THEME.accent }}>
                        {proof}
                      </AppText>
                    ))}
                  </View>
                </View>
              ))}
            </View>
          ) : null}
        </Card>
      ) : null}

      {showFitness && showPounds ? (
        <Card title={`Pounds · ${pounds.totalLabel}`} chip="Lift">
          {pounds.total === 0 && poundEmptyName ? (
            <AppText style={{ color: THEME.textMuted, fontSize: 14 }}>{poundEmptyCopy(poundEmptyName, range)}</AppText>
          ) : null}
          {barHint ? <AppText style={{ color: THEME.textMuted, fontSize: 13 }}>{barHint}</AppText> : null}
          <DayChart
            days={pounds.bars}
            color={THEME.accent}
            onHint={setBarHint}
          />
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ gap: 14, paddingRight: 12 }}>
            <QuietFilter
              label="All"
              on={!muscle}
              onPress={() => {
                setMuscle(null);
                setExercise(null);
                setBarHint('');
              }}
            />
            {muscles.map((key) => (
              <QuietFilter
                key={key}
                label={muscleLabel(key)}
                on={muscle === key}
                onPress={() => {
                  setMuscle(key);
                  setExercise(null);
                  setBarHint('');
                }}
              />
            ))}
          </ScrollView>
          {muscle && exercises.length > 0 ? (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 14, paddingRight: 12 }}>
              <QuietFilter label="All exercises" on={!exercise} onPress={() => { setExercise(null); setBarHint(''); }} />
              {exercises.map((name) => (
                <QuietFilter
                  key={name}
                  label={name}
                  on={exercise === name}
                  onPress={() => {
                    setExercise(name);
                    setBarHint('');
                  }}
                />
              ))}
            </ScrollView>
          ) : null}
        </Card>
      ) : null}

      {showFitness && cardio.lines.length > 0 ? (
        <Card title="Cardio" chip="Lift">
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
            <QuietFilter label="All" on={!cardioType} onPress={() => setCardioType(null)} />
            {cardio.types.map((item) => (
              <QuietFilter key={item.key} label={item.label} on={cardioType === item.key} onPress={() => setCardioType(item.key)} />
            ))}
          </View>
          {cardio.lines.map((line) => (
            <AppText key={line.id} style={{ color: THEME.textPrimary, fontSize: 14 }}>
              {line.text}
            </AppText>
          ))}
        </Card>
      ) : null}

      {showFitness ? (
        <Card title="Rings" chip={ringSource ? sourceChipLabel(ringSource) : undefined}>
          <Pressable accessibilityRole="button" accessibilityLabel="Edit goals" onPress={() => setGoalsOpen(true)}>
            <AppText style={{ fontWeight: '700', color: THEME.accent }}>Edit goals</AppText>
          </Pressable>
          <View style={{ flexDirection: 'row', gap: 8, alignItems: 'flex-start', justifyContent: 'space-between' }}>
            {ringView.map((ring) => (
              <Pressable
                key={ring.key}
                accessibilityRole="button"
                accessibilityLabel={ring.tap}
                onPress={() => setRingHint(ring.tap)}>
                <GoalRing
                  progress={ring.progress}
                  valueText={ring.inside}
                  name={ring.name}
                  compare={ring.compare}
                  color={ring.color}
                />
              </Pressable>
            ))}
          </View>
          {ringHint ? <AppText style={{ color: THEME.textMuted, fontSize: 13 }}>{ringHint}</AppText> : null}
        </Card>
      ) : null}

      {showFitness && !dash.loading && model.history.length === 0 ? (
        <MascotState compact kind="empty" title="No workouts in this window yet." />
      ) : null}
      {showFitness && model.history.length > 0 ? (
        <Card title="Workout history">
          {model.history.map((row) => (
            <Pressable
              key={row.day}
              accessibilityRole="button"
              accessibilityLabel={row.label}
              disabled={!row.href}
              onPress={() => {
                if (row.href) {
                  router.push(row.href as never);
                }
              }}
              style={{
                paddingVertical: 12,
                borderBottomWidth: 1,
                borderBottomColor: THEME.border,
                gap: 2,
              }}>
              <AppText style={{ fontSize: 16, fontWeight: '800', color: THEME.textPrimary }}>{row.label}</AppText>
              {row.lines.map((line) => (
                <AppText key={`${row.day}-${line.kind}-${line.text}`} style={{ fontSize: 14, color: THEME.textMuted }}>
                  {line.text}
                </AppText>
              ))}
            </Pressable>
          ))}
        </Card>
      ) : null}

      {showFitness && model.syncedLabel ? (
        <AppText style={{ color: THEME.textMuted }}>{model.syncedLabel}</AppText>
      ) : null}

      {showFitness
        ? bodyCards.map((card) => (
            <Card
              key={card.key}
              title={`${card.title} · ${card.valueLabel}`}
              chip={card.source ? sourceChipLabel(card.source) : undefined}>
              <DayChart days={card.bars} color={THEME.accentBright} onHint={setBarHint} />
              {barHint ? <AppText style={{ color: THEME.textMuted, fontSize: 13 }}>{barHint}</AppText> : null}
            </Card>
          ))
        : null}

      {(chip === 'sleep' || chip === 'all') && sleepCard ? (
        <Card
          title={`Sleep · ${sleepCard.valueLabel}`}
          chip={sleepCard.source ? sourceChipLabel(sleepCard.source) : undefined}
        />
      ) : null}

      {showFitness && !dash.loading && bodyCards.length === 0 && !sleepCard && Platform.OS !== 'web' ? (
        <AllowHealth
          onAllowed={() => {
            void queryClient.invalidateQueries({ queryKey: ['fitness-dashboard'] });
          }}
        />
      ) : null}

      {showChallenges && model.challenges.length > 0 ? (
        <Card title="Live challenges">
          {model.challenges.map((row) => (
            <Pressable key={row.id} accessibilityRole="button" onPress={() => router.push(`/challenges/${row.id}`)}>
              <AppText style={{ fontWeight: '700', color: THEME.textPrimary }}>{row.title}</AppText>
              <AppText style={{ color: THEME.textMuted, marginBottom: 6 }}>{row.line}</AppText>
              <View style={{ height: 8, borderRadius: 99, backgroundColor: THEME.accentSoft, marginBottom: 10 }}>
                <View
                  style={{
                    height: 8,
                    borderRadius: 99,
                    width: `${Math.round(row.progress * 100)}%`,
                    backgroundColor: THEME.accent,
                  }}
                />
              </View>
            </Pressable>
          ))}
        </Card>
      ) : null}

      {model.trophies.length > 0 ? (
        <Card title="Trophies">
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {model.trophies.map((name) => (
              <View
                key={name}
                style={{
                  backgroundColor: THEME.calloutWash,
                  borderRadius: 16,
                  paddingHorizontal: 12,
                  paddingVertical: 10,
                }}>
                <AppText style={{ fontWeight: '700', color: THEME.textPrimary }}>{name}</AppText>
              </View>
            ))}
          </View>
        </Card>
      ) : null}

      {model.earnedLabel ? <Card title={`Earned · ${model.earnedLabel}`} chip="Wallet" /> : null}

      {dash.loading ? <AppText style={{ color: THEME.textMuted }}>Loading your effort…</AppText> : null}
    </ScrollView>
    <ChromeOverlay
      visible={goalsOpen}
      onClose={() => setGoalsOpen(false)}
      insetBottom={wide ? 0 : tabBarLift(insets.bottom)}>
      <EditGoalsSheet
        goals={goals}
        exerciseHint={exerciseLocked ? null : exerciseSeed?.line}
        onCancel={() => setGoalsOpen(false)}
        onSave={(next) => {
          const edited = exerciseGoalEdited(goals, next, exerciseLocked);
          setGoals(next);
          writeRingGoals(next, edited);
          setExerciseLocked(edited);
          setGoalsOpen(false);
        }}
      />
    </ChromeOverlay>
    </View>
  );
}

const dateField = {
  flex: 1,
  borderWidth: 1,
  borderColor: THEME.border,
  borderRadius: 12,
  paddingHorizontal: 10,
  paddingVertical: 8,
  color: THEME.textPrimary,
  backgroundColor: THEME.surface,
};

function DayChart({
  days,
  color,
  onHint,
}: {
  days: Array<{ key: string; label: string; value: number; hint?: string }>;
  color: string;
  onHint?: (hint: string) => void;
}) {
  const max = Math.max(...days.map((day) => day.value), 1);
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false}>
      <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 6, height: 56 }}>
        {days.map((day) => (
          <Pressable
            key={day.key}
            accessibilityRole="button"
            accessibilityLabel={day.hint || day.label}
            onPress={() => onHint?.(day.hint || '')}
            {...(Platform.OS === 'web' ? { onHoverIn: () => onHint?.(day.hint || '') } : {})}
            style={{ width: 22, alignItems: 'center', justifyContent: 'flex-end' }}>
            <View
              style={{
                width: 12,
                height: day.value > 0 ? Math.max(4, Math.round((day.value / max) * 40)) : 2,
                backgroundColor: day.value > 0 ? color : THEME.border,
                borderRadius: 4,
              }}
            />
            <AppText style={{ color: THEME.textMuted, marginTop: 2, fontSize: 10 }}>{day.label}</AppText>
          </Pressable>
        ))}
      </View>
    </ScrollView>
  );
}

const WEEKDAY_HEAD = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

function CheckinCalendar({
  cells,
  marks,
  header,
  onOpen,
}: {
  cells: Array<{ key: string | null; numeral: string; weekday: string }>;
  marks: Record<string, DayMark>;
  header: boolean;
  onOpen?: (day: string) => void;
}) {
  return (
    <View>
      {header ? (
        <View style={{ flexDirection: 'row' }}>
          {WEEKDAY_HEAD.map((letter, index) => (
            <AppText key={`${letter}-${index}`} style={calendarHead}>
              {letter}
            </AppText>
          ))}
        </View>
      ) : null}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
        {cells.map((cell, index) => {
          const mark = cell.key ? (marks[cell.key] ?? 'empty') : 'empty';
          const label = !cell.key ? '' : mark === 'done' ? 'Complete' : mark === 'miss' ? 'Missed' : mark === 'due' ? 'Due' : 'Nothing due';
          return (
            <Pressable
              key={cell.key ?? `pad-${index}`}
              accessibilityRole="button"
              accessibilityLabel={label}
              disabled={!cell.key}
              onPress={() => {
                if (cell.key) {
                  onOpen?.(cell.key);
                }
              }}
              style={calendarCell}>
              {cell.key ? (
                <View style={calendarMark(mark)}>
                  {!header && cell.weekday ? (
                    <AppText style={{ fontSize: 9, color: mark === 'done' ? THEME.primaryForeground : THEME.textMuted }}>
                      {cell.weekday}
                    </AppText>
                  ) : null}
                  <AppText
                    style={{
                      fontSize: 12,
                      fontWeight: '700',
                      color: mark === 'done' ? THEME.primaryForeground : mark === 'miss' ? THEME.circle : THEME.textMuted,
                    }}>
                    {cell.numeral}
                  </AppText>
                </View>
              ) : null}
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

function calendarMark(mark: DayMark) {
  if (mark === 'done') {
    return { backgroundColor: THEME.accent, borderRadius: 10, minWidth: 28, minHeight: 28, alignItems: 'center' as const, justifyContent: 'center' as const };
  }
  if (mark === 'miss') {
    return { borderWidth: 1.5, borderColor: THEME.circle, borderRadius: 10, minWidth: 28, minHeight: 28, alignItems: 'center' as const, justifyContent: 'center' as const };
  }
  if (mark === 'due') {
    return { borderWidth: 1, borderColor: THEME.accent, borderRadius: 10, minWidth: 28, minHeight: 28, alignItems: 'center' as const, justifyContent: 'center' as const };
  }
  return { minWidth: 28, minHeight: 28, alignItems: 'center' as const, justifyContent: 'center' as const };
}

const calendarCell = { width: '14.28%' as const, alignItems: 'center' as const, paddingVertical: 2 };
const calendarHead = { width: '14.28%' as const, textAlign: 'center' as const, fontSize: 10, fontWeight: '800' as const, color: THEME.textMuted };

function Card({ title, chip, children }: { title: string; chip?: string; children?: ReactNode }) {
  return (
    <View
      style={{
        backgroundColor: THEME.surface,
        borderRadius: THEME.radius,
        borderWidth: 1,
        borderColor: THEME.border,
        paddingHorizontal: 12,
        paddingVertical: 8,
        gap: 4,
        ...themeShadow('card'),
      }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
        <AppText style={{ flex: 1, fontSize: 15, fontWeight: '800', color: THEME.textPrimary }}>{title}</AppText>
        {chip ? <Source label={chip} /> : null}
      </View>
      {children}
    </View>
  );
}

function AllowHealth({ onAllowed }: { onAllowed: () => void }) {
  const [asking, setAsking] = useState(false);
  const howTo = healthHowToLine();
  return (
    <View style={{ gap: 6 }}>
      <Pressable
        accessibilityRole="button"
        disabled={asking}
        onPress={() => {
          const provider = getHealthProvider();
          if (!provider) {
            return;
          }
          setAsking(true);
          void provider
            .requestAccess()
            .then(() => onAllowed())
            .finally(() => setAsking(false));
        }}
        style={{
          alignSelf: 'flex-start',
          backgroundColor: THEME.primary,
          borderRadius: 999,
          paddingHorizontal: 16,
          paddingVertical: 10,
        }}>
        <AppText style={{ color: THEME.primaryForeground, fontWeight: '700' }}>{copy('health.allow')}</AppText>
      </Pressable>
      {howTo ? <AppText style={{ color: THEME.textMuted }}>{howTo}</AppText> : null}
    </View>
  );
}

function keptGoals(current: RingGoals, draft: RingGoals): RingGoals {
  const one = (next: RingGoals['move'], prev: RingGoals['move']): RingGoals['move'] => ({
    cadence: next.cadence,
    amount: Number.isFinite(next.amount) && next.amount > 0 ? next.amount : prev.amount,
  });
  return {
    move: one(draft.move, current.move),
    exercise: one(draft.exercise, current.exercise),
    stand: one(draft.stand, current.stand),
  };
}

type GoalDraftField = { amount: string; cadence: GoalCadence };
type GoalDraft = { move: GoalDraftField; exercise: GoalDraftField; stand: GoalDraftField };

function goalsToDraft(goals: RingGoals): GoalDraft {
  return {
    move: { amount: String(goals.move.amount), cadence: goals.move.cadence },
    exercise: { amount: String(goals.exercise.amount), cadence: goals.exercise.cadence },
    stand: { amount: String(goals.stand.amount), cadence: goals.stand.cadence },
  };
}

function draftAmount(text: string, fallback: number): number {
  const next = Number(String(text).replace(/[^0-9.]/g, ''));
  return Number.isFinite(next) && next > 0 ? next : fallback;
}

function draftToGoals(current: RingGoals, draft: GoalDraft): RingGoals {
  return keptGoals(current, {
    move: { amount: draftAmount(draft.move.amount, current.move.amount), cadence: draft.move.cadence },
    exercise: {
      amount: draftAmount(draft.exercise.amount, current.exercise.amount),
      cadence: draft.exercise.cadence,
    },
    stand: { amount: draftAmount(draft.stand.amount, current.stand.amount), cadence: draft.stand.cadence },
  });
}

function formatConvertedAmount(amount: number, key: 'move' | 'exercise' | 'stand'): string {
  if (!Number.isFinite(amount) || amount <= 0) {
    return '';
  }
  if (key === 'stand') {
    const rounded = Math.round(amount * 10) / 10;
    return String(rounded);
  }
  return String(Math.max(1, Math.round(amount)));
}

function EditGoalsSheet({
  goals,
  exerciseHint,
  onCancel,
  onSave,
}: {
  goals: RingGoals;
  exerciseHint?: string | null;
  onCancel: () => void;
  onSave: (goals: RingGoals) => void;
}) {
  const { height } = useWindowDimensions();
  const [draft, setDraft] = useState(() => goalsToDraft(goals));
  return (
    <View
      style={{
        height: Math.min(Math.round(height * 0.88), 640),
        backgroundColor: THEME.surface,
        borderTopLeftRadius: 22,
        borderTopRightRadius: 22,
        overflow: 'hidden',
        ...themeShadow('card'),
      }}>
      <KeyboardFormShell
        backgroundColor={THEME.surface}
        footerBackground={THEME.surface}
        closedFooterPad={16}
        footer={
          <View style={{ gap: 8 }}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Save"
              onPress={() => onSave(draftToGoals(goals, draft))}
              style={{
                minHeight: 48,
                borderRadius: 999,
                backgroundColor: THEME.primary,
                alignItems: 'center',
                justifyContent: 'center',
              }}>
              <AppText style={{ color: THEME.primaryForeground, fontWeight: '800' }}>Save</AppText>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Cancel"
              onPress={onCancel}
              style={{ minHeight: 44, alignItems: 'center', justifyContent: 'center' }}>
              <AppText style={{ color: THEME.textMuted, fontWeight: '700' }}>Cancel</AppText>
            </Pressable>
          </View>
        }>
        <View style={{ paddingTop: 16, paddingBottom: 8, gap: 16 }}>
          <AppText style={{ fontSize: 20, fontWeight: '800', color: THEME.textPrimary }}>Edit goals</AppText>
          <GoalField
            fieldKey="move"
            label="Move"
            unit="calories"
            amount={draft.move.amount}
            cadence={draft.move.cadence}
            onAmount={(amount) => setDraft((current) => ({ ...current, move: { ...current.move, amount } }))}
            onCadence={(cadence) =>
              setDraft((current) => ({
                ...current,
                move: {
                  cadence,
                  amount: formatConvertedAmount(
                    convertGoalAmount(draftAmount(current.move.amount, goals.move.amount), current.move.cadence, cadence),
                    'move',
                  ),
                },
              }))
            }
          />
          <GoalField
            fieldKey="exercise"
            label="Exercise"
            unit="minutes"
            amount={draft.exercise.amount}
            cadence={draft.exercise.cadence}
            hint={exerciseHint}
            onAmount={(amount) =>
              setDraft((current) => ({ ...current, exercise: { ...current.exercise, amount } }))
            }
            onCadence={(cadence) =>
              setDraft((current) => ({
                ...current,
                exercise: {
                  cadence,
                  amount: formatConvertedAmount(
                    convertGoalAmount(
                      draftAmount(current.exercise.amount, goals.exercise.amount),
                      current.exercise.cadence,
                      cadence,
                    ),
                    'exercise',
                  ),
                },
              }))
            }
          />
          <GoalField
            fieldKey="stand"
            label="Stand"
            unit="hours"
            amount={draft.stand.amount}
            cadence={draft.stand.cadence}
            onAmount={(amount) => setDraft((current) => ({ ...current, stand: { ...current.stand, amount } }))}
            onCadence={(cadence) =>
              setDraft((current) => ({
                ...current,
                stand: {
                  cadence,
                  amount: formatConvertedAmount(
                    convertGoalAmount(
                      draftAmount(current.stand.amount, goals.stand.amount),
                      current.stand.cadence,
                      cadence,
                    ),
                    'stand',
                  ),
                },
              }))
            }
          />
        </View>
      </KeyboardFormShell>
    </View>
  );
}

function GoalField({
  fieldKey,
  label,
  unit,
  amount,
  cadence,
  hint,
  onAmount,
  onCadence,
}: {
  fieldKey: 'move' | 'exercise' | 'stand';
  label: string;
  unit: string;
  amount: string;
  cadence: GoalCadence;
  hint?: string | null;
  onAmount: (amount: string) => void;
  onCadence: (cadence: GoalCadence) => void;
}) {
  return (
    <View
      style={{
        backgroundColor: THEME.background,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: THEME.border,
        padding: 14,
        gap: 10,
      }}>
      <AppText style={{ fontWeight: '800', fontSize: 16, color: THEME.textPrimary }}>{label}</AppText>
      {hint ? <AppText style={{ color: THEME.textMuted, fontSize: 13 }}>{hint}</AppText> : null}
      <Input
        name={`goal-${fieldKey}`}
        value={amount}
        onChangeText={(text) => onAmount(text.replace(/[^0-9.]/g, ''))}
        keyboardType="decimal-pad"
        autoCorrect={false}
        accessibilityLabel={`${label} ${unit}`}
      />
      <AppText style={{ color: THEME.textMuted, fontSize: 13 }}>{unit}</AppText>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {(['daily', 'weekly', 'monthly'] as const).map((item) => {
          const on = cadence === item;
          return (
            <Pressable
              key={item}
              accessibilityRole="button"
              accessibilityState={{ selected: on }}
              onPress={() => onCadence(item)}
              style={{
                minHeight: 36,
                paddingHorizontal: 12,
                borderRadius: 999,
                borderWidth: 1,
                borderColor: on ? THEME.accent : THEME.border,
                backgroundColor: on ? THEME.accentSoft : THEME.surface,
                alignItems: 'center',
                justifyContent: 'center',
              }}>
              <AppText style={{ fontSize: 14, fontWeight: on ? '800' : '600', color: THEME.textPrimary }}>
                {item === 'daily' ? 'Daily' : item === 'weekly' ? 'Weekly' : 'Monthly'}
              </AppText>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

function QuietFilter({ label, on, onPress }: { label: string; on: boolean; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: on }}
      onPress={onPress}
      style={{
        paddingVertical: 4,
        borderBottomWidth: on ? 2 : 0,
        borderBottomColor: THEME.accent,
      }}>
      <AppText style={{ fontSize: 14, fontWeight: on ? '700' : '500', color: on ? THEME.textPrimary : THEME.textMuted }}>
        {label}
      </AppText>
    </Pressable>
  );
}

function Source({ label }: { label: string }) {
  return <AppText style={{ fontSize: 11, fontWeight: '800', color: THEME.accent }}>{label}</AppText>;
}

function TextButton({
  title,
  onPress,
  filled,
  disabled,
}: {
  title: string;
  onPress: () => void;
  filled?: boolean;
  disabled?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      disabled={disabled}
      onPress={onPress}
      style={{
        minHeight: 44,
        borderRadius: 999,
        paddingHorizontal: 14,
        paddingVertical: 8,
        justifyContent: 'center',
        backgroundColor: filled ? THEME.primary : THEME.surface,
        borderWidth: 1,
        borderColor: filled ? THEME.primary : THEME.border,
        opacity: disabled ? 0.45 : 1,
      }}>
      <AppText style={{ fontWeight: '700', color: filled ? THEME.primaryForeground : THEME.textPrimary }}>{title}</AppText>
    </Pressable>
  );
}
