import { type ReactNode } from 'react';
import { ActivityIndicator, Platform, Pressable, View } from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Path, Rect } from 'react-native-svg';

import { LoginHero } from '@/components/auth/LoginHero';
import { AppText } from '@/components/ui/AppText';
import { KeyboardFormShell } from '@/components/ui/KeyboardFormShell';
import { FEED_COLUMN_MAX } from '@/lib/theme';

const AUTH_LOGO = require('@/assets/marketing/blob-logo.webp');

export const AUTH_BG = '#f8f7ef';
export const AUTH_PAPER = '#fffef9';
export const AUTH_INK = '#142e2a';
export const AUTH_MUTED = '#53635d';
export const AUTH_TEAL = '#087c6e';
export const AUTH_LINE = '#d9dfd6';
export const AUTH_ERROR = '#9b3a3a';
export const AUTH_INFO = '#087c6e';

export const AUTH_INPUT_STYLE = {
  borderRadius: 18,
  backgroundColor: AUTH_PAPER,
} as const;

export function isAuthCancelled(error: unknown): boolean {
  if (typeof error === 'object' && error && 'code' in error) {
    if (String(error.code).toLowerCase().includes('cancel')) {
      return true;
    }
  }
  return error instanceof Error && error.message.toLowerCase().includes('cancel');
}

export function AuthShell({
  children,
  footer,
  scrollToTopKey,
}: {
  children: ReactNode;
  footer?: ReactNode;
  scrollToTopKey?: string | number;
}) {
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: AUTH_BG }} edges={['top', 'left', 'right']}>
      <Stack.Screen options={{ contentStyle: { backgroundColor: AUTH_BG } }} />
      <StatusBar style="dark" />
      <View style={{ flex: 1, alignItems: 'center', backgroundColor: AUTH_BG }}>
        <View style={{ flex: 1, width: '100%', maxWidth: FEED_COLUMN_MAX }}>
          <KeyboardFormShell
            footer={footer}
            scrollToTopKey={scrollToTopKey}
            backgroundColor={AUTH_BG}
            footerBackground={AUTH_BG}
            tone="light"
            paddingHorizontal={22}
            protectFieldFocus>
            <View className="items-center pt-3">
              <Image
                source={AUTH_LOGO}
                style={{ width: 148, height: 52, backgroundColor: 'transparent' }}
                contentFit="contain"
                accessibilityLabel="blOb"
              />
              <AppText className="mt-2 text-[15px] font-medium" style={{ color: AUTH_INK }}>
                Movement. Community. Growth.
              </AppText>
              <AppText className="mt-1 text-[14px] font-semibold" style={{ color: AUTH_TEAL }}>
                Small decisions. Big future.
              </AppText>
            </View>
            {children}
            {footer ? null : (
              <View className="mt-auto items-center pt-8">
                <AppText className="text-center text-[12px]" style={{ color: AUTH_MUTED }}>
                  <AppText style={{ color: AUTH_TEAL }}>♥ </AppText>
                  Made by humans. Inspired by Bob.
                </AppText>
                <AppText className="mt-2 text-[13px] font-semibold" style={{ color: AUTH_TEAL }}>
                  You’ve got this.
                </AppText>
              </View>
            )}
          </KeyboardFormShell>
        </View>
      </View>
    </SafeAreaView>
  );
}

export function AuthGateIntro() {
  return (
    <>
      <LoginHero />
      <View className="mt-2">
        <AppText className="text-center text-[22px] font-extrabold" style={{ color: AUTH_INK }}>
          Join blOb.
        </AppText>
        <AppText
          className="mt-2 text-center text-[13px] leading-5"
          style={{ color: AUTH_MUTED }}>
          Track your progress. Compete in challenges. Build habits that last.
        </AppText>
      </View>
    </>
  );
}

