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
  headline: 'Compete in things you can actually do.',
  movement: 'Movement. Community. Growth.',
  smallDecisions: 'Small decisions. Big future.',
  whatItIs: 'What it is',
  howItWorks: 'How it works',
  closing: 'You’ve got this.',
  madeBy: 'Made by humans. Inspired by Bob.',
} as const;

export const MARKETING_WHAT_IT_IS = [
  {
    label: 'Move',
    line: 'Check in with a photo or a workout.',
  },
  {
    label: 'Connect',
    line: 'Friends on the same goal.',
  },
  {
    label: 'Grow',
    line: 'The board shows who stayed with it.',
  },
  {
    label: 'Stay Consistent',
    line: 'One day at a time.',
  },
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
    ...MARKETING_HOW_IT_WORKS,
  ].join('\n');
}
