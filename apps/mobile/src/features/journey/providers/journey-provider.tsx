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
  /** Files the timer's running attempt with its reason and starts a new one now. */
  relapse: (input: { timerId: string; reason: string | null; askSupport: boolean }) => void;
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

  const starts = journey?.timers.map((timer) => timer.soberSince).join();
  const dailyReminder = journey?.dailyReminder;
  useEffect(() => {
    if (loading) return;
    scheduleReminders(current.current).catch((error) => console.warn('Reminders not scheduled', error));
  }, [loading, starts, dailyReminder]);

  const update = useCallback(
    (changes: Partial<Journey>) => {
      if (current.current) commit({ ...current.current, ...changes });
    },
    [commit],
  );

  const start = (draft: JourneyDraft) =>
    commit({ version: 2, ...draft, relapses: [], checkIns: {}, supportAskedAt: null });

  const checkIn = (entry: CheckIn) =>
    update({ checkIns: { ...current.current?.checkIns, [dayKey()]: entry } });

  const relapse = ({ timerId, reason, askSupport }: { timerId: string; reason: string | null; askSupport: boolean }) => {
    const timer = current.current?.timers.find(({ id }) => id === timerId);
    if (!current.current || !timer) return;
    const at = new Date().toISOString();
    update({
      timers: current.current.timers.map((item) => (item === timer ? { ...item, soberSince: at } : item)),
      supportAskedAt: askSupport ? at : null,
      relapses: [
        { id: at, timerId, label: timer.label, at, startedAt: timer.soberSince, reason },
        ...current.current.relapses,
      ],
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
