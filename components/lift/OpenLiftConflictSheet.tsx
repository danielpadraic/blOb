import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { ChromeOverlay } from '@/components/ui/ChromeOverlay';
import type { LiftSessionSummary } from '@/lib/lift/types';
import { THEME, themeShadow } from '@/lib/theme';

type OpenLiftConflictSheetProps = {
  session: LiftSessionSummary | null;
  busy?: boolean;
  error?: string | null;
  onComplete: () => void;
  onDiscard: () => void;
  onOpen: () => void;
  onClose: () => void;
};

/**
 * A second open lift cannot silently Complete the first. Ask Complete or discard, and keep
 * leftover work on the previous session until they finish it.
 */
export function OpenLiftConflictSheet({
  session,
  busy = false,
  error,
  onComplete,
  onDiscard,
  onOpen,
  onClose,
}: OpenLiftConflictSheetProps) {
  const insets = useSafeAreaInsets();
  if (!session) {
    return null;
  }

  return (
    <ChromeOverlay visible onClose={busy ? undefined : onClose} align="end" dim="heavy" zIndex={140}>
      <View
        style={{
          backgroundColor: THEME.surface,
          borderTopLeftRadius: THEME.radius,
          borderTopRightRadius: THEME.radius,
          paddingHorizontal: 20,
          paddingTop: 16,
          paddingBottom: Math.max(insets.bottom, 16),
          gap: 10,
          ...themeShadow('card'),
        }}>
        <AppText style={{ fontSize: 18, fontWeight: '800', color: THEME.textPrimary }}>
          Finish the open lift first
        </AppText>
        <AppText style={{ fontSize: 14, lineHeight: 20, color: THEME.textMuted }}>
          {session.title} is still open. Complete it or discard it before starting another.
        </AppText>
        {error ? (
          <AppText style={{ fontSize: 13, fontWeight: '600', color: THEME.danger }}>{error}</AppText>
        ) : null}
        <Button title={busy ? 'Working…' : 'Complete'} loading={busy} onPress={onComplete} />
        <Button title="Discard" variant="danger" disabled={busy} onPress={onDiscard} />
        <Button title="Open that lift" variant="outline" disabled={busy} onPress={onOpen} />
        <Button title="Not now" variant="ghost" disabled={busy} onPress={onClose} />
      </View>
    </ChromeOverlay>
  );
}