export function AuthEmailButton({
  onPress,
  disabled,
}: {
  onPress: () => void;
  disabled?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Continue with Email"
      disabled={disabled}
      onPress={onPress}
      style={{ borderRadius: 100, overflow: 'hidden', minHeight: 56, opacity: disabled ? 0.38 : 1 }}>
      <LinearGradient
        colors={['#087c6e', '#06685c']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{
          minHeight: 56,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 10,
          paddingHorizontal: 16,
        }}>
        <EnvelopeIcon />
        <AppText className="text-[16px] font-semibold" style={{ color: '#FFFFFF' }}>
          Continue with Email
        </AppText>
      </LinearGradient>
    </Pressable>
  );
}

export function AuthAppleButton({
  onPress,
  disabled,
  loading,
}: {
  onPress: () => void;
  disabled?: boolean;
  loading?: boolean;
}) {
  if (Platform.OS !== 'ios') {
    return null;
  }
  const isDisabled = Boolean(disabled || loading);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Sign in with Apple"
      accessibilityState={{ disabled: isDisabled, busy: Boolean(loading) }}
      disabled={isDisabled}
      onPress={onPress}
      style={{
        minHeight: 56,
        borderRadius: 100,
        backgroundColor: '#000000',
        alignItems: 'center',
        justifyContent: 'center',
        flexDirection: 'row',
        gap: 10,
        opacity: isDisabled ? 0.38 : 1,
      }}>
      {loading ? (
        <ActivityIndicator color="#FFFFFF" />
      ) : (
        <>
          <AppleMark />
          <AppText className="text-[16px] font-semibold" style={{ color: '#FFFFFF' }}>
            Sign in with Apple
          </AppText>
        </>
      )}
    </Pressable>
  );
}

export function AuthGoogleButton({
  onPress,
  disabled,
  loading,
}: {
  onPress: () => void;
  disabled?: boolean;
  loading?: boolean;
}) {
  const isDisabled = Boolean(disabled || loading);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Continue with Google"
      accessibilityState={{ disabled: isDisabled, busy: Boolean(loading) }}
      disabled={isDisabled}
      onPress={onPress}
      style={{
        minHeight: 56,
        borderRadius: 100,
        backgroundColor: AUTH_PAPER,
        borderWidth: 1.5,
        borderColor: AUTH_LINE,
        alignItems: 'center',
        justifyContent: 'center',
        flexDirection: 'row',
        gap: 10,
        opacity: isDisabled ? 0.38 : 1,
      }}>
      {loading ? (
        <ActivityIndicator color={AUTH_INK} />
      ) : (
        <>
          <GoogleMark />
          <AppText className="text-[16px] font-semibold" style={{ color: AUTH_INK }}>
            Continue with Google
          </AppText>
        </>
      )}
    </Pressable>
  );
}

export function AuthOutlineButton({
  title,
  onPress,
  disabled,
}: {
  title: string;
  onPress: () => void;
  disabled?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      disabled={disabled}
      onPress={onPress}
      style={{
        minHeight: 56,
        borderRadius: 100,
        borderWidth: 1.5,
        borderColor: AUTH_TEAL,
        backgroundColor: 'transparent',
        alignItems: 'center',
        justifyContent: 'center',
        opacity: disabled ? 0.38 : 1,
      }}>
      <AppText className="text-[16px] font-semibold" style={{ color: AUTH_TEAL }}>
        {title}
      </AppText>
    </Pressable>
  );
}

export function AuthPrimaryButton({
  title,
  onPress,
  disabled,
  loading,
}: {
  title: string;
  onPress: () => void;
  disabled?: boolean;
  loading?: boolean;
}) {
  const isDisabled = Boolean(disabled || loading);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityState={{ disabled: isDisabled, busy: Boolean(loading) }}
      disabled={isDisabled}
      onPress={onPress}
      style={{
        minHeight: 56,
        borderRadius: 100,
        backgroundColor: AUTH_TEAL,
        alignItems: 'center',
        justifyContent: 'center',
        opacity: isDisabled ? 0.38 : 1,
      }}>
      {loading ? (
        <ActivityIndicator color="#FFFFFF" />
      ) : (
        <AppText className="text-[16px] font-semibold" style={{ color: '#FFFFFF' }}>
          {title}
        </AppText>
      )}
    </Pressable>
  );
}

