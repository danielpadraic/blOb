import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { Platform, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';

const BOB = require('@/assets/marketing/blob-wave-sticker.webp');
const COIN = require('@/assets/marketing/blob-coin.webp');
const FITNESS = require('@/assets/marketing/fitness.png');
const SPORTS = require('@/assets/marketing/sports.png');
const CREATIVE = require('@/assets/marketing/creative.png');
const LEARNING = require('@/assets/marketing/learning.png');

const AUTH_INK = '#142e2a';

const PILLARS: Array<{
  label: string;
  icon: number;
  top?: number;
  bottom?: number;
  left?: number;
  right?: number;
}> = [
  { label: 'Move', icon: FITNESS, top: 14, left: 8 },
  { label: 'Play', icon: SPORTS, top: 14, right: 8 },
  { label: 'Create', icon: CREATIVE, bottom: 18, left: 8 },
  { label: 'Learn', icon: LEARNING, bottom: 18, right: 8 },
];

const cardShadow =
  Platform.OS === 'web'
    ? ({ boxShadow: '0 22px 55px rgba(25, 56, 43, 0.10)' } as object)
    : {
        shadowColor: '#19382b',
        shadowOpacity: 0.12,
        shadowRadius: 22,
        shadowOffset: { width: 0, height: 10 },
        elevation: 4,
      };

export function LoginHero({ compact = false, short = false }: { compact?: boolean; short?: boolean }) {
  const height = short ? 132 : compact ? 220 : 328;
  const bob = short ? 96 : compact ? 148 : 220;
  return (
    <View
      style={{
        height,
        width: '100%',
        marginTop: 14,
        borderRadius: 26,
        overflow: 'hidden',
        ...cardShadow,
      }}>
      <LinearGradient
        colors={['#1e6658', '#103e36']}
        start={{ x: 0.2, y: 0 }}
        end={{ x: 0.9, y: 1 }}
        style={{ flex: 1 }}>
        <View
          pointerEvents="none"
          style={{
            position: 'absolute',
            width: 220,
            height: 220,
            borderRadius: 110,
            borderWidth: 1,
            borderColor: 'rgba(255,255,255,0.28)',
            top: 28,
            left: '50%',
            marginLeft: -110,
          }}
        />
        <Image
          source={BOB}
          style={{
            position: 'absolute',
            left: '50%',
            bottom: short ? 4 : compact ? 8 : 10,
            width: bob,
            height: bob,
            marginLeft: -bob / 2,
            backgroundColor: 'transparent',
          }}
          contentFit="contain"
          contentPosition="bottom"
          cachePolicy="memory-disk"
          recyclingKey="bob-wave-sticker"
          accessibilityLabel="Bob"
        />
        <Image
          source={COIN}
          style={{
            position: 'absolute',
            right: compact ? 86 : 92,
            top: short ? 10 : compact ? 16 : 18,
            width: short ? 36 : compact ? 46 : 56,
            height: short ? 36 : compact ? 46 : 56,
            backgroundColor: 'transparent',
          }}
          contentFit="contain"
          accessibilityLabel="blOb coin"
        />
        {PILLARS.map((pillar) => (
          <View
            key={pillar.label}
            style={{
              position: 'absolute',
              top: short && pillar.top != null ? 8 : pillar.top,
              bottom: short && pillar.bottom != null ? 8 : pillar.bottom,
              left: pillar.left,
              right: pillar.right,
              width: short ? 64 : 78,
              alignItems: 'center',
              backgroundColor: 'rgba(255,254,249,0.94)',
              borderRadius: 16,
              paddingVertical: 6,
              paddingHorizontal: 4,
            }}>
            <Image
              source={pillar.icon}
              style={{
                width: short ? 28 : compact ? 40 : 48,
                height: short ? 28 : compact ? 40 : 48,
                backgroundColor: 'transparent',
              }}
              contentFit="contain"
              accessibilityLabel={pillar.label}
            />
            <AppText
              className="mt-0.5 text-center text-[10px] font-extrabold"
              style={{ color: AUTH_INK, letterSpacing: 0.2 }}>
              {pillar.label}
            </AppText>
          </View>
        ))}
      </LinearGradient>
    </View>
  );
}
