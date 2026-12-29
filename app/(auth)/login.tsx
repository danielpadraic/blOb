import { zodResolver } from '@hookform/resolvers/zod';
import { useLocalSearchParams, useRouter, type Href } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Platform, Pressable, View } from 'react-native';

import {
  AuthBackButton,
  AuthAppleButton,
  AuthEmailButton,
  AuthGateIntro,
  AuthGoogleButton,
  AuthOrDivider,
  AuthOutlineButton,
  AuthPrimaryButton,
  AuthShell,
  AUTH_ERROR,
  AUTH_INFO,
  AUTH_INPUT_STYLE,
  AUTH_TEAL,
  isAuthCancelled,
} from '@/components/auth/AuthShell';
import { AppText } from '@/components/ui/AppText';
import { Input } from '@/components/ui/Input';
import { useAuth } from '@/hooks/useAuth';
import { copy } from '@/lib/copy';
import { reportAppError } from '@/lib/appErrors';
import { googleAuthErrorPayload } from '@/lib/googleNativeAuth';
import { peekPendingAuthEmail, setPendingAuthEmail, takePendingAuthEmail } from '@/lib/authFormMemory';
import { loginHrefWithoutEmailQuery, registerHrefWithForm } from '@/lib/authRedirect';
import { googleWebClientId } from '@/lib/googleSignInConfig';
import { getAuthFormMessage } from '@/utils/errors';
import { loginSchema, type LoginValues } from '@/utils/validators';

function isStickyConfiguredBanner(text: string): boolean {
  const blob = text.toLowerCase();
  if (!blob.includes('configured in this build')) {
    return false;
  }
  return Platform.OS === 'web' || Boolean(googleWebClientId());
}

