import { hasChallengeEnded } from '@/lib/settlement';
import { OFFICIAL_FITNESS_TITLE } from '@/lib/officialCoin';

const LIVE_STATUSES = new Set(['open', 'starting', 'in_progress', 'filling', 'arming', 'live']);
const CLOSED_STATUSES = new Set([
  'ended',
  'settling',
  'settled',
  'cancelled',
  'canceled',
  'cancelled_underfilled',
  'judging',
  'distributing',
  'complete',
  'completed',
  'closed',
]);

export type DashboardLiveChallenge = {
  id: string;
  title: string;
  line: string;
  progress: number;
};

export type OfficialLiveRoom = {
  joined?: boolean | null;
  daysLogged?: number | null;
  allowedDays?: number | null;
  challenge?: {
    id?: string | null;
    status?: string | null;
    starts_at?: string | null;
    ends_at?: string | null;
    days_required?: number | null;
    is_unlimited?: boolean | null;
  } | null;
};

function roomIsLive(room: OfficialLiveRoom | null | undefined, now: Date): boolean {
  if (!room?.joined || !room.challenge?.id) {
    return false;
  }
  const status = String(room.challenge.status ?? '').trim().toLowerCase();
  if (CLOSED_STATUSES.has(status)) {
    return false;
  }
  if (status && !LIVE_STATUSES.has(status)) {
    return false;
  }
  return !hasChallengeEnded(room.challenge, now);
}

/**
 * One Official Fitness row for the You dashboard.
 * Weekly + Monthly stay collapsed onto the weekly host. A joined live room
 * appears even before the first logged day.
 */
export function dashboardOfficialLiveChallenge(input: {
  weekly?: OfficialLiveRoom | null;
  monthly?: OfficialLiveRoom | null;
  now?: Date;
}): DashboardLiveChallenge | null {
  const now = input.now ?? new Date();
  const weeklyLive = roomIsLive(input.weekly, now);
  const monthlyLive = roomIsLive(input.monthly, now);
  if (!weeklyLive && !monthlyLive) {
    return null;
  }
  const hostId = String(input.weekly?.challenge?.id || input.monthly?.challenge?.id || '').trim();
  if (!hostId) {
    return null;
  }
  const weekDays = Math.max(0, Math.floor(Number(input.weekly?.daysLogged) || 0));
  const weekAllowed = Math.max(0, Math.floor(Number(input.weekly?.allowedDays) || 0));
  const monthDays = Math.max(0, Math.floor(Number(input.monthly?.daysLogged) || 0));
  const monthAllowed = Math.max(0, Math.floor(Number(input.monthly?.allowedDays) || 0));
  const useWeek = weeklyLive;
  const days = useWeek ? weekDays : monthDays;
  const allowed = useWeek ? weekAllowed : monthAllowed;
  return {
    id: hostId,
    title: OFFICIAL_FITNESS_TITLE,
    line: allowed > 0 ? `${days} of ${allowed}` : `${days} days`,
    progress: allowed > 0 ? Math.min(days / allowed, 1) : 0,
  };
}
