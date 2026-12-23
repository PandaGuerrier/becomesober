import { useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';

import { useAuth } from '@/features/auth/providers/auth-provider';
import { sharedSoberSince } from '@/features/journey/lib/timers';
import { useJourney } from '@/features/journey/providers/journey-provider';

import { friendsApi } from '../api/friends-api';

/** Asked offline and only sent days later, a call for support would mislead friends. */
const SUPPORT_EXPIRES_MS = 24 * 60 * 60 * 1000;

/**
 * Keeps the date friends see in step with the phone's: sent when it changes, and again when
 * the app comes back if the last try failed. Only for a signed-in account.
 */
export function useShareSobriety() {
  const { token, user, updateUser } = useAuth();
  const { journey, update } = useJourney();
  const [attempt, setAttempt] = useState(0);
  const sending = useRef(false);

  const since = journey ? sharedSoberSince(journey.timers) : null;
  const supportAskedAt = journey?.supportAskedAt ?? null;
  const known = user?.soberSince ?? null;
  const inStep = since !== null && known !== null && Date.parse(since) === Date.parse(known);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') setAttempt((value) => value + 1);
    });
    return () => subscription.remove();
  }, []);

  useEffect(() => {
    if (!token || !user?.profileCompleted || !since || sending.current) return;
    if (inStep && !supportAskedAt) return;

    sending.current = true;
    const askSupport = !!supportAskedAt && Date.now() - Date.parse(supportAskedAt) < SUPPORT_EXPIRES_MS;
    friendsApi
      .shareSobriety(token, { since, askSupport })
      .then(async () => {
        if (supportAskedAt) update({ supportAskedAt: null });
        await updateUser({ ...user, soberSince: since });
      })
      .catch((error) => console.warn('Sobriety date not shared', error))
      .finally(() => {
        sending.current = false;
      });
  }, [attempt, token, user, since, supportAskedAt, inStep, update, updateUser]);
}
