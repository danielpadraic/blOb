import { describe, expect, it } from 'vitest';

import { AUTH_LOGIN_PATH } from '@/lib/authRedirect';
import {
  MARKETING_BANNED_MONEY,
  MARKETING_CATEGORIES,
  MARKETING_LOGIN_HREF,
  MARKETING_PROGRESS,
  MARKETING_REGISTER_HREF,
  marketingCopyBlob,
} from '@/lib/marketingHome';
import { authFailureLoginPath, indexLanding, marketingLoginHref } from '@/lib/marketingLanding';
import { returningUserStorageKey } from '@/lib/returningUser';

describe('indexLanding', () => {
  it('holds the root while auth is still unresolved', () => {
    expect(
      indexLanding({
        isPasswordRecovery: false,
        session: false,
        path: 'boot',
        platform: 'web',
      }),
    ).toEqual({ kind: 'hold' });
  });

  it('shows marketing to a new logged-out web visit at /', () => {
    expect(
      indexLanding({
        isPasswordRecovery: false,
        session: false,
        path: 'auth',
        returningUser: false,
        platform: 'web',
      }),
    ).toEqual({ kind: 'marketing' });
  });

  it('sends a returning logged-out web browser to login', () => {
    expect(
      indexLanding({
        isPasswordRecovery: false,
        session: false,
        path: 'auth',
        returningUser: true,
        platform: 'web',
      }),
    ).toEqual({ kind: 'redirect', href: '/login' });
  });

  it('keeps native logged-out visits on the existing login route', () => {
    expect(
      indexLanding({
        isPasswordRecovery: false,
        session: false,
        path: 'auth',
        platform: 'ios',
      }),
    ).toEqual({ kind: 'redirect', href: '/login' });
    expect(
      indexLanding({
        isPasswordRecovery: false,
        session: false,
        path: 'auth',
        platform: 'android',
      }),
    ).toEqual({ kind: 'redirect', href: '/login' });
  });

  it('keeps a signed-in session on the dashboard cold start', () => {
    expect(
      indexLanding({
        isPasswordRecovery: false,
        session: true,
        path: 'app',
        platform: 'web',
      }),
    ).toEqual({
      kind: 'redirect',
      href: '/profile',
    });
  });

  it('never shows marketing to a session, including setup and recovery', () => {
    expect(
      indexLanding({ isPasswordRecovery: false, session: true, path: 'setup', platform: 'web' }),
    ).toEqual({
      kind: 'redirect',
      href: '/onboarding',
    });
    expect(
      indexLanding({ isPasswordRecovery: true, session: true, path: 'app', platform: 'web' }),
    ).toEqual({
      kind: 'redirect',
      href: '/auth/reset-password',
    });
  });
});

describe('marketing routes and copy', () => {
  it('sends Log in to /login and Try blOb to /register', () => {
    expect(marketingLoginHref()).toBe('/login');
    expect(MARKETING_LOGIN_HREF).toBe('/login');
    expect(MARKETING_REGISTER_HREF).toBe('/register');
  });

  it('keeps auth failure redirects on the existing login path', () => {
    expect(authFailureLoginPath()).toBe(AUTH_LOGIN_PATH);
    expect(AUTH_LOGIN_PATH).toBe('/(auth)/login');
  });

  it('stores only a boolean returning-user flag', () => {
    expect(returningUserStorageKey()).toBe('blob.returningUser');
  });

  it('does not publish sample cash or prize amounts', () => {
    const blob = marketingCopyBlob().toLowerCase();
    for (const phrase of MARKETING_BANNED_MONEY) {
      expect(blob).not.toContain(phrase.toLowerCase());
    }
    expect(blob).not.toMatch(/\$\d/);
  });

  it('keeps the sample dashboard private, illustrative, and free of money or body metrics', () => {
    const blob = marketingCopyBlob().toLowerCase();
    expect(MARKETING_PROGRESS.sampleLabel.toLowerCase()).toContain('illustrative');
    expect(blob).toContain('private to you');
    expect(blob).toContain('body metrics never appear on a public profile');
    expect(blob).toContain('health data stays on your device');
    expect(blob).not.toMatch(/\b(weight|bfp|body fat|bmi)\b/);
    expect(MARKETING_PROGRESS.sampleName).not.toMatch(/daniel/i);
  });

  it('shows more than consistency in the illustrative challenge formats', () => {
    const formats = Object.values(MARKETING_CATEGORIES).map((row) => row.format);
    expect(formats).toEqual(expect.arrayContaining(['Consistency', 'Points', 'Cumulative', 'Distance / goal', 'Honor log']));
  });
});
