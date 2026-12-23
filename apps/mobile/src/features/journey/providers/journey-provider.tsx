import { createContext, use, useCallback, useEffect, useRef, useState, type ReactNode } from 'react';

import { scheduleReminders } from '../lib/reminders';
import { dayKey } from '../lib/time';
import { journeyStorage } from '../storage/journey-storage';
import type { CheckIn, Journey, JourneyDraft } from '../types';

type JourneyContextValue = {
  loading: boolean;
  journey: Journey | null;
  start: (draft: JourneyDraft) => void;
  update: (changes: Partial<Journey>) => void;
  checkIn: (entry: CheckIn) => void;
  /** Files the running attempt with its reason and starts a new one now. */
  relapse: (input: { reason: string | null; askSupport: boolean }) => void;
  erase: () => void;
};

const JourneyContext = createContext<JourneyContextValue | null>(null);

export function JourneyProvider({ children }: { children: ReactNode }) {
  const [loading, setLoading] = useState(true);
  const [journey, setJourney] = useState<Journey | null>(null);
  // Two actions in the same frame must build on each other, not on the last render.
  const current = useRef<Journey | null>(null);

  const commit = useCallback((next: Journey | null) => {
    current.current = next;
    if (next) journeyStorage.save(next);
    else journeyStorage.clear();
    setJourney(next);
  }, []);

  useEffect(() => {
    journeyStorage.load().then((stored) => {
      current.current = stored;
      setJourney(stored);
      setLoading(false);
    });
  }, []);

  const soberSince = journey?.soberSince;
  const dailyReminder = journey?.dailyReminder;
  useEffect(() => {
    if (loading) return;
    scheduleReminders(current.current).catch((error) => console.warn('Reminders not scheduled', error));
  }, [loading, soberSince, dailyReminder]);

  const update = useCallback(
    (changes: Partial<Journey>) => {
      if (current.current) commit({ ...current.current, ...changes });
    },
    [commit],
  );

  const start = (draft: JourneyDraft) =>
    commit({ version: 1, ...draft, relapses: [], checkIns: {}, supportAskedAt: null });

  const checkIn = (entry: CheckIn) =>
    update({ checkIns: { ...current.current?.checkIns, [dayKey()]: entry } });

  const relapse = ({ reason, askSupport }: { reason: string | null; askSupport: boolean }) => {
    if (!current.current) return;
    const at = new Date().toISOString();
    update({
      soberSince: at,
      supportAskedAt: askSupport ? at : null,
      relapses: [{ id: at, at, startedAt: current.current.soberSince, reason }, ...current.current.relapses],
    });
  };

  return (
    <JourneyContext value={{ loading, journey, start, update, checkIn, relapse, erase: () => commit(null) }}>
      {children}
    </JourneyContext>
  );
}

export function useJourney() {
  const context = use(JourneyContext);
  if (!context) throw new Error('useJourney must be used inside <JourneyProvider>');
  return context;
}
