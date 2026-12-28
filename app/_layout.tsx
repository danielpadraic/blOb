import '../global.css';
import 'react-native-gesture-handler';
import '@/lib/nativewind';

import { QueryClientProvider } from '@tanstack/react-query';
import { Stack, useGlobalSearchParams, usePathname, useRouter, type Href } from 'expo-router';
import { markReturningUser } from '@/lib/returningUser';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import * as WebBrowser from 'expo-web-browser';
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Platform, useWindowDimensions, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { AppErrorBoundary } from '@/components/ui/AppErrorBoundary';
import { BlobMascot } from '@/components/mascot/BlobMascot';
import { AppText } from '@/components/ui/AppText';
import { MascotState } from '@/components/mascot/MascotState';
import { AuthProvider, useAuth } from '@/hooks/useAuth';
import { WalletProvider } from '@/hooks/useWallet';
import { useMyProfile } from '@/hooks/useProfile';
import { useAppOpenPing } from '@/hooks/useAppOpenPing';
import { installMediaLifecycle, stopMediaUnlessCameraPath } from '@/lib/cameraSession';
import { peekPendingInvite } from '@/lib/challengeInvites';
import { challengeInviteHref, inviteHref } from '@/lib/routes';
import { isWideDashboardWindow } from '@/lib/dashboard/wide';
import { FEED_COLUMN_MAX, THEME } from '@/lib/theme';
import { queryClient } from '@/lib/queryClient';
import { paymentsProviderError } from '@/services/payments';
import { canonicalizeWwwBlobHost } from '@/lib/webHost';
import { isProfileComplete } from '@/utils/validators';

canonicalizeWwwBlobHost();

export { AppErrorBoundary as ErrorBoundary };

WebBrowser.maybeCompleteAuthSession();
SplashScreen.preventAutoHideAsync();
installMediaLifecycle();

const ROOT_STACK_OPTIONS = {
  headerShown: false,
  contentStyle: { backgroundColor: THEME.background },
} as const;

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <QueryClientProvider client={queryClient}>
          <AuthProvider>
            <WalletProvider>
              <StatusBar style="dark" />
              <AppFrame>
                <RootNavigator />
              </AppFrame>
            </WalletProvider>
          </AuthProvider>
        </QueryClientProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

function RootNavigator() {
  const { isLoading, isConfigured, session, isPasswordRecovery } = useAuth();
  const { isBootstrapping, path, profile } = useMyProfile();
  const pathname = usePathname();
  const onOnboarding = pathname.startsWith('/onboarding');
  const [bootExpired, setBootExpired] = useState(false);
  const blocking = isLoading || isBootstrapping || path === 'boot';
  useAppOpenPing();

  useEffect(() => {
    stopMediaUnlessCameraPath(pathname);
  }, [pathname]);

  useEffect(() => {
    if (session) {
      markReturningUser();
    }
  }, [session]);

  useEffect(() => {
    if (!blocking) {
      setBootExpired(false);
      return;
    }
    const handle = setTimeout(() => setBootExpired(true), 2000);
    return () => clearTimeout(handle);
  }, [blocking]);

  const resolvedPath = useMemo(() => {
    if (path !== 'boot') {
      return path;
    }
    if (!bootExpired) {
      return 'boot';
    }
    if (!session) {
      return 'auth';
    }
    return isProfileComplete(profile) ? 'app' : 'setup';
  }, [bootExpired, path, profile, session]);
  const keepSetupMounted = resolvedPath === 'setup' || (resolvedPath === 'app' && onOnboarding);

  useEffect(() => {
    if (!blocking || bootExpired) {
      void SplashScreen.hideAsync();
    }
  }, [blocking, bootExpired]);

  if (!isConfigured) {
    return (
      <View className="flex-1" style={{ backgroundColor: THEME.background }}>
        <MascotState
          kind="error"
          title="Supabase is not wired up"
          body="Copy .env.example to .env and add EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_ANON_KEY. Then run the SQL in supabase/schema.sql."
        />
      </View>
    );
  }

  const paymentsError = paymentsProviderError();
  if (paymentsError) {
    return (
      <View className="flex-1" style={{ backgroundColor: THEME.background }}>
        <MascotState kind="error" title="Payments are not wired up" body={paymentsError} />
      </View>
    );
  }

  // Session + profile check must always resolve. A missing profile is onboarding, not a hang.
  if (blocking && !bootExpired && path === 'boot') {
    return <BootSplash />;
  }

  return (
    <>
      <RecoveryRedirect ready={!blocking || bootExpired} active={isPasswordRecovery} />
      <PendingInviteRedirect ready={resolvedPath === 'app' && !isPasswordRecovery} />
      <Stack screenOptions={ROOT_STACK_OPTIONS}>
        <Stack.Protected guard={resolvedPath === 'auth'}>
          <Stack.Screen name="(auth)" />
        </Stack.Protected>
        <Stack.Protected guard={keepSetupMounted}>
          <Stack.Screen name="onboarding" />
        </Stack.Protected>
        <Stack.Screen name="index" />
        <Stack.Screen name="terms" />
        <Stack.Screen name="privacy" />
        <Stack.Screen name="auth" />
        <Stack.Screen name="oauthredirect" />
        <Stack.Screen name="invite/[token]" />
        <Stack.Protected guard={resolvedPath === 'app'}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="admin" options={{ headerShown: false }} />
          {/* Route group `story` stays so `/story/[id]` links keep working. User-facing name is Wave. */}
          <Stack.Screen
            name="story"
            options={{
              headerShown: false,
              animation: 'fade',
              presentation: 'transparentModal',
              contentStyle: { backgroundColor: 'transparent' },
            }}
          />
          <Stack.Screen
            name="reel"
            options={{
              headerShown: false,
              animation: 'fade',
              presentation: 'transparentModal',
              contentStyle: { backgroundColor: 'transparent' },
            }}
          />
          <Stack.Screen
            name="wave"
            options={{
              headerShown: false,
              animation: 'fade',
              presentation: 'transparentModal',
              contentStyle: { backgroundColor: 'transparent' },
            }}
          />
          <Stack.Screen
            name="round"
            options={{
              headerShown: false,
              animation: 'fade',
              presentation: 'transparentModal',
              contentStyle: { backgroundColor: 'transparent' },
            }}
          />
        </Stack.Protected>
        <Stack.Screen name="+not-found" />
      </Stack>
    </>
  );
}

