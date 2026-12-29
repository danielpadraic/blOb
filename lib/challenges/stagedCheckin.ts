import {
  preuploadCheckinProofWithClient,
  saveCheckinProofWithClient,
  saveCheckinMetricValuesWithClient,
  submitCheckinWithClient,
  submitOfficialCoinCheckinDayWithClient,
  submitOfficialCoinCheckinWithClient,
  parseChallengeCheckin,
} from '@/lib/checkin/rpc';
import type { SaveCheckinProofInput } from '@/lib/checkin/rpc';
import { requestPushAfterValue } from '@/lib/push';
import { supabase } from '@/lib/supabase';
import { getErrorMessage, logPostgrestError } from '@/utils/errors';
import { reportAppError } from '@/lib/appErrors';
import { isTransientNetworkError } from '@/lib/checkin/errors';
import { logCheckinPhase } from '@/lib/checkin/log';
import { challengeProofUrl, uploadChallengeProof } from '@/utils/upload';

export type { SaveCheckinProofInput };
export { parseChallengeCheckin };

export async function saveCheckinProof(input: SaveCheckinProofInput) {
  try {
    const row = await saveCheckinProofWithClient(
      supabase as never,
      input,
      async (upload) =>
        uploadChallengeProof({
          uri: upload.uri,
          userId: upload.userId,
          challengeId: upload.challengeId,
          proofType: upload.proofType as import('@/lib/types').ProofType,
          mimeType: upload.mimeType,
          blob: upload.blob,
        }),
      challengeProofUrl,
    );
    logCheckinPhase('save', 'ok');
    return row;
  } catch (error) {
    if (!isTransientNetworkError(error)) {
      logCheckinPhase('save', 'fail', error instanceof Error ? error.message : 'save failed');
    }
    logPostgrestError('checkin-save', error);
    reportAppError({ route: 'save_checkin_proof', error, payload: { challenge_id: input.challengeId } });
    throw error instanceof Error ? error : new Error(getErrorMessage(error));
  }
}

/** Uploads a slot's files without saving, so several slots can upload together before the saves. */
export async function preuploadCheckinProof(input: SaveCheckinProofInput): Promise<SaveCheckinProofInput> {
  return preuploadCheckinProofWithClient(
    supabase as never,
    input,
    async (upload) =>
      uploadChallengeProof({
        uri: upload.uri,
        userId: upload.userId,
        challengeId: upload.challengeId,
        proofType: upload.proofType as import('@/lib/types').ProofType,
        mimeType: upload.mimeType,
        blob: upload.blob,
      }),
    challengeProofUrl,
  );
}

export async function submitLocationProof(input: {
  challengeId: string;
  proofId: string;
  lat: number;
  lng: number;
  accuracy_m: number | null;
}) {
  const { data, error } = await supabase.rpc('submit_location_proof', {
    p_challenge_id: input.challengeId,
    p_proof_id: input.proofId,
    p_lat: input.lat,
    p_lng: input.lng,
    p_accuracy_m: input.accuracy_m,
  });
  if (error) {
    throw new Error(error.message);
  }
  return parseChallengeCheckin((data ?? {}) as Record<string, unknown>);
}

export async function saveCheckinMetricValues(
  challengeId: string,
  values: Record<string, number>,
  extras?: { notes?: string | null; logChoices?: Record<string, string> | null },
) {
  await saveCheckinMetricValuesWithClient(supabase as never, challengeId, values, extras);
}

export async function editHonorCheckinIncrement(input: {
  checkinId: string;
  metricValues: Record<string, number>;
  notes?: string | null;
  logChoices?: Record<string, string> | null;
}) {
  const { error } = await supabase.rpc('edit_honor_checkin_increment', {
    p_checkin_id: input.checkinId,
    p_metric_values: input.metricValues,
    p_notes: input.notes ?? null,
    p_log_choices: input.logChoices ?? null,
  });
  if (error) {
    throw new Error(getErrorMessage(error));
  }
}

export async function submitCheckin(
  challengeId: string,
  forUserId?: string | null,
  opts?: { officialCoin?: boolean; periodKey?: string | null },
) {
  try {
    logCheckinPhase('submit', 'start');
    const periodKey = String(opts?.periodKey ?? '').trim();
    const parsed = opts?.officialCoin && periodKey
      ? await submitOfficialCoinCheckinDayWithClient(supabase as never, challengeId, periodKey)
      : opts?.officialCoin
        ? await submitOfficialCoinCheckinWithClient(supabase as never, challengeId)
        : await submitCheckinWithClient(supabase as never, challengeId, forUserId);
    logCheckinPhase('submit', parsed?.id ? 'ok' : 'empty');
    requestPushAfterValue();
    return parsed;
  } catch (error) {
    logCheckinPhase('submit', 'fail', error instanceof Error ? error.message : 'submit failed');
    logPostgrestError('checkin-submit', error);
    reportAppError({ route: 'submit_checkin', error, payload: { challenge_id: challengeId } });
    throw error instanceof Error ? error : new Error(getErrorMessage(error));
  }
}
