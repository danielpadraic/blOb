import { Platform } from 'react-native';

import { AUTH_LOGIN_PATH } from '@/lib/authRedirect';
import { MARKETING_LOGIN_HREF } from '@/lib/marketingHome';
import { POST_LOGIN_HREF } from '@/lib/routes';

export type IndexGatePath = 'boot' | 'auth' | 'setup' | 'app';

export type IndexLanding =
  | { kind: 'marketing' }
  | { kind: 'hold' }
  | { kind: 'redirect'; href: string };

/** Cold start at `/`. Wait for a definitive session. Marketing is the logged-out web entry. */
export function indexLanding(input: {
  isPasswordRecovery: boolean;
  session: boolean;
  path: IndexGatePath;
  returningUser?: boolean;
  platform?: string;
}): IndexLanding {
  if (input.path === 'boot') {
    return { kind: 'hold' };
  }
  if (input.isPasswordRecovery) {
    return { kind: 'redirect', href: '/auth/reset-password' };
  }
  if (input.session && input.path === 'app') {
    return { kind: 'redirect', href: POST_LOGIN_HREF };
  }
  if (input.session) {
    return { kind: 'redirect', href: '/onboarding' };
  }
  const platform = input.platform ?? Platform.OS;
  if (platform !== 'web') {
    return { kind: 'redirect', href: MARKETING_LOGIN_HREF };
  }
  if (input.returningUser) {
    return { kind: 'redirect', href: MARKETING_LOGIN_HREF };
  }
  return { kind: 'marketing' };
}

export function marketingLoginHref(): string {
  return MARKETING_LOGIN_HREF;
}

/** Auth callbacks and failed sign-in still land on the existing login route. */
export function authFailureLoginPath(): string {
  return AUTH_LOGIN_PATH;
}
