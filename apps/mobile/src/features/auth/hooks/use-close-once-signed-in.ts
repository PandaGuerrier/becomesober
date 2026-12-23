import { router } from 'expo-router';
import { useEffect } from 'react';

import { useAuth } from '../providers/auth-provider';

/** Signing in only serves the friends tab: back onto it, over the sheets it opened. */
export function useCloseOnceSignedIn() {
  const { status } = useAuth();

  useEffect(() => {
    if (status === 'authenticated') router.dismissTo('/friends');
  }, [status]);
}
