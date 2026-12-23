import { useFocusEffect } from 'expo-router';
import { useCallback, useRef, useState } from 'react';

import { ApiError } from '@/lib/api';

import type { HelpMessage } from '../api/help-api';

const REFRESH_MS = 4000;

/**
 * The messages of an open chat, asked again every few seconds while it is on screen. `load` must
 * be stable, or null while there is no conversation. `gone` turns true once it was deleted.
 */
export function useChat(load: (() => Promise<HelpMessage[]>) | null) {
  const [messages, setMessages] = useState<HelpMessage[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [gone, setGone] = useState(false);
  // A refresh asked before a message was sent does not have it: it must not replace the answer.
  const actions = useRef(0);

  const run = useCallback(async (action: () => Promise<HelpMessage[]>) => {
    actions.current++;
    setMessages(await action());
    setGone(false);
  }, []);

  useFocusEffect(
    useCallback(() => {
      if (!load) return;
      const refresh = async () => {
        try {
          const before = actions.current;
          const result = await load();
          if (before === actions.current) setMessages(result);
          setFailed(false);
        } catch (error) {
          if (error instanceof ApiError && error.status === 404) setGone(true);
          else setFailed(true);
        }
      };
      refresh();
      const timer = setInterval(refresh, REFRESH_MS);
      return () => clearInterval(timer);
    }, [load]),
  );

  return { messages, failed, gone, run };
}
