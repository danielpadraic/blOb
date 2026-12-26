import { Image } from 'expo-image';
import { Stack, useRouter, type Href } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Pressable, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { LoginHero } from '@/components/auth/LoginHero';
import { AppText } from '@/components/ui/AppText';
import {
  MARKETING_BG,
  MARKETING_COPY,
  MARKETING_HOW_IT_WORKS,
  MARKETING_LOGIN_HREF,
  MARKETING_WHAT_IT_IS,
  MARKETING_WHO_ITS_FOR,
} from '@/lib/marketingLanding';
import { FEED_COLUMN_MAX, THEME } from '@/lib/theme';

const ICON_MOVE = require('@/assets/login/login-icon1.png');
const ICON_CONNECT = require('@/assets/login/login-icon2.png');
const ICON_GROW = require('@/assets/login/login-icon3.png');
const ICON_STREAK = require('@/assets/login/login-icon4.png');

const WHAT_ICONS = [ICON_MOVE, ICON_CONNECT, ICON_GROW, ICON_STREAK] as const;

export function MarketingLanding() {
  const router = useRouter();

  function openLogin() {
    router.push(MARKETING_LOGIN_HREF as Href);
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: MARKETING_BG }} edges={['top', 'left', 'right']}>
      <Stack.Screen options={{ contentStyle: { backgroundColor: MARKETING_BG } }} />
      <StatusBar style="light" />
      <View style={{ flex: 1, alignItems: 'center', backgroundColor: MARKETING_BG }}>
        <View style={{ flex: 1, width: '100%', maxWidth: FEED_COLUMN_MAX }}>
          <ScrollView
            style={{ flex: 1, backgroundColor: MARKETING_BG }}
            contentContainerStyle={{ paddingHorizontal: 22, paddingBottom: 40 }}
            keyboardShouldPersistTaps="handled">
            <View
              style={{
                minHeight: 52,
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 12,
              }}>
              <AppText
                className="text-[28px] font-extrabold tracking-tight"
                style={{ color: THEME.primaryForeground }}>
                {MARKETING_COPY.wordmarkLeft}
                <AppText className="text-[28px] font-extrabold" style={{ color: THEME.accent }}>
                  {MARKETING_COPY.wordmarkO}
                </AppText>
                {MARKETING_COPY.wordmarkRight}
              </AppText>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={MARKETING_COPY.signIn}
                  hitSlop={8}
                  onPress={openLogin}
                  style={{ minHeight: 44, justifyContent: 'center' }}>
                  <AppText className="text-[14px] font-semibold" style={{ color: THEME.accent }}>
                    {MARKETING_COPY.signIn}
                  </AppText>
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={MARKETING_COPY.createAccount}
                  hitSlop={8}
                  onPress={openLogin}
                  style={{ minHeight: 44, justifyContent: 'center' }}>
                  <AppText className="text-[14px] font-semibold" style={{ color: THEME.accent }}>
                    {MARKETING_COPY.createAccount}
                  </AppText>
                </Pressable>
              </View>
            </View>

            <View style={{ alignItems: 'center', paddingTop: 8 }}>
              <LoginHero />
              <AppText
                className="mt-2 text-center text-[15px] font-medium"
                style={{ color: THEME.primaryForeground }}>
                {MARKETING_COPY.movement}
              </AppText>
              <AppText
                className="mt-1 text-center text-[14px] font-semibold"
                style={{ color: THEME.accent }}>
                {MARKETING_COPY.smallDecisions}
              </AppText>
              <AppText
                className="mt-5 text-center text-[22px] font-extrabold"
                style={{ color: THEME.primaryForeground }}>
                {MARKETING_COPY.join}
              </AppText>
              <AppText
                className="mt-2 text-center text-[13px] leading-5"
                style={{ color: 'rgba(255,255,255,0.78)' }}>
                {MARKETING_COPY.track}
              </AppText>
              <View style={{ width: '100%', marginTop: 20 }}>
                <MarketingCta title={MARKETING_COPY.getStarted} onPress={openLogin} />
              </View>
            </View>

            <SectionTitle title={MARKETING_COPY.whatItIs} />
            <View style={{ gap: 14 }}>
              {MARKETING_WHAT_IT_IS.map((row, index) => (
                <View
                  key={row.label}
                  style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                  <Image
                    source={WHAT_ICONS[index]}
                    style={{ width: 40, height: 40 }}
                    contentFit="contain"
                    accessibilityLabel={row.label}
                  />
                  <AppText
                    className="flex-1 text-[15px] leading-5"
                    style={{ color: THEME.primaryForeground }}>
                    {row.line}
                  </AppText>
                </View>
              ))}
            </View>

            <SectionTitle title={MARKETING_COPY.whoItsFor} />
            <View style={{ gap: 10 }}>
              {MARKETING_WHO_ITS_FOR.map((line) => (
                <AppText
                  key={line}
                  className="text-[15px] leading-5"
                  style={{ color: THEME.primaryForeground }}>
                  {line}
                </AppText>
              ))}
            </View>

            <SectionTitle title={MARKETING_COPY.howItWorks} />
            <View style={{ gap: 10 }}>
              {MARKETING_HOW_IT_WORKS.map((line, index) => (
                <AppText
                  key={line}
                  className="text-[15px] leading-5"
                  style={{ color: THEME.primaryForeground }}>
                  {index + 1}. {line}
                </AppText>
              ))}
            </View>

            <View style={{ alignItems: 'center', paddingTop: 36, paddingBottom: 12 }}>
              <AppText
                className="text-center text-[18px] font-semibold"
                style={{ color: THEME.accent }}>
                {MARKETING_COPY.closing}
              </AppText>
              <AppText
                className="mt-3 text-center text-[12px]"
                style={{ color: 'rgba(255,255,255,0.55)' }}>
                {MARKETING_COPY.madeBy}
              </AppText>
              <View style={{ width: '100%', marginTop: 20 }}>
                <MarketingCta title={MARKETING_COPY.getStarted} onPress={openLogin} />
              </View>
            </View>
          </ScrollView>
        </View>
      </View>
    </SafeAreaView>
  );
}

function SectionTitle({ title }: { title: string }) {
  return (
    <AppText
      className="mb-3 mt-8 text-[18px] font-extrabold"
      style={{ color: THEME.primaryForeground }}>
      {title}
    </AppText>
  );
}

function MarketingCta({ title, onPress }: { title: string; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      onPress={onPress}
      style={{
        minHeight: 56,
        borderRadius: 16,
        backgroundColor: THEME.accent,
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 16,
      }}>
      <AppText className="text-[16px] font-semibold" style={{ color: THEME.primaryForeground }}>
        {title}
      </AppText>
    </Pressable>
  );
}
