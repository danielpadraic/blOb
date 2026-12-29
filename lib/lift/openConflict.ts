import {
  deleteLiftSession,
  fetchLiftSession,
  saveLiftSession,
} from '@/lib/lift/api';
import { canCompleteSession, firstLeftoverTarget, sessionWeightMoved } from '@/lib/lift/complete';
import {
  isOpenLiftConflictError,
  OpenLiftConflictError,
} from '@/lib/lift/openConflictError';

export { isOpenLiftConflictError, OpenLiftConflictError };

/** Complete the previous open session with the same leftover gate and weight-moved as the Complete button. */
export async function completeOpenLiftSession(id: string): Promise<void> {
  const draft = await fetchLiftSession(id);
  if (!draft) {
    throw new Error('That open lift is no longer there.');
  }
  const leftover = firstLeftoverTarget(draft);
  if (leftover || !canCompleteSession(draft)) {
    throw new Error(leftover?.line ?? 'Finish the open lift before completing it.');
  }
  await saveLiftSession(
    {
      ...draft,
      completedAt: new Date().toISOString(),
      status: 'completed',
      weightMoved: sessionWeightMoved(draft),
    },
    { completed: true },
  );
}

export async function discardOpenLiftSession(id: string): Promise<void> {
  await deleteLiftSession(id);
}
