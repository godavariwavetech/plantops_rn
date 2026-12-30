import AsyncStorage from '@react-native-async-storage/async-storage';
import {useSyncExternalStore} from 'react';
import {KEY, S, hydrate, seed} from './core/engine';

let version = 0;
const listeners = new Set();
const emit = () => {
  version++;
  listeners.forEach(f => f());
};
const persist = () => AsyncStorage.setItem(KEY, JSON.stringify(S)).catch(() => {});

export async function loadData() {
  let json = null;
  try {
    json = await AsyncStorage.getItem(KEY);
  } catch (e) {}
  hydrate(json);
  if (!S.lang) S.lang = 'en';
  persist();
}
/** Call after changing S: saves to the phone and redraws every screen. */
export function commit() {
  persist();
  emit();
}
/** Call after changing UI-only state (filters in U). */
export const refresh = emit;
export function resetData() {
  const {theme, lang} = S;
  seed();
  S.theme = theme;
  S.lang = lang;
  commit();
}
/** Every screen component calls this so it redraws when data changes. */
export function useDB() {
  useSyncExternalStore(
    f => {
      listeners.add(f);
      return () => listeners.delete(f);
    },
    () => version,
  );
  return S;
}
