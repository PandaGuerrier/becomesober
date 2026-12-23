import type { Substance } from '../types';

export const SUBSTANCES: { value: Substance; label: string }[] = [
  { value: 'puff', label: 'La puff' },
  { value: 'cigarette', label: 'La cigarette' },
  { value: 'vape', label: 'La cigarette électronique' },
  { value: 'drug', label: 'La drogue' },
  { value: 'other', label: 'Autre chose' },
];

/** Stopping some substances suddenly can be dangerous: said once, before choosing a date. */
export const needsMedicalNote = (quitting: Substance[]) => quitting.includes('drug') || quitting.includes('other');
