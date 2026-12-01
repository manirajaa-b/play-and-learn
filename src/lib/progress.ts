import { useSyncExternalStore } from 'react';

export type Settings = { stars: number; muted: boolean; speechRate: number };
const KEY = 'play-and-learn:v1';
const DEFAULTS: Settings = { stars: 0, muted: false, speechRate: 1 };

function load(): Settings {
  try {
    return { ...DEFAULTS, ...JSON.parse(localStorage.getItem(KEY) ?? '{}') };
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
export const resetStars = () => set({ stars: 0 });

export const useSettings = () =>
  useSyncExternalStore(
    (l) => (listeners.add(l), () => listeners.delete(l)),
    () => state,
  );
