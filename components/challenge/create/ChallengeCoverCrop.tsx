import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { Pressable, View } from 'react-native';
import { Image } from 'expo-image';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/ui/AppText';
import { ChromeOverlay } from '@/components/ui/ChromeOverlay';
import { LOBBY_COVER_ASPECT } from '@/lib/lobbyCover';
import { THEME } from '@/lib/theme';

type ChallengeCoverCropProps = {
  uri: string | null;
  busy?: boolean;
  error?: string | null;
  onCancel: () => void;
  onConfirm: () => void;
};

type CoverCropHostApi = {
  setCrop: (next: ChallengeCoverCropProps | null) => void;
};

const CoverCropHostContext = createContext<CoverCropHostApi | null>(null);

function CoverCropSheet({ uri, busy, error, onCancel, onConfirm }: ChallengeCoverCropProps) {
  const insets = useSafeAreaInsets();
  if (!uri) {
    return null;
  }
  return (
    <ChromeOverlay visible onClose={busy ? undefined : onCancel} align="center" dim="heavy" fill zIndex={160}>
      <View
        style={{
          flex: 1,
          paddingTop: insets.top + 16,
          paddingBottom: insets.bottom + 16,
          paddingHorizontal: 20,
          justifyContent: 'center',
        }}>
        <AppText className="text-center text-[15px] font-bold" style={{ color: '#FFFFFF' }}>
          Crop to the lobby card
        </AppText>
        <AppText className="mt-1 text-center text-[13px] leading-5" style={{ color: 'rgba(247,247,245,0.78)' }}>
          This is the frame on the challenge card. Confirm to save it.
        </AppText>
        <View
          style={{
            alignSelf: 'center',
            width: '78%',
            maxWidth: 280,
            aspectRatio: LOBBY_COVER_ASPECT,
            marginTop: 20,
            borderRadius: 16,
            overflow: 'hidden',
            backgroundColor: THEME.surface,
          }}>
          <Image source={{ uri }} style={{ width: '100%', height: '100%' }} contentFit="cover" />
        </View>
        {error ? (
          <AppText className="mt-4 text-center text-[13px] leading-5 text-coral-dark">
            {error}
          </AppText>
        ) : null}
        <View className="mt-6 flex-row justify-center" style={{ gap: 12 }}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Cancel crop"
            onPress={onCancel}
            style={{ minHeight: 44, minWidth: 96, justifyContent: 'center', alignItems: 'center' }}>
            <AppText className="text-[15px] font-semibold" style={{ color: '#FFFFFF' }}>
              Cancel
            </AppText>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Use cropped photo"
            disabled={busy}
            onPress={onConfirm}
            style={{
              minHeight: 44,
              paddingHorizontal: 18,
              borderRadius: 999,
              backgroundColor: THEME.primary,
              justifyContent: 'center',
              alignItems: 'center',
              opacity: busy ? 0.45 : 1,
            }}>
            <AppText className="text-[15px] font-semibold" style={{ color: THEME.primaryForeground }}>
              {busy ? 'Uploading…' : 'Use photo'}
            </AppText>
          </Pressable>
        </View>
      </View>
    </ChromeOverlay>
  );
}

/** Lets the crop sheet sit on the create screen instead of inside the scrolling form. */
export function CoverCropHost({ children }: { children: ReactNode }) {
  const [crop, setCrop] = useState<ChallengeCoverCropProps | null>(null);
  const api = useMemo(() => ({ setCrop }), []);
  return (
    <CoverCropHostContext.Provider value={api}>
      <View style={{ flex: 1 }}>
        {children}
        {crop?.uri ? <CoverCropSheet {...crop} /> : null}
      </View>
    </CoverCropHostContext.Provider>
  );
}

export function ChallengeCoverCrop({ uri, busy, error, onCancel, onConfirm }: ChallengeCoverCropProps) {
  const host = useContext(CoverCropHostContext);
  const cancelRef = useRef(onCancel);
  const confirmRef = useRef(onConfirm);
  cancelRef.current = onCancel;
  confirmRef.current = onConfirm;

  useEffect(() => {
    if (!host) {
      return undefined;
    }
    host.setCrop(
      uri
        ? {
            uri,
            busy,
            error,
            onCancel: () => cancelRef.current(),
            onConfirm: () => confirmRef.current(),
          }
        : null,
    );
    return () => host.setCrop(null);
  }, [busy, error, host, uri]);

  if (host) {
    return null;
  }
  return <CoverCropSheet uri={uri} busy={busy} error={error} onCancel={onCancel} onConfirm={onConfirm} />;
}
