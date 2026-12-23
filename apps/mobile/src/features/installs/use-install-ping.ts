import * as SecureStore from 'expo-secure-store';
import { useEffect } from 'react';
import { Platform } from 'react-native';

import { APP_VERSION, request } from '@/lib/api';
import { RequestTypes } from '@/lib/types/request-types';

const KEY = 'install.id';

/** RFC 4122 v4 shape. Only counts installs, so Math.random is random enough. */
function randomId() {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (char) => {
    const value = Math.floor(Math.random() * 16);
    return (char === 'x' ? value : (value % 4) + 8).toString(16);
  });
}

/** Counts this install in the backoffice: a random id, never tied to an account or a journey. */
export function useInstallPing() {
  useEffect(() => {
    if (Platform.OS === 'web') return;
    (async () => {
      let installId = await SecureStore.getItemAsync(KEY);
      if (!installId) {
        installId = randomId();
        await SecureStore.setItemAsync(KEY, installId);
      }
      await request<void>('/installs', {
        method: RequestTypes.POST,
        body: { installId, platform: Platform.OS, appVersion: APP_VERSION },
      });
    })().catch(() => {});
  }, []);
}
