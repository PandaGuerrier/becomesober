import { File, Paths } from 'expo-file-system';

import { NOTHING_CHOSEN } from '../lib/habits';
import { timersFor } from '../lib/timers';
import type { CheckIn, Journey, Relapse, Substance } from '../types';

/** Build 1: a single counter for everything, and a goal next to the reason. */
type JourneyV1 = {
  version: 1;
  quitting: Substance[];
  goal: string;
  why: string;
  motivations: string[];
  soberSince: string;
  relapses: Omit<Relapse, 'timerId' | 'label'>[];
  checkIns: Record<string, CheckIn>;
  dailyReminder: boolean;
  supportAskedAt: string | null;
};

function upgrade(stored: Journey | JourneyV1): Journey {
  if (stored.version === 2) return stored;
  const { goal, soberSince, quitting: substances, why, motivations, checkIns, dailyReminder, supportAskedAt } = stored;
  const quitting = { ...NOTHING_CHOSEN, substances };
  return {
    version: 2,
    quitting,
    timers: timersFor(quitting, new Date(soberSince)),
    // Nothing they wrote is lost: the goal joins the reason.
    why: [goal, why].filter(Boolean).join('\n'),
    motivations,
    relapses: stored.relapses.map((relapse) => ({ ...relapse, timerId: null, label: null })),
    checkIns,
    dailyReminder,
    supportAskedAt,
  };
}

const file = () => new File(Paths.document, 'journey.json');

/** The journey never goes to the server: one JSON file in the app's documents. */
export const journeyStorage = {
  async load(): Promise<Journey | null> {
    const stored = file();
    if (!stored.exists) return null;
    try {
      return upgrade(JSON.parse(await stored.text()));
    } catch (error) {
      console.warn('Journey unreadable', error);
      return null;
    }
  },

  save(journey: Journey) {
    file().writeSync(JSON.stringify(journey));
  },

  clear() {
    const stored = file();
    if (stored.exists) stored.delete();
  },
};
