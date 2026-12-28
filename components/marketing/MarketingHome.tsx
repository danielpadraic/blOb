import { Redirect, type Href } from 'expo-router';

import { MARKETING_LOGIN_HREF } from '@/lib/marketingHome';

/** Native logged-out `/` stays on the existing login flow. Marketing is the web entry. */
export function MarketingHome() {
  return <Redirect href={MARKETING_LOGIN_HREF as Href} />;
}
