import type { LiftSessionSummary } from '@/lib/lift/types';

/**
 * Saving a second open lift used to Complete the first one in the database, skipping leftover
 * checks and weight-moved. The client now stops that save and asks Complete or discard.
 */
export class OpenLiftConflictError extends Error {
  readonly open: LiftSessionSummary;

  constructor(open: LiftSessionSummary) {
    super('Finish or discard the open lift first.');
    this.name = 'OpenLiftConflictError';
    this.open = open;
  }
}

export function isOpenLiftConflictError(value: unknown): value is OpenLiftConflictError {
  return value instanceof OpenLiftConflictError;
}
