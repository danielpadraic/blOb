import { format } from 'date-fns';

import {
  hrProofPartReady,
  isPreWorkoutProof,
  isPostWorkoutProof,
  proofDistanceMeters,
  resolveChallengeProofs,
  type ChallengeProof,
} from '@/lib/challengeProofs';
import { distanceShortHint } from '@/lib/distance';
import {
  parseCheckinHealthProof,
  type CheckinHealthProof,
} from '@/lib/health/checkinHealthProof';
import { meetsMinMinutes } from '@/lib/health/period';
import {
  ELEVATED_HR_NEEDS_AGE,
  MIN_AVG_HR_BPM,
  elevatedHrAttachFloor,
  elevatedHrThreshold,
  type ElevatedHrInput,
} from '@/lib/health/workoutProofGate';
import { toStoredHrSeries } from '@/lib/health/hrSeries';
import { formatHealthDuration, healthSourceLabel } from '@/lib/health/proofSummary';
import type { Challenge } from '@/lib/types';
import type { HealthHeartRateSample, HealthWorkout } from '@/services/health/types';

export type { CheckinHealthProof };
export { parseCheckinHealthProof };

export type HealthAttachRules = {
  minMinutes?: number | null;
  hrRequired?: boolean;
  minDistanceMeters?: number | null;
  /**
   * Average heart rate this person must reach for the workout to count. Always MIN_AVG_HR_BPM when
   * the challenge asks for heart rate.
   */
  elevatedHrBpm?: number | null;
  /** The challenge needs intensity but we do not know their age, so it cannot be judged. */
  elevatedHrUnknownAge?: boolean;
};

export function proofPrefersHealthAttach(
  proof: ChallengeProof | null | undefined,
  challenge?: {
    proofs?: unknown;
    proof_type?: unknown;
    proof_requirements?: Array<{ type?: string; required?: boolean }> | null;
    min_minutes?: number | string | null;
    title?: string | null;
    task?: string | null;
    rules?: string | null;
    description?: string | null;
  } | null,
): boolean {
  if (!proof) {
    return false;
  }
  if (proof.method === 'hr' || proof.method === 'distance') {
    return true;
  }
  if (proof.method !== 'photo' && proof.method !== 'video') {
    return false;
  }
  if (!challengeNeedsHealthProof(challenge)) {
    return false;
  }
  if (isPreWorkoutProof(proof) || isPostWorkoutProof(proof)) {
    return false;
  }
  const proofs = challenge ? resolveChallengeProofs(challenge) : [];
  if (proofs.some((item) => item.method === 'hr' && item.id !== proof.id)) {
    return false;
  }
  return true;
}

function challengeNeedsHealthProof(
  challenge?: {
    proofs?: unknown;
    proof_type?: unknown;
    proof_requirements?: Array<{ type?: string; required?: boolean }> | null;
    min_minutes?: number | string | null;
    title?: string | null;
    task?: string | null;
    rules?: string | null;
    description?: string | null;
  } | null,
): boolean {
  if (!challenge) {
    return false;
  }
  const proofs = resolveChallengeProofs(challenge);
  if (proofs.some((item) => item.method === 'hr')) {
    return true;
  }
  const minMinutes = Number(challenge.min_minutes);
  if (Number.isFinite(minMinutes) && minMinutes > 1) {
    return true;
  }
  return /\b(run|running|jog|walk|hike|bike|cycl|swim|yoga|strength|lift|cardio|workout|hr|heart[-\s]?rate)\b/i.test(
    [challenge.task, challenge.rules, challenge.description, challenge.title].filter(Boolean).join(' '),
  );
}

export function healthAttachRulesFor(
  proof: ChallengeProof | null | undefined,
  challenge?: Pick<Challenge, 'min_minutes'> | { min_minutes?: number | null } | null,
  /** The person's age and resting rate. Without it an HR challenge can only check that HR exists. */
  hr?: ElevatedHrInput | null,
): HealthAttachRules {
  const challengeMin = Number(challenge?.min_minutes);
  const proofMin = Number(proof?.minutes);
  const mins = [challengeMin, proofMin].filter((value) => Number.isFinite(value) && value > 1);
  const hrRequired = proof?.method === 'hr';
  const rules: HealthAttachRules = {
    minMinutes: mins.length > 0 ? Math.max(...mins) : null,
    hrRequired,
    minDistanceMeters: proof?.method === 'distance' ? proofDistanceMeters(proof) : null,
  };
  if (hrRequired) {
    const threshold = elevatedHrThreshold(hr ?? {});
    rules.elevatedHrBpm = elevatedHrAttachFloor(threshold);
    if (threshold.kind === 'unknown-age') {
      rules.elevatedHrUnknownAge = true;
    }
  }
  return rules;
}