function BootSplash() {
  return (
    <View className="flex-1 items-center justify-center" style={{ backgroundColor: THEME.background }}>
      <BlobMascot size={220} motion="pulse" />
      <AppText className="mt-6" style={{ color: THEME.textMuted }}>
        blOb is waking up…
      </AppText>
    </View>
  );
}

function AppFrame({ children }: { children: ReactNode }) {
  const { width } = useWindowDimensions();
  const pathname = usePathname();
  const publicPath = pathname.replace(/\/\([^/]+\)/g, '') || '/';
  const publicCreamWeb =
    Platform.OS === 'web' &&
    (publicPath === '/' ||
      publicPath === '/login' ||
      publicPath === '/register' ||
      publicPath === '/forgot-password');
  if (publicCreamWeb) {
    return <View style={{ flex: 1, backgroundColor: '#f8f7ef' }}>{children}</View>;
  }
  if (Platform.OS !== 'web' || isWideDashboardWindow(width)) {
    return children;
  }
  return (
    <View style={{ flex: 1, alignItems: 'center', backgroundColor: THEME.primary }}>
      <View
        style={{
          flex: 1,
          width: '100%',
          maxWidth: FEED_COLUMN_MAX,
          backgroundColor: THEME.background,
          overflow: 'hidden',
        }}>
        {children}
      </View>
    </View>
  );
}

function RecoveryRedirect({ ready, active }: { ready: boolean; active: boolean }) {
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!ready || !active) {
      return;
    }
    if (pathname.startsWith('/auth/reset-password')) {
      return;
    }
    router.replace('/auth/reset-password' as Href);
  }, [active, pathname, ready, router]);

  return null;
}

function PendingInviteRedirect({ ready }: { ready: boolean }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useGlobalSearchParams<{ invite?: string | string[] }>();
  const inviteParam = Array.isArray(params.invite) ? params.invite[0] : params.invite;
  const redirecting = useRef(false);

  useEffect(() => {
    if (!ready || redirecting.current) {
      return;
    }
    if (pathname.startsWith('/invite')) {
      return;
    }
    if (pathname.includes('/challenges/') && String(inviteParam ?? '').trim()) {
      return;
    }
    if (
      pathname.startsWith('/auth') ||
      pathname.startsWith('/onboarding') ||
      pathname.includes('/login') ||
      pathname.includes('/register')
    ) {
      return;
    }
    let cancelled = false;
    void peekPendingInvite().then((pending) => {
      if (cancelled || !pending?.token) {
        return;
      }
      if (pathname.startsWith('/invite')) {
        return;
      }
      if (pathname.includes('/challenges/') && String(inviteParam ?? '').trim()) {
        return;
      }
      redirecting.current = true;
      router.replace(
        pending.challengeId
          ? challengeInviteHref(pending.challengeId, pending.token)
          : inviteHref(pending.token),
      );
    });
    return () => {
      cancelled = true;
    };
  }, [inviteParam, pathname, ready, router]);

  return null;
}
