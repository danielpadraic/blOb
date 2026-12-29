import { useCallback, useRef, useState } from 'react';
import { useRouter } from 'expo-router';
import { useQueryClient } from '@tanstack/react-query';

import { completeOpenLiftSession, discardOpenLiftSession } from '@/lib/lift/openConflict';
import { isOpenLiftConflictError } from '@/lib/lift/openConflictError';
import type { LiftSessionSummary } from '@/lib/lift/types';
import { LIFT_KEY } from '@/hooks/useLift';
import { liftSessionHref } from '@/lib/routes';

/**
 * Catch a second open-lift save, ask Complete or discard, then retry the original action.
 */
export function useOpenLiftConflict() {
  const router = useRouter();
  const client = useQueryClient();
  const [session, setSession] = useState<LiftSessionSummary | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const retry = useRef<(() => Promise<void>) | null>(null);

  const guard = useCallback(async (action: () => Promise<void>) => {
    try {
      await action();
      return true;
    } catch (caught) {
      if (isOpenLiftConflictError(caught)) {
        retry.current = action;
        setSession(caught.open);
        setError(null);
        return false;
      }
      throw caught;
    }
  }, []);

  const close = useCallback(() => {
    if (busy) {
      return;
    }
    retry.current = null;
    setSession(null);
    setError(null);
  }, [busy]);

  const finish = useCallback(async (work: () => Promise<void>) => {
    setBusy(true);
    setError(null);
    try {
      await work();
      void client.invalidateQueries({ queryKey: [LIFT_KEY] });
      const next = retry.current;
      if (next) {
        await next();
      }
      retry.current = null;
      setSession(null);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Could not finish that lift.');
    } finally {
      setBusy(false);
    }
  }, [client]);

  const onComplete = useCallback(() => {
    if (!session) {
      return;
    }
    void finish(() => completeOpenLiftSession(session.id));
  }, [finish, session]);

  const onDiscard = useCallback(() => {
    if (!session) {
      return;
    }
    void finish(() => discardOpenLiftSession(session.id));
  }, [finish, session]);

  const onOpen = useCallback(() => {
    if (!session) {
      return;
    }
    const id = session.id;
    retry.current = null;
    setSession(null);
    setError(null);
    router.push(liftSessionHref(id));
  }, [router, session]);

  return {
    guard,
    sheetProps: {
      session,
      busy,
      error,
      onComplete,
      onDiscard,
      onOpen,
      onClose: close,
    },
  };
}
