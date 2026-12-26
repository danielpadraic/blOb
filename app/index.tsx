import { Redirect } from 'expo-router';
import type { Href } from 'expo-router';

import { MarketingLanding } from '@/components/marketing/MarketingLanding';
import { useAuth } from '@/hooks/useAuth';
import { useMyProfile } from '@/hooks/useProfile';
import { indexLanding } from '@/lib/marketingLanding';

export default function Index() {
  const { session, isPasswordRecovery } = useAuth();
  const { path } = useMyProfile();
  const landing = indexLanding({
    isPasswordRecovery,
    session: Boolean(session),
    path,
  });

  if (landing.kind === 'redirect') {
    return <Redirect href={landing.href as Href} />;
  }

  return <MarketingLanding />;
}
