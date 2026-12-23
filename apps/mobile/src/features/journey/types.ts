export type Substance = 'puff' | 'cigarette' | 'vape' | 'drug' | 'other';

export type Nicotine = '0' | '3' | '6' | '12' | '20' | 'more' | 'unknown';

export type Drug =
  | 'cannabis'
  | 'cocaine'
  | 'mdma'
  | 'nitrous'
  | 'ketamine'
  | 'amphetamine'
  | 'opioid'
  | 'medicine';

export type Frequency = 'daily' | 'several-weekly' | 'weekly' | 'monthly' | 'rarely';

/** Every answer is optional. */
export type SubstanceDetails = { nicotine: Nicotine | null; frequency: Frequency | null };

/** What the person says they are quitting. Each product then gets its own timer. */
export type Quitting = {
  substances: Substance[];
  drugs: Drug[];
  /** In their own words, when the list does not have it. */
  otherDrug: string;
  other: string;
  details: Partial<Record<Substance, SubstanceDetails>>;
};

export type Timer = {
  /** 'puff', 'drug:cannabis'…: one per product. */
  id: string;
  label: string;
  /** Start of the current attempt. In the future until the chosen moment comes. */
  soberSince: string;
};

export type Mood = 'good' | 'ok' | 'hard';

export type Relapse = {
  id: string;
  /** Null for those written before there was one timer per product: they count for all. */
  timerId: string | null;
  label: string | null;
  /** When it was written down. */
  at: string;
  /** Start of the attempt it ended: with `at`, how long it lasted. */
  startedAt: string;
  reason: string | null;
};

export type CheckIn = { mood: Mood; note: string | null };

/** Everything the person wrote. Lives on the phone only, see journey-storage. */
export type Journey = {
  version: 2;
  quitting: Quitting;
  /** Never empty. */
  timers: Timer[];
  why: string;
  motivations: string[];
  relapses: Relapse[];
  /** By local day, YYYY-MM-DD. */
  checkIns: Record<string, CheckIn>;
  dailyReminder: boolean;
  /** A relapse whose friends must be told, until the server knows. */
  supportAskedAt: string | null;
};

export type JourneyDraft = Pick<Journey, 'quitting' | 'timers' | 'why' | 'motivations' | 'dailyReminder'>;
