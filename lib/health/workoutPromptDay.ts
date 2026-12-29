import { dashboardZone } from '@/lib/dashboard/range';
import { dateStampInZone } from '@/lib/officialDays';

/** Phone calendar day. Empty device zone falls back to UTC so the stamp still exists. */
export function phoneCalendarZone(preferred?: string | null): string {
  return dashboardZone(preferred) || 'UTC';
}

/**
 * True when this Health workout started on the same calendar day as `now`
 * in the phone timezone. Prior days never qualify for the check-in prompt.
 */
export function workoutOnPhoneDay(
  startedAt: string | null | undefined,
  now: Date,
  timeZone: string,
): boolean {
  const started = new Date(String(startedAt ?? ''));
  if (Number.isNaN(started.getTime()) || Number.isNaN(now.getTime())) {
    return false;
  }
  const zone = phoneCalendarZone(timeZone);
  return dateStampInZone(started, zone) === dateStampInZone(now, zone);
}