export function AuthOrDivider() {
  return (
    <View className="my-1 flex-row items-center gap-3">
      <View className="h-px flex-1" style={{ backgroundColor: AUTH_LINE }} />
      <AppText className="text-[12px]" style={{ color: AUTH_MUTED }}>
        or
      </AppText>
      <View className="h-px flex-1" style={{ backgroundColor: AUTH_LINE }} />
    </View>
  );
}

export function AuthBackButton({ onPress }: { onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel="Back"
      hitSlop={12}
      style={{ minHeight: 44, justifyContent: 'center', alignSelf: 'flex-start' }}>
      <AppText className="text-[15px] font-semibold" style={{ color: AUTH_TEAL }}>
        Back
      </AppText>
    </Pressable>
  );
}

function EnvelopeIcon() {
  return (
    <View accessible={false} importantForAccessibility="no" pointerEvents="none">
      <Svg width={18} height={18} viewBox="0 0 24 24" focusable={false}>
        <Rect x="3" y="5" width="18" height="14" rx="2" fill="none" stroke="#FFFFFF" strokeWidth="1.8" />
        <Path d="M4 7l8 6 8-6" fill="none" stroke="#FFFFFF" strokeWidth="1.8" strokeLinejoin="round" />
      </Svg>
    </View>
  );
}

function AppleMark() {
  return (
    <View accessible={false} importantForAccessibility="no" pointerEvents="none">
      <Svg width={16} height={18} viewBox="0 0 16 18" focusable={false}>
        <Path
          d="M12.7 9.5c0-2.1 1.7-3.1 1.8-3.2-1-1.4-2.5-1.6-3-1.6-1.3-.1-2.5.8-3.1.8-.7 0-1.7-.7-2.8-.7-1.4 0-2.8.9-3.5 2.2-1.5 2.6-.4 6.4 1.1 8.5.7 1 1.6 2.2 2.7 2.1 1.1 0 1.5-.7 2.8-.7s1.7.7 2.8.7c1.2 0 1.9-1 2.6-2 .8-1.2 1.2-2.3 1.2-2.4-.1 0-2.3-.9-2.6-3.7ZM10.6 3.4c.6-.7 1-1.7.9-2.7-.9 0-1.9.6-2.5 1.3-.6.6-1.1 1.6-.9 2.6 1 .1 1.9-.5 2.5-1.2Z"
          fill="#FFFFFF"
        />
      </Svg>
    </View>
  );
}

function GoogleMark() {
  return (
    <View accessible={false} importantForAccessibility="no" pointerEvents="none">
      <Svg width={18} height={18} viewBox="0 0 24 24" focusable={false}>
        <Path
          d="M21.6 12.23c0-.74-.07-1.45-.19-2.13H12v4.03h5.38a4.6 4.6 0 0 1-2 3.02v2.5h3.23c1.89-1.74 2.99-4.3 2.99-7.42Z"
          fill="#4285F4"
        />
        <Path
          d="M12 22c2.7 0 4.96-.9 6.62-2.35l-3.23-2.5c-.9.6-2.04.96-3.39.96-2.6 0-4.81-1.76-5.6-4.12H3.07v2.58A10 10 0 0 0 12 22Z"
          fill="#34A853"
        />
        <Path
          d="M6.4 13.99A6.01 6.01 0 0 1 6.08 12c0-.69.12-1.36.32-1.99V7.43H3.07A10 10 0 0 0 2 12c0 1.61.39 3.14 1.07 4.57l3.33-2.58Z"
          fill="#FBBC05"
        />
        <Path
          d="M12 5.96c1.47 0 2.79.5 3.83 1.5l2.87-2.87C16.95 2.97 14.7 2 12 2A10 10 0 0 0 3.07 7.43l3.33 2.58C7.19 7.72 9.4 5.96 12 5.96Z"
          fill="#EA4335"
        />
      </Svg>
    </View>
  );
}
