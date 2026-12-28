import { Redirect } from 'expo-router';
import type { Href } from 'expo-router';
import { useEffect } from 'react';
import { View } from 'react-native';

import { MarketingHome } from '@/components/marketing/MarketingHome';
import { useAuth } from '@/hooks/useAuth';
import { useMyProfile } from '@/hooks/useProfile';
import { indexLanding } from '@/lib/marketingLanding';
import { hasReturningUserFlag, markReturningUser } from '@/lib/returningUser';
import { THEME } from '@/lib/theme';

export default function Index() {
  const { session, isPasswordRecovery, isLoading } = useAuth();
  const { path, isBootstrapping } = useMyProfile();

  useEffect(() => {
    if (session) {
      markReturningUser();
    }
  }, [session]);

  const landing = indexLanding({
    isPasswordRecovery,
    session: Boolean(session),
    path: isLoading || isBootstrapping ? 'boot' : path,
    returningUser: hasReturningUserFlag(),
  });

  if (landing.kind === 'hold') {
    return <View style={{ flex: 1, backgroundColor: THEME.background }} />;
  }

  if (landing.kind === 'redirect') {
    return <Redirect href={landing.href as Href} />;
  }

  return <MarketingHome />;
}
