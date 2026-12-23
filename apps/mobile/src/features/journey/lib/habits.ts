import type { Drug, Frequency, Nicotine, Quitting, Substance, SubstanceDetails } from '../types';

/** Nicotine strengths sold legally in the EU stop at 20 mg/ml. */
export const NICOTINE: { value: Nicotine; label: string }[] = [
  { value: '0', label: 'Sans nicotine' },
  { value: '3', label: '3 mg/ml' },
  { value: '6', label: '6 mg/ml' },
  { value: '12', label: '12 mg/ml' },
  { value: '20', label: '20 mg/ml (2 %)' },
  { value: 'more', label: 'Plus de 20 mg/ml' },
  { value: 'unknown', label: 'Je ne sais pas' },
];

export const DRUGS: { value: Drug; label: string }[] = [
  { value: 'cannabis', label: 'Cannabis' },
  { value: 'cocaine', label: 'Cocaïne' },
  { value: 'mdma', label: 'MDMA, ecstasy' },
  { value: 'nitrous', label: 'Protoxyde d’azote' },
  { value: 'ketamine', label: 'Kétamine' },
  { value: 'amphetamine', label: 'Amphétamines, 3-MMC' },
  { value: 'opioid', label: 'Héroïne, opioïdes' },
  { value: 'medicine', label: 'Médicaments' },
];

export const FREQUENCIES: { value: Frequency; label: string }[] = [
  { value: 'daily', label: 'Tous les jours' },
  { value: 'several-weekly', label: 'Plusieurs fois par semaine' },
  { value: 'weekly', label: 'Une fois par semaine' },
  { value: 'monthly', label: 'Quelques fois par mois' },
  { value: 'rarely', label: 'De temps en temps' },
];

export const NOTHING_CHOSEN: Quitting = { substances: [], drugs: [], otherDrug: '', other: '', details: {} };

const NO_DETAILS: SubstanceDetails = { nicotine: null, frequency: null };

export const asksNicotine = (substance: Substance) => substance === 'puff' || substance === 'vape';

export const detailsOf = (quitting: Quitting, substance: Substance) => quitting.details[substance] ?? NO_DETAILS;

/** Whether anything was answered on this product's page. */
export function hasDetails(quitting: Quitting, substance: Substance) {
  const { nicotine, frequency } = detailsOf(quitting, substance);
  if (nicotine || frequency) return true;
  if (substance === 'drug') return quitting.drugs.length > 0 || !!quitting.otherDrug.trim();
  return substance === 'other' && !!quitting.other.trim();
}

/** Drops the answers about products no longer chosen. */
export function relevant(quitting: Quitting): Quitting {
  const has = (substance: Substance) => quitting.substances.includes(substance);
  return {
    substances: quitting.substances,
    drugs: has('drug') ? quitting.drugs : [],
    otherDrug: has('drug') ? quitting.otherDrug.trim() : '',
    other: has('other') ? quitting.other.trim() : '',
    details: Object.fromEntries(quitting.substances.map((substance) => [substance, detailsOf(quitting, substance)])),
  };
}