export function workoutAttachBlockReason(
  workout: Pick<HealthWorkout, 'durationSec' | 'hrAvg' | 'hrMax' | 'distanceM'>,
  rules: HealthAttachRules,
): string | null {
  if (Number(rules.minDistanceMeters) > 0) {
    const actual = Math.max(Number(workout.distanceM) || 0, 0);
    const need = Number(rules.minDistanceMeters);
    if (actual < need) {
      return distanceShortHint(actual, need);
    }
  }
  if (!meetsMinMinutes(workout.durationSec, rules.minMinutes)) {
    const min = Math.round(Number(rules.minMinutes));
    return `Needs at least ${min} min`;
  }
  if (rules.hrRequired) {
    const avg = Number(workout.hrAvg);
    if (!(avg > 0 || Number(workout.hrMax) > 0)) {
      return 'No heart rate on this workout';
    }
    const need = Number(rules.elevatedHrBpm);
    const floor = Number.isFinite(need) && need > 0 ? need : MIN_AVG_HR_BPM;
    if (!(avg >= floor)) {
      return `Needs average heart rate ${Math.round(floor)}+`;
    }
  }
  return null;
}

/**
 * Something to mention next to a workout that is still attachable.
 *
 * Separate from workoutAttachBlockReason on purpose: this line explains why intensity could not be
 * verified, and must never read as a refusal.
 */
/** Screenshot / OCR numbers must clear the same floor as a Health attach. */
export function healthProofMeetsHrFloor(
  health: CheckinHealthProof | null | undefined,
  proof?: ChallengeProof | null,
): boolean {
  return hrProofPartReady(proof ?? { method: 'hr', minutes: 30 }, { method: 'hr', health: health ?? null });
}

export function workoutAttachNote(
  workout: Pick<HealthWorkout, 'hrAvg' | 'hrMax'>,
  rules: HealthAttachRules,
): string | null {
  if (!rules.hrRequired || !rules.elevatedHrUnknownAge) {
    return null;
  }
  const hasHr = Number(workout.hrAvg) > 0 || Number(workout.hrMax) > 0;
  return hasHr ? ELEVATED_HR_NEEDS_AGE : null;
}

/**
 * The snapshot stored on the check-in.
 *
 * `samples` are the heart-rate readings for the window, when the caller has them. They are thinned to
 * a BPM series and stored, because that is the only way the card's graph survives being redrawn from
 * the row later — the average alone cannot be turned back into a trace.
 */
export function toCheckinHealthProof(
  workout: HealthWorkout,
  samples?: HealthHeartRateSample[] | null,
): CheckinHealthProof {
  // A vendor attach always knows its own window, so this path keeps requiring one.
  const snapshot: CheckinHealthProof = {
    source: workout.source === 'health_connect' ? 'health_connect' : 'healthkit',
    startedAt: workout.startedAt,
    endedAt: workout.endedAt,
    durationSec: workout.durationSec,
    activityType: workout.activityType,
    sourceName: healthSourceLabel(workout.confidence),
  };
  if (Number(workout.hrAvg) > 0) {
    snapshot.avgHrBpm = Math.round(Number(workout.hrAvg));
  }
  if (Number(workout.hrMax) > 0) {
    snapshot.maxHrBpm = Math.round(Number(workout.hrMax));
  }
  if (Number(workout.hrMin) > 0) {
    snapshot.minHrBpm = Math.round(Number(workout.hrMin));
  }
  if (Number(workout.caloriesKcal) > 0) {
    snapshot.activeEnergyKcal = Math.round(Number(workout.caloriesKcal));
  }
  if (Number(workout.distanceM) > 0) {
    snapshot.distanceMeters = Math.round(Number(workout.distanceM));
  }
  const series = samples ? toStoredHrSeries(samples) : null;
  if (series) {
    snapshot.hrSeries = series;
  }
  return snapshot;
}

function formatLocalClock(iso?: string): string {
  if (!iso) {
    return '';
  }
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return '';
  }
  return format(date, 'h:mm a');
}

/** Complete-post line: time window, duration, avg HR when present. */
export function healthCompleteSummaryLine(snapshot: CheckinHealthProof): string {
  const start = formatLocalClock(snapshot.startedAt);
  const end = formatLocalClock(snapshot.endedAt);
  const window = start && end ? `${start}–${end}` : start || end;
  // A screenshot often has no clock range, so the window is simply absent rather than invented.
  const bits = [
    window,
    snapshot.durationSec != null ? formatHealthDuration(snapshot.durationSec) : null,
    snapshot.avgHrBpm && snapshot.avgHrBpm > 0 ? `Average heart rate ${Math.round(snapshot.avgHrBpm)}` : null,
  ].filter(Boolean);
  return bits.join(' · ');
}

export function composeCheckinNotes(
  caption: string,
  snapshot?: CheckinHealthProof | null,
): string | null {
  const user = caption.trim();
  const summary = snapshot ? healthCompleteSummaryLine(snapshot) : '';
  if (summary && user && user !== summary && !user.startsWith(`${summary}\n`)) {
    return `${summary}\n${user}`;
  }
  return summary || user || null;
}

export function stripHealthSummaryFromNotes(
  notes: string,
  snapshot?: CheckinHealthProof | null,
): string {
  const text = notes.trim();
  if (!text) {
    return '';
  }
  const summary = snapshot ? healthCompleteSummaryLine(snapshot) : '';
  if (summary && (text === summary || text.startsWith(`${summary}\n`))) {
    return text.slice(summary.length).replace(/^\n/, '').trim();
  }
  return text;
}

