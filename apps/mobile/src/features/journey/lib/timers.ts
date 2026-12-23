import type { Journey, Quitting, Timer } from '../types';
import { products } from './substances';

/** One timer per product. Those already running keep their date, the new ones start at `start`. */
export function timersFor(quitting: Quitting, start: Date, current: Timer[] = []): Timer[] {
  return products(quitting).map(({ id, label }) => {
    const kept =
      current.find((timer) => timer.id === id) ??
      // Naming a drug later, or taking its name back, does not restart its timer.
      (id.startsWith('drug:') ? current.find((timer) => timer.id === 'drug') : undefined) ??
      (id === 'drug' ? current.find((timer) => timer.id.startsWith('drug:')) : undefined);
    return { id, label, soberSince: kept?.soberSince ?? start.toISOString() };
  });
}

export const hasStarted = (timer: Timer, now = Date.now()) => Date.parse(timer.soberSince) <= now;

/** How long the running attempt has lasted. */
export const elapsed = (timer: Timer, now = Date.now()) => Math.max(0, now - Date.parse(timer.soberSince));

/**
 * The one date friends see: since when nothing at all was taken, so the shortest running timer.
 * It never says how many timers there are, nor for what.
 */
export function sharedSoberSince(timers: Timer[], now = Date.now()): string {
  const byDate = [...timers].sort((a, b) => Date.parse(a.soberSince) - Date.parse(b.soberSince));
  const running = byDate.filter((timer) => hasStarted(timer, now));
  return (running.at(-1) ?? byDate[0]).soberSince;
}

/** The longest attempt of a timer and all of them added up, the running one included. */
export function totals({ relapses }: Journey, timer: Timer, now = Date.now()) {
  const attempts = relapses
    .filter(({ timerId }) => timerId === null || timerId === timer.id)
    .map((relapse) => Date.parse(relapse.at) - Date.parse(relapse.startedAt));
  attempts.push(elapsed(timer, now));
  return {
    longest: Math.max(...attempts),
    total: attempts.reduce((sum, attempt) => sum + attempt, 0),
  };
}
