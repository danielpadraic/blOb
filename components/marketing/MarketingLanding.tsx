import { Image } from 'expo-image';
import { Stack, useRouter, type Href } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Platform, Pressable, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppText } from '@/components/ui/AppText';
import {
  MARKETING_BG,
  MARKETING_COPY,
  MARKETING_HOW_IT_WORKS,
  MARKETING_LOGIN_HREF,
  MARKETING_WHAT_IT_IS,
} from '@/lib/marketingLanding';
import { FEED_COLUMN_MAX, THEME } from '@/lib/theme';

const BOB = require('@/assets/login/blob-login.png');
const ICON_MOVE = require('@/assets/login/login-icon1.png');
const ICON_CONNECT = require('@/assets/login/login-icon2.png');
const ICON_GROW = require('@/assets/login/login-icon3.png');
const ICON_STREAK = require('@/assets/login/login-icon4.png');

const WHAT_ICONS = [ICON_MOVE, ICON_CONNECT, ICON_GROW, ICON_STREAK] as const;

const PILLARS: Array<{
  label: string;
  icon: number;
  color: string;
  top?: number;
  bottom?: number;
  left?: number;
  right?: number;
}> = [
  { label: 'Move', icon: ICON_MOVE, color: THEME.accent, top: 8, left: 0 },
  { label: 'Grow', icon: ICON_GROW, color: '#8FCB5A', top: 8, right: 0 },
  { label: 'Connect', icon: ICON_CONNECT, color: '#9B6BFF', bottom: 28, left: 0 },
  { label: 'Stay Consistent', icon: ICON_STREAK, color: '#F08A3A', bottom: 12, right: 0 },
];

