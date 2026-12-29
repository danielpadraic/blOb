import { zodResolver } from '@hookform/resolvers/zod';
import { Redirect, useRouter, type Href } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Alert, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { MascotState } from '@/components/mascot/MascotState';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { KeyboardFormShell } from '@/components/ui/KeyboardFormShell';
import { Screen } from '@/components/ui/Screen';
import { useAuth } from '@/hooks/useAuth';
import { useMyProfile } from '@/hooks/useProfile';
import { reportAppError } from '@/lib/appErrors';
import { postAuthLandingHref } from '@/lib/authRedirect';
import { copy } from '@/lib/copy';
import { THEME } from '@/lib/theme';
import { getPasswordUpdateMessage } from '@/utils/errors';
import { setPasswordSchema, type SetPasswordValues } from '@/utils/validators';

export default function ResetPasswordScreen() {
  const router = useRouter();
  const { session, isLoading, isPasswordRecovery, updatePassword, finishPasswordRecovery } = useAuth();
  const { path } = useMyProfile();
  const landingHref = postAuthLandingHref(path === 'boot' ? 'setup' : path);
  const [formError, setFormError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [waitedForSession, setWaitedForSession] = useState(false);
  const pendingLand = useRef(false);

  useEffect(() => {
    if (!pendingLand.current || path === 'boot') {
      return;
    }
    pendingLand.current = false;
    router.replace(postAuthLandingHref(path) as Href);
  }, [path, router]);

  useEffect(() => {
    if (session || !isPasswordRecovery) {
      return;
    }
    const timer = setTimeout(() => setWaitedForSession(true), 2500);
    return () => clearTimeout(timer);
  }, [isPasswordRecovery, session]);

  useEffect(() => {
    if (!isLoading && waitedForSession && !session && isPasswordRecovery) {
      finishPasswordRecovery();
    }
  }, [finishPasswordRecovery, isLoading, isPasswordRecovery, session, waitedForSession]);
  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SetPasswordValues>({
    resolver: zodResolver(setPasswordSchema),
    defaultValues: { password: '', confirmPassword: '' },
  });

  if (isLoading || (isPasswordRecovery && !session && !waitedForSession)) {
    return (
      <Screen>
        <MascotState kind="loading" title={copy('auth.signingIn')} />
      </Screen>
    );
  }

  if (!session) {
    return (
      <Screen>
        <View className="flex-1 justify-center gap-4 px-1">
          <AppText className="text-[22px] font-extrabold" style={{ color: THEME.textPrimary }}>
            {copy('auth.setPasswordTitle')}
          </AppText>
          <AppText className="text-sm leading-5" style={{ color: THEME.textMuted }}>
            {copy('auth.resetLinkExpired')}
          </AppText>
          <Button
            title={copy('auth.forgotPassword')}
            onPress={() => router.replace('/(auth)/forgot-password' as Href)}
          />
        </View>
      </Screen>
    );
  }

  if (!isPasswordRecovery && !notice) {
    if (path === 'boot') {
      return (
        <Screen>
          <MascotState kind="loading" title={copy('auth.signingIn')} />
        </Screen>
      );
    }
    return <Redirect href={landingHref as Href} />;
  }

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null);
    try {
      await updatePassword(values.password);
      setNotice(copy('account.passwordUpdated'));
      finishPasswordRecovery();
      Alert.alert(copy('account.passwordUpdated'));
      if (path === 'boot') {
        pendingLand.current = true;
        return;
      }
      router.replace(landingHref as Href);
    } catch (error) {
      reportAppError({ route: 'auth/reset-password', error });
      setFormError(getPasswordUpdateMessage(error));
    }
  });

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: THEME.background }} edges={['top', 'left', 'right']}>
      <KeyboardFormShell
        paddingHorizontal={16}
        footer={
          <Button title={copy('auth.setPasswordTitle')} onPress={onSubmit} loading={isSubmitting} size="lg" />
        }>
        <View className="gap-4 pt-2">
          <AppText className="text-[22px] font-extrabold" style={{ color: THEME.textPrimary }}>
            {copy('auth.setPasswordTitle')}
          </AppText>
          <AppText className="text-sm leading-5" style={{ color: THEME.textMuted }}>
            {copy('auth.setPasswordBody')}
          </AppText>
          {notice ? (
            <AppText className="text-sm font-semibold" style={{ color: THEME.accent }}>
              {notice}
            </AppText>
          ) : null}
          <Controller
            control={control}
            name="password"
            render={({ field: { onChange, onBlur, value } }) => (
              <Input
                label="New password"
                secureTextEntry
                autoComplete="new-password"
                textContentType="newPassword"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                error={errors.password?.message}
                hint={errors.password?.message ? undefined : copy('account.passwordHint')}
              />
            )}
          />
          <Controller
            control={control}
            name="confirmPassword"
            render={({ field: { onChange, onBlur, value } }) => (
              <Input
                label="Confirm password"
                secureTextEntry
                autoComplete="new-password"
                textContentType="newPassword"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                error={errors.confirmPassword?.message}
              />
            )}
          />
          {formError ? (
            <AppText className="text-sm" style={{ color: THEME.danger }}>
              {formError}
            </AppText>
          ) : null}
        </View>
      </KeyboardFormShell>
    </SafeAreaView>
  );
}
