import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';

import { useAuth } from '@/features/auth/providers/auth-provider';

import { helperApi, helpApi } from '../api/help-api';
import { helpStorage } from '../storage/help-storage';

const REFRESH_MS = 30_000;

/** For the home screen: is a reply waiting, and does this account answer the others. */
export function useHelpStatus() {
  const { token } = useAuth();
  const [replied, setReplied] = useState(false);
  const [helper, setHelper] = useState({ helper: false, unread: 0 });

  useFocusEffect(
    useCallback(() => {
      const refresh = () => {
        helpStorage
          .load()
          .then(async (helpToken) => setReplied(!!helpToken && (await helpApi.unread(helpToken))))
          .catch(() => {});
        if (token) helperApi.status(token).then(setHelper, () => {});
      };
      refresh();
      const timer = setInterval(refresh, REFRESH_MS);
      return () => clearInterval(timer);
    }, [token]),
  );

  return { replied, helper: !!token && helper.helper, waiting: helper.unread };
}
