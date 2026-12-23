import * as SecureStore from 'expo-secure-store';

const KEY = 'help.token';

/** Whoever holds this token reads the conversation: it stays in the phone's keychain. */
export const helpStorage = {
  load: () => SecureStore.getItemAsync(KEY),
  save: (token: string) => SecureStore.setItemAsync(KEY, token),
  clear: () => SecureStore.deleteItemAsync(KEY),
};
