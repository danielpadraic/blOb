import { describe, expect, it } from 'vitest';

import { workoutOnPhoneDay } from '@/lib/health/workoutPromptDay';

describe('workout prompt same calendar day', () => {
  const denverEvening = new Date('2026-12-28T20:00:00.000-07:00');

  it('keeps a workout that started today in the phone timezone', () => {
    expect(workoutOnPhoneDay('2026-12-28T15:10:00.000-07:00', denverEvening, 'America/Denver')).toBe(true);
  });

  it('drops a workout from yesterday', () => {
    expect(workoutOnPhoneDay('2026-12-27T18:00:00.000-07:00', denverEvening, 'America/Denver')).toBe(false);
  });

  it('drops a workout from last week', () => {
    expect(workoutOnPhoneDay('2026-12-20T12:00:00.000-07:00', denverEvening, 'America/Denver')).toBe(false);
  });

  it('uses the phone timezone, not UTC, around midnight', () => {
    const justAfterMidnightDenver = new Date('2026-12-28T00:30:00.000-07:00');
    expect(workoutOnPhoneDay('2026-12-28T00:10:00.000-07:00', justAfterMidnightDenver, 'America/Denver')).toBe(
      true,
    );
    expect(workoutOnPhoneDay('2026-12-27T23:50:00.000-07:00', justAfterMidnightDenver, 'America/Denver')).toBe(
      false,
    );
  });
});