export default function LoginScreen() {
  const router = useRouter();
  const { signIn, signInWithGoogle, signInWithApple, oauthLoading } = useAuth();
  const { authError, email, inbox } = useLocalSearchParams<{
    authError?: string | string[];
    email?: string | string[];
    inbox?: string | string[];
  }>();
  const inboxHint = (Array.isArray(inbox) ? inbox[0] : inbox) === '1';
  const queryEmail = (Array.isArray(email) ? email[0] : email)?.trim() ?? '';
  const [seedEmail] = useState(() => peekPendingAuthEmail() || queryEmail);
  const prefillEmail = seedEmail;
  const [emailStep, setEmailStep] = useState(inboxHint || Boolean(prefillEmail));
  const [formError, setFormError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(
    inboxHint ? copy('auth.checkInboxThenSignIn') : null,
  );

  useEffect(() => {
    takePendingAuthEmail();
  }, []);

  useEffect(() => {
    const raw = Array.isArray(authError) ? authError[0] : authError;
    if (!raw) {
      return;
    }
    try {
      const decoded = decodeURIComponent(raw).replace(/\s+/g, ' ').trim().slice(0, 180);
      if (isStickyConfiguredBanner(decoded)) {
        return;
      }
      setFormError(decoded);
    } catch {
      const fallback = raw.replace(/\s+/g, ' ').trim().slice(0, 180);
      if (isStickyConfiguredBanner(fallback)) {
        return;
      }
      setFormError(fallback);
    }
  }, [authError]);
  const {
    control,
    handleSubmit,
    getValues,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: prefillEmail, password: '' },
  });
  const appliedInboundEmail = useRef<string | null>(null);
  const fieldsEdited = useRef(false);

  useEffect(() => {
    if (fieldsEdited.current) {
      return;
    }
    const inbound = prefillEmail || queryEmail;
    if (inbound && appliedInboundEmail.current !== inbound) {
      appliedInboundEmail.current = inbound;
      setValue('email', inbound);
    }
    if (inboxHint || inbound) {
      setEmailStep(true);
      if (inboxHint) {
        setInfo(copy('auth.checkInboxThenSignIn'));
      }
    }
  }, [inboxHint, prefillEmail, queryEmail, setValue]);

  useEffect(() => {
    if (!queryEmail) {
      return;
    }
    router.replace(loginHrefWithoutEmailQuery({ authError, inbox }) as Href);
  }, [authError, inbox, queryEmail, router]);

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null);
    try {
      await signIn(values.email.trim(), values.password);
    } catch (error) {
      reportAppError({ route: 'auth/login', error });
      setFormError(getAuthFormMessage(error));
    }
  });

  async function runGoogle() {
    setFormError(null);
    try {
      await signInWithGoogle();
    } catch (error) {
      if (isAuthCancelled(error)) {
        return;
      }
      reportAppError({
        route: 'auth/login-google',
        error,
        payload: googleAuthErrorPayload(error),
      });
      setFormError(getAuthFormMessage(error));
    }
  }

  async function runApple() {
    setFormError(null);
    try {
      await signInWithApple();
    } catch (error) {
      if (isAuthCancelled(error)) {
        return;
      }
      reportAppError({ route: 'auth/login-apple', error });
      setFormError(getAuthFormMessage(error));
    }
  }

  return (
    <AuthShell
      scrollToTopKey={emailStep ? 'email' : 'gate'}
      footer={
        emailStep ? (
          <AuthPrimaryButton title={copy('auth.signIn')} onPress={onSubmit} loading={isSubmitting} />
        ) : undefined
      }>
      {emailStep ? (
        <View className="mt-8 gap-4">
          <AuthBackButton onPress={() => setEmailStep(false)} />
          <Controller
            control={control}
            name="email"
            render={({ field: { onChange, onBlur, value } }) => (
              <Input
                key="email"
                name="email"
                label="Email"
                autoCapitalize="none"
                autoComplete="email"
                autoCorrect={false}
                textContentType="emailAddress"
                keyboardType="email-address"
                keyboardAppearance="light"
                style={AUTH_INPUT_STYLE}
                value={value}
                onChangeText={(text) => {
                  fieldsEdited.current = true;
                  onChange(text);
                }}
                onBlur={onBlur}
                error={errors.email?.message}
              />
            )}
          />
          <Controller
            control={control}
            name="password"
            render={({ field: { onChange, onBlur, value } }) => (
              <Input
                key="password"
                name="password"
                label="Password"
                secureTextEntry
                autoComplete="current-password"
                autoCapitalize="none"
                autoCorrect={false}
                textContentType="password"
                keyboardAppearance="light"
                style={AUTH_INPUT_STYLE}
                value={value}
                onChangeText={(text) => {
                  fieldsEdited.current = true;
                  onChange(text);
                }}
                onBlur={onBlur}
                error={errors.password?.message}
              />
            )}
          />
          {info ? (
            <AppText className="text-sm" style={{ color: AUTH_INFO }}>
              {info}
            </AppText>
          ) : null}
          {formError ? (
            <AppText className="text-sm" style={{ color: AUTH_ERROR }}>
              {formError}
            </AppText>
          ) : null}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={copy('auth.forgotPassword')}
            hitSlop={8}
            onPress={() => {
              const typed = getValues('email')?.trim();
              if (typed) {
                setPendingAuthEmail(typed);
              }
              router.push('/(auth)/forgot-password' as Href);
            }}
            style={{ minHeight: 44, justifyContent: 'center' }}>
            <AppText className="text-sm font-semibold" style={{ color: AUTH_TEAL }}>
              {copy('auth.forgotPassword')}
            </AppText>
          </Pressable>
        </View>
      ) : (
        <>
          <AuthGateIntro />
          <View className="mt-6 gap-3">
            {formError ? (
              <AppText className="text-center text-sm" style={{ color: AUTH_ERROR }}>
                {formError}
              </AppText>
            ) : null}
            <AuthEmailButton
              disabled={isSubmitting || oauthLoading}
              onPress={() => {
                setFormError(null);
                setEmailStep(true);
              }}
            />
            <AuthAppleButton
              disabled={isSubmitting || oauthLoading}
              loading={oauthLoading}
              onPress={() => void runApple()}
            />
            <AuthGoogleButton
              disabled={isSubmitting || oauthLoading}
              loading={oauthLoading}
              onPress={() => void runGoogle()}
            />
            <AuthOrDivider />
            <AuthOutlineButton
              title="Create an Account"
              disabled={isSubmitting || oauthLoading}
              onPress={() => router.push(registerHrefWithForm())}
            />
          </View>
        </>
      )}
    </AuthShell>
  );
}
