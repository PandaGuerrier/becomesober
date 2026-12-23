import type { Drug, Quitting, Substance } from '../types';

export const SUBSTANCES: { value: Substance; label: string }[] = [
  { value: 'puff', label: 'La puff' },
  { value: 'cigarette', label: 'La cigarette' },
  { value: 'vape', label: 'La cigarette électronique' },
  { value: 'drug', label: 'La drogue' },
  { value: 'other', label: 'Autre chose' },
];

/** Title of each product's own page. */
export const DETAILS_TITLE: Record<Substance, string> = {
  puff: 'Ta puff',
  cigarette: 'Tes cigarettes',
  vape: 'Ta cigarette électronique',
  drug: 'Quelles drogues ?',
  other: "C'est quoi ?",
};

const TIMER_LABEL: Record<Substance | Drug, string> = {
  puff: 'Puff',
  cigarette: 'Cigarette',
  vape: 'Cigarette électronique',
  drug: 'Drogue',
  other: 'Autre',
  cannabis: 'Cannabis',
  cocaine: 'Cocaïne',
  mdma: 'MDMA',
  nitrous: 'Protoxyde',
  ketamine: 'Kétamine',
  amphetamine: 'Amphétamines',
  opioid: 'Opioïdes',
  medicine: 'Médicaments',
};

/** One entry per product: each drug counts on its own. */
export function products(quitting: Quitting): { id: string; label: string }[] {
  return quitting.substances.flatMap((substance) => {
    if (substance === 'other') return [{ id: 'other', label: quitting.other.trim() || TIMER_LABEL.other }];
    if (substance !== 'drug') return [{ id: substance, label: TIMER_LABEL[substance] }];
    const drugs = quitting.drugs.map((drug) => ({ id: `drug:${drug}`, label: TIMER_LABEL[drug] }));
    const own = quitting.otherDrug.trim();
    if (own) drugs.push({ id: 'drug:other', label: own });
    return drugs.length ? drugs : [{ id: 'drug', label: TIMER_LABEL.drug }];
  });
}

/** « Sans puff », « Sans MDMA »; nothing to name when the person did not say. */
export function withoutLabel({ id, label }: { id: string; label: string }) {
  if (id === 'other' && label === TIMER_LABEL.other) return 'Sobre';
  const acronym = label.length > 1 && label === label.toUpperCase();
  return `Sans ${acronym ? label : label.charAt(0).toLowerCase() + label.slice(1)}`;
}
