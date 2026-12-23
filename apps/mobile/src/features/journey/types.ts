export type Substance = 'puff' | 'cigarette' | 'vape' | 'drug' | 'other';

export type Mood = 'good' | 'ok' | 'hard';

export type Relapse = {
  id: string;
  /** When it was written down. */
  at: string;
  /** Start of the attempt it ended: with `at`, how long it lasted. */
  startedAt: string;
  reason: string | null;
};

export type CheckIn = { mood: Mood; note: string | null };

/** Everything the person wrote. Lives on the phone only, see journey-storage. */
export type Journey = {
  version: 1;
  quitting: Substance[];
  goal: string;
  why: string;
  motivations: string[];
  /** Start of the current attempt. In the future until the chosen day comes. */
  soberSince: string;
  relapses: Relapse[];
  /** By local day, YYYY-MM-DD. */
  checkIns: Record<string, CheckIn>;
  dailyReminder: boolean;
  /** A relapse whose friends must be told, until the server knows. */
  supportAskedAt: string | null;
};

export type JourneyDraft = Pick<Journey, 'quitting' | 'goal' | 'why' | 'motivations' | 'soberSince' | 'dailyReminder'>;
