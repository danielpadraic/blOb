import { describe, expect, it } from 'vitest';

import { AUTH_LOGIN_PATH } from '@/lib/authRedirect';
import {
  MARKETING_BANNED_PHRASES,
  MARKETING_COPY,
  MARKETING_HOW_IT_WORKS,
  MARKETING_LOGIN_HREF,
  MARKETING_WHAT_IT_IS,
  authFailureLoginPath,
  indexLanding,
  marketingCopyBlob,
  marketingLoginHref,
} from '@/lib/marketingLanding';

describe('indexLanding', () => {
  it('shows marketing to a logged-out visit at /', () => {
    expect(indexLanding({ isPasswordRecovery: false, session: false, path: 'auth' })).toEqual({
      kind: 'marketing',
    });
    expect(indexLanding({ isPasswordRecovery: false, session: false, path: 'boot' })).toEqual({
      kind: 'marketing',
    });
  });

  it('keeps a signed-in session on the dashboard cold start', () => {
    expect(indexLanding({ isPasswordRecovery: false, session: true, path: 'app' })).toEqual({
      kind: 'redirect',
      href: '/profile',
    });
  });

  it('never shows marketing to a session, including setup and recovery', () => {
    expect(indexLanding({ isPasswordRecovery: false, session: true, path: 'setup' })).toEqual({
      kind: 'redirect',
      href: '/onboarding',
    });
    expect(indexLanding({ isPasswordRecovery: false, session: true, path: 'boot' })).toEqual({
      kind: 'redirect',
      href: '/onboarding',
    });
    expect(indexLanding({ isPasswordRecovery: true, session: true, path: 'app' })).toEqual({
      kind: 'redirect',
      href: '/auth/reset-password',
    });
  });
});

describe('marketing copy and login href', () => {
  it('sends Sign in, Create account, and Get started to /login', () => {
    expect(marketingLoginHref()).toBe('/login');
    expect(MARKETING_LOGIN_HREF).toBe('/login');
    expect(MARKETING_COPY.signIn).toBe('Sign in');
    expect(MARKETING_COPY.createAccount).toBe('Create account');
    expect(MARKETING_COPY.getStarted).toBe('Get started');
  });

  it('keeps auth failure redirects on the existing login path', () => {
    expect(authFailureLoginPath()).toBe(AUTH_LOGIN_PATH);
    expect(AUTH_LOGIN_PATH).toBe('/(auth)/login');
  });

  it('uses the specified lines exactly and skips banned phrasing', () => {
    expect(MARKETING_COPY.headline).toBe('Get better at anything.');
    expect(MARKETING_COPY.sub).toBe('Turn it into a competition.');
    expect(MARKETING_COPY.competeWith).toBe(
      'Compete with friends, family, or complete strangers.',
    );
    expect(MARKETING_COPY.orYourself).toBe('Or just with yourself.');
    expect(MARKETING_COPY.earnPrizes).toBe(
      'Earn prizes. Track the progress. See who stays with it.',
    );
    expect(MARKETING_COPY.whatYouCanCompete).toBe('Anything you can prove.');
    expect(MARKETING_WHAT_IT_IS.map((row) => [row.label, row.line])).toEqual([
      ['Move', 'A workout you do every day.'],
      ['Connect', 'A goal with friends or family.'],
      ['Grow', 'A skill you want to learn.'],
      ['Stay Consistent', 'A goal only you care about.'],
    ]);
    expect(MARKETING_COPY.proveLine).toBe('If you can do it and prove it, you can compete in it.');
    expect(MARKETING_COPY.howItWorks).toBe('How it works');
    expect([...MARKETING_HOW_IT_WORKS]).toEqual([
      'Create or join a challenge.',
      'Check in with proof.',
      'See who stuck with it. Earn the prize if there is one.',
    ]);
    expect(MARKETING_COPY.whoItsWith).toBe('Who it’s with');
    expect(MARKETING_COPY.whoLine).toBe('Friends. Family. Strangers. Or just you.');
    expect(MARKETING_COPY.boardLine).toBe(
      'The board shows the same thing either way: who did the work.',
    );
    expect(MARKETING_COPY.closing).toBe('You’ve got this.');
    expect(MARKETING_COPY.madeBy).toBe('Made by humans. Inspired by Bob.');

    const blob = marketingCopyBlob().toLowerCase();
    expect(blob).toContain('get better at anything.');
    expect(blob).toContain('turn it into a competition.');
    expect(blob).toContain('friends. family. strangers. or just you.');
    expect(blob).not.toContain('fitness-only');
    for (const phrase of MARKETING_BANNED_PHRASES) {
      expect(blob).not.toContain(phrase.toLowerCase());
    }
  });
});
