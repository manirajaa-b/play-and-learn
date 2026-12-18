import { useSyncExternalStore } from 'react';
import { DEFAULT_AGE, toAge, type Age } from './generators';

/** Boy or girl, chosen in the intro (null = not chosen yet). Saved on this device only. */
export type Kid = 'girl' | 'boy' | null;
export type Settings = { stars: number; muted: boolean; speechRate: number; age: Age; kid: Kid };
const KEY = 'play-and-learn:v1';
const DEFAULTS: Settings = { stars: 0, muted: false, speechRate: 1, age: DEFAULT_AGE, kid: null };

function load(): Settings {
  try {
    const saved = { ...DEFAULTS, ...JSON.parse(localStorage.getItem(KEY) ?? '{}') };
    const kid: Kid = saved.kid === 'girl' || saved.kid === 'boy' ? saved.kid : null;
    return { ...saved, age: toAge(saved.age), kid };
  } catch {
    return { ...DEFAULTS };
  }
}

let state: Settings = typeof localStorage !== 'undefined' ? load() : { ...DEFAULTS };
const listeners = new Set<() => void>();

function set(patch: Partial<Settings>) {
  state = { ...state, ...patch };
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* private mode / storage full: keep in memory */
  }
  listeners.forEach((l) => l());
}

export const getSettings = () => state;
export const addStar = (n = 1) => set({ stars: state.stars + n });
export const toggleMute = () => set({ muted: !state.muted });
/** The child's age (3 to 7): every game adjusts to it. Saved on this device only. */
export const setAge = (age: Age) => set({ age });
export const getAge = () => state.age;
export const setKid = (kid: Kid) => set({ kid });
export const resetStars = () => set({ stars: 0 });

export const useSettings = () =>
  useSyncExternalStore(
    (l) => (listeners.add(l), () => listeners.delete(l)),
    () => state,
  );
