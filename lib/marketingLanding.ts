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
  headline: 'Get better at anything.',
  sub: 'Turn it into a competition.',
  competeWith: 'Compete with friends, family, or complete strangers.',
  orYourself: 'Or just with yourself.',
  earnPrizes: 'Earn prizes. Track the progress. See who stays with it.',
  whatYouCanCompete: 'Anything you can prove.',
  proveLine: 'If you can do it and prove it, you can compete in it.',
  howItWorks: 'How it works',
  whoItsWith: 'Who it’s with',
  whoLine: 'Friends. Family. Strangers. Or just you.',
  boardLine: 'The board shows the same thing either way: who did the work.',
  closing: 'You’ve got this.',
  madeBy: 'Made by humans. Inspired by Bob.',
} as const;

export const MARKETING_WHAT_IT_IS = [
  {
    label: 'Move',
    line: 'A workout you do every day.',
  },
  {
    label: 'Connect',
    line: 'A goal with friends or family.',
  },
  {
    label: 'Grow',
    line: 'A skill you want to learn.',
  },
  {
    label: 'Stay Consistent',
    line: 'A goal only you care about.',
  },
] as const;

export const MARKETING_HOW_IT_WORKS = [
  'Create or join a challenge.',
  'Check in with proof.',
  'See who stuck with it. Earn the prize if there is one.',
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
    ...MARKETING_WHAT_IT_IS.flatMap((row) => [row.label, row.line]),
    ...MARKETING_HOW_IT_WORKS,
  ].join('\n');
}
