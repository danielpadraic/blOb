import { describe, expect, it } from 'vitest';

import { dashboardOfficialLiveChallenge } from '@/lib/dashboard/liveChallenges';
import { OFFICIAL_FITNESS_TITLE } from '@/lib/officialCoin';

const NOW = new Date('2026-12-28T18:00:00.000Z');

function room(
  id: string,
  extras: {
    joined?: boolean;
    daysLogged?: number;
    allowedDays?: number;
    status?: string;
    ends_at?: string;
  } = {},
) {
  return {
    joined: extras.joined ?? true,
    daysLogged: extras.daysLogged ?? 0,
    allowedDays: extras.allowedDays ?? 7,
    challenge: {
      id,
      status: extras.status ?? 'live',
      starts_at: '2026-12-27T06:00:00.000Z',
      ends_at: extras.ends_at ?? '2027-01-03T06:00:00.000Z',
      days_required: extras.allowedDays ?? 7,
    },
  };
}

describe('Official Fitness on the You dashboard', () => {
  it('shows one joined live Official room even with zero days logged', () => {
    const row = dashboardOfficialLiveChallenge({
      weekly: room('week-1'),
      monthly: room('month-1', { allowedDays: 31 }),
      now: NOW,
    });
    expect(row).toEqual({
      id: 'week-1',
      title: OFFICIAL_FITNESS_TITLE,
      line: '0 of 7',
      progress: 0,
    });
  });

  it('does not invent a second card for the monthly sibling', () => {
    const row = dashboardOfficialLiveChallenge({
      weekly: room('week-1', { daysLogged: 3 }),
      monthly: room('month-1', { daysLogged: 8, allowedDays: 31 }),
      now: NOW,
    });
    expect(row?.id).toBe('week-1');
    expect(row?.title).toBe(OFFICIAL_FITNESS_TITLE);
  });

  it('hides Official when the user has not joined', () => {
    expect(
      dashboardOfficialLiveChallenge({
        weekly: room('week-1', { joined: false }),
        monthly: room('month-1', { joined: false }),
        now: NOW,
      }),
    ).toBeNull();
  });

  it('hides an ended or settled Official room', () => {
    expect(
      dashboardOfficialLiveChallenge({
        weekly: room('week-1', { status: 'settled' }),
        monthly: room('month-1', { status: 'ended' }),
        now: NOW,
      }),
    ).toBeNull();
  });
});
