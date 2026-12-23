import { File, Paths } from 'expo-file-system';

import type { Journey } from '../types';

const file = () => new File(Paths.document, 'journey.json');

/** The journey never goes to the server: one JSON file in the app's documents. */
export const journeyStorage = {
  async load(): Promise<Journey | null> {
    const stored = file();
    if (!stored.exists) return null;
    try {
      return JSON.parse(await stored.text()) as Journey;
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