const glowStyle =
  Platform.OS === 'web'
    ? {
        position: 'absolute' as const,
        left: '50%' as const,
        top: 58,
        width: 280,
        height: 280,
        marginLeft: -140,
        borderRadius: 140,
        backgroundColor: 'rgba(44, 155, 137, 0.5)',
        filter: 'blur(48px)',
      }
    : {
        position: 'absolute' as const,
        left: '50%' as const,
        top: 108,
        width: 44,
        height: 44,
        marginLeft: -22,
        borderRadius: 22,
        backgroundColor: THEME.accent,
        shadowColor: THEME.accent,
        shadowOpacity: 0.95,
        shadowRadius: 56,
        shadowOffset: { width: 0, height: 0 },
      };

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
            contentContainerStyle={{ paddingHorizontal: 22, paddingBottom: 56 }}
            keyboardShouldPersistTaps="handled">
            <View
              style={{
                minHeight: 56,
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

            <View style={{ alignItems: 'center', paddingTop: 28, paddingBottom: 12 }}>
              <MarketingHero />
              <AppText
                className="mt-8 text-center text-[28px] font-extrabold leading-8"
                style={{ color: THEME.primaryForeground }}>
                {MARKETING_COPY.headline}
              </AppText>
              <AppText
                className="mt-3 text-center text-[20px] font-semibold"
                style={{ color: THEME.primaryForeground }}>
                {MARKETING_COPY.sub}
              </AppText>
              <AppText
                className="mt-5 text-center text-[16px] font-medium leading-6"
                style={{ color: THEME.primaryForeground }}>
                {MARKETING_COPY.competeWith}
              </AppText>
              <AppText
                className="mt-2 text-center text-[16px] font-medium leading-6"
                style={{ color: THEME.primaryForeground }}>
                {MARKETING_COPY.orYourself}
              </AppText>
              <AppText
                className="mt-2 text-center text-[16px] font-medium leading-6"
                style={{ color: THEME.primaryForeground }}>
                {MARKETING_COPY.earnPrizes}
              </AppText>
              <View style={{ width: '100%', marginTop: 28 }}>
                <MarketingCta title={MARKETING_COPY.getStarted} onPress={openLogin} />
              </View>
            </View>

            <SectionTitle title={MARKETING_COPY.whatYouCanCompete} />
            <View style={{ gap: 16 }}>
              {MARKETING_WHAT_IT_IS.map((row, index) => (
                <View
                  key={row.label}
                  style={{
                    backgroundColor: THEME.primary,
                    borderRadius: THEME.radius,
                    paddingHorizontal: 22,
                    paddingVertical: 22,
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: 16,
                  }}>
                  <Image
                    source={WHAT_ICONS[index]}
                    style={{ width: 52, height: 52 }}
                    contentFit="contain"
                    accessibilityLabel={row.label}
                  />
                  <View style={{ flex: 1, gap: 4 }}>
                    <AppText
                      className="text-[13px] font-extrabold"
                      style={{ color: THEME.accent, letterSpacing: 0.2 }}>
                      {row.label}
                    </AppText>
                    <AppText
                      className="text-[16px] leading-6"
                      style={{ color: THEME.primaryForeground }}>
                      {row.line}
                    </AppText>
                  </View>
                </View>
              ))}
            </View>
            <AppText
              className="mt-5 text-center text-[15px] font-medium leading-6"
              style={{ color: THEME.primaryForeground }}>
              {MARKETING_COPY.proveLine}
            </AppText>

            <SectionTitle title={MARKETING_COPY.howItWorks} />
            <View style={{ gap: 16 }}>
              {MARKETING_HOW_IT_WORKS.map((line, index) => (
                <View
                  key={line}
                  style={{
                    backgroundColor: THEME.primary,
                    borderRadius: THEME.radius,
                    paddingHorizontal: 22,
                    paddingVertical: 22,
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: 18,
                  }}>
                  <AppText
                    className="text-[36px] font-extrabold"
                    style={{ color: THEME.accent, minWidth: 36 }}>
                    {index + 1}
                  </AppText>
                  <AppText
                    className="flex-1 text-[16px] leading-6"
                    style={{ color: THEME.primaryForeground }}>
                    {line}
                  </AppText>
                </View>
              ))}
            </View>

            <SectionTitle title={MARKETING_COPY.whoItsWith} />
            <View
              style={{
                backgroundColor: THEME.primary,
                borderRadius: THEME.radius,
                paddingHorizontal: 22,
                paddingVertical: 22,
                gap: 10,
              }}>
              <AppText
                className="text-center text-[18px] font-semibold leading-7"
                style={{ color: THEME.primaryForeground }}>
                {MARKETING_COPY.whoLine}
              </AppText>
              <AppText
                className="text-center text-[16px] leading-6"
                style={{ color: THEME.primaryForeground }}>
                {MARKETING_COPY.boardLine}
              </AppText>
            </View>

            <View style={{ alignItems: 'center', paddingTop: 48, paddingBottom: 16 }}>
              <AppText
                className="text-center text-[22px] font-semibold"
                style={{ color: THEME.accent }}>
                {MARKETING_COPY.closing}
              </AppText>
              <AppText
                className="mt-4 text-center text-[13px]"
                style={{ color: THEME.textMuted }}>
                {MARKETING_COPY.madeBy}
              </AppText>
              <View style={{ width: '100%', marginTop: 28 }}>
                <MarketingCta title={MARKETING_COPY.getStarted} onPress={openLogin} />
              </View>
            </View>
          </ScrollView>
        </View>
      </View>
    </SafeAreaView>
  );
}

function MarketingHero() {
  return (
    <View style={{ height: 400, width: '100%' }}>
      <View pointerEvents="none" style={glowStyle} />
      <Image
        source={BOB}
        style={{
          position: 'absolute',
          left: '50%',
          top: 52,
          width: 248,
          height: 248,
          marginLeft: -124,
        }}
        contentFit="contain"
        contentPosition="center"
        cachePolicy="memory-disk"
        recyclingKey="bob-3d-wave-landing"
        accessibilityLabel="Bob"
      />
      {PILLARS.map((pillar) => (
        <View
          key={pillar.label}
          style={{
            position: 'absolute',
            top: pillar.top,
            bottom: pillar.bottom,
            left: pillar.left,
            right: pillar.right,
            width: 104,
            alignItems: 'center',
          }}>
          <Image
            source={pillar.icon}
            style={{ width: 64, height: 64 }}
            contentFit="contain"
            accessibilityLabel={pillar.label}
          />
          <AppText
            className="mt-1 text-center text-[12px] font-extrabold"
            style={{ color: pillar.color, letterSpacing: 0.2 }}>
            {pillar.label}
          </AppText>
        </View>
      ))}
    </View>
  );
}

function SectionTitle({ title }: { title: string }) {
  return (
    <AppText
      className="mb-5 mt-12 text-[22px] font-extrabold"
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
        width: '100%',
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
