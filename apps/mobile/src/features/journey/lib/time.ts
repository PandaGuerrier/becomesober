import type { Journey } from '../types';

const SECOND = 1000;
const MINUTE = 60 * SECOND;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

export function split(ms: number) {
  const safe = Math.max(0, ms);
  return {
    days: Math.floor(safe / DAY),
    hours: Math.floor((safe % DAY) / HOUR),
    minutes: Math.floor((safe % HOUR) / MINUTE),
    seconds: Math.floor((safe % MINUTE) / SECOND),
  };
}

const plural = (count: number, word: string) => `${count} ${word}${count > 1 ? 's' : ''}`;

/** « 12 jours », « 5 heures », « 3 minutes »: the biggest unit that says something. */
export function duration(ms: number): string {
  const { days, hours, minutes } = split(ms);
  if (days > 0) return plural(days, 'jour');
  if (hours > 0) return plural(hours, 'heure');
  if (minutes > 0) return plural(minutes, 'minute');
  return "moins d'une minute";
}

export function dayLabel(date: Date): string {
  const label = date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
  return label.replace(/^1 /, '1er ');
}

export function timeLabel(date: Date): string {
  return date.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
}

/** The local day, not the UTC one: a check-in at 00:30 belongs to the new day. */
export function dayKey(date = new Date()): string {
  const pad = (value: number) => String(value).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function dateFromKey(key: string): Date {
  const [year, month, day] = key.split('-').map(Number);
  return new Date(year, month - 1, day);
}

export function nextNewYear(now = new Date()): Date {
  return new Date(now.getFullYear() + 1, 0, 1);
}

export const hasStarted = (journey: Journey, now = Date.now()) => Date.parse(journey.soberSince) <= now;

/** The longest attempt and all of them added up, the running one included. */
export function totals(journey: Journey, now = Date.now()) {
  const attempts = journey.relapses.map((relapse) => Date.parse(relapse.at) - Date.parse(relapse.startedAt));
  attempts.push(Math.max(0, now - Date.parse(journey.soberSince)));
  return {
    longest: Math.max(...attempts),
    total: attempts.reduce((sum, attempt) => sum + attempt, 0),
  };
}
