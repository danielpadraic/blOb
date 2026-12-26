import { AUTH_LOGIN_PATH } from '@/lib/authRedirect';
import { POST_LOGIN_HREF } from '@/lib/routes';

export const MARKETING_BG = '#000000';
export const MARKETING_LOGIN_HREF = '/login';

export const MARKETING_COPY = {
  wordmarkLeft: 'bl',
  wordmarkO: 'O',
  wordmarkRight: 'b',
  signIn: 'Sign in',
  createAccount: 'Create account',
  getStarted: 'Get started',
  movement: 'Movement. Community. Growth.',
  smallDecisions: 'Small decisions. Big future.',
  join: 'Join blOb.',
  track: 'Track your progress. Compete in challenges. Build habits that last.',
  whatItIs: 'What it is',
  whoItsFor: 'Who it’s for',
  howItWorks: 'How it works',
  closing: 'You’ve got this.',
  madeBy: 'Made by humans. Inspired by Bob.',
} as const;

export const MARKETING_WHAT_IT_IS = [
  {
    label: 'Move',
    color: '#2C9B89',
    line: 'A challenge is a goal you can prove.',
  },
  {
    label: 'Connect',
    color: '#9B6BFF',
    line: 'You make one, or you join one.',
  },
  {
    label: 'Grow',
    color: '#8FCB5A',
    line: 'Each day you check in with a photo, a workout, or whatever the challenge asks for.',
  },
  {
    label: 'Stay Consistent',
    color: '#F08A3A',
    line: 'The board shows who stayed with it.',
  },
] as const;

export const MARKETING_WHO_ITS_FOR = [
  'Friends who want the same goal.',
  'Someone who will do the work if the work is visible.',
  'A habit you can show.',
] as const;

export const MARKETING_HOW_IT_WORKS = [
  'Create or join a challenge.',
  'Check in with proof.',
  'See who stuck with it.',
] as const;

export const MARKETING_BANNED_PHRASES = [
  'unlock',
  'revolutionize',
  'empower',
  'seamless',
  'cutting-edge',
  'game-changer',
  'crypto',
  'cash-out',
  'cash out',
  'AI coach',
  'gambling',
  'betting',
  'chance',
] as const;

export type IndexGatePath = 'boot' | 'auth' | 'setup' | 'app';

export type IndexLanding =
  | { kind: 'marketing' }
  | { kind: 'redirect'; href: string };

/** Cold start at `/`. Logged-out visitors see marketing. A session never does. */
export function indexLanding(input: {
  isPasswordRecovery: boolean;
  session: boolean;
  path: IndexGatePath;
}): IndexLanding {
  if (input.isPasswordRecovery) {
    return { kind: 'redirect', href: '/auth/reset-password' };
  }
  if (input.path === 'auth' || (!input.session && input.path === 'boot')) {
    return { kind: 'marketing' };
  }
  if (input.path === 'app') {
    return { kind: 'redirect', href: POST_LOGIN_HREF };
  }
  return { kind: 'redirect', href: '/onboarding' };
}

export function marketingLoginHref(): string {
  return MARKETING_LOGIN_HREF;
}

/** Auth callbacks and failed sign-in still land on the existing login route. */
export function authFailureLoginPath(): string {
  return AUTH_LOGIN_PATH;
}

export function marketingCopyBlob(): string {
  return [
    ...Object.values(MARKETING_COPY),
    ...MARKETING_WHAT_IT_IS.map((row) => row.line),
    ...MARKETING_WHO_ITS_FOR,
    ...MARKETING_HOW_IT_WORKS,
  ].join('\n');
}
