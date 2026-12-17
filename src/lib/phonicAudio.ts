import { getSettings } from './progress';
import { KID_VOICE, say, stopSpeech } from './speech';

/**
 * Plays the recorded letter-sound clips (public/audio/phonics/<letter>.mp3).
 * Uses Web Audio so that, once the child has touched the screen, clips can play
 * at any time on iPad (e.g. when the next question appears).
 */
type Ctx = AudioContext;
let ctx: Ctx | undefined;
let current: AudioBufferSourceNode | undefined;
const cache = new Map<string, Promise<AudioBuffer>>();

function audio(): Ctx | undefined {
  if (ctx) return ctx;
  const AC = typeof window !== 'undefined' ? (window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext) : undefined;
  if (!AC) return undefined;
  ctx = new AC();
  return ctx;
}

// iPad only allows sound after a touch: wake the audio up on the first one.
if (typeof window !== 'undefined') {
  const unlock = () => void audio()?.resume();
  window.addEventListener('pointerdown', unlock, { passive: true });
  window.addEventListener('touchend', unlock, { passive: true });
}

/** 'long' is a slightly longer set, used in Sound Hunt. */
export type PhonicLength = 'normal' | 'long';
const file = (letter: string, length: PhonicLength) => (length === 'long' ? `long/${letter}` : letter);

function load(letter: string, length: PhonicLength = 'normal'): Promise<AudioBuffer> {
  const key = file(letter, length);
  let p = cache.get(key);
  if (!p) {
    const c = audio();
    p = c
      ? fetch(`${import.meta.env.BASE_URL}audio/phonics/${key}.mp3`)
          .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(r.statusText))))
          .then((b) => c.decodeAudioData(b))
      : Promise.reject(new Error('no audio'));
    p.catch(() => cache.delete(key));
    cache.set(key, p);
  }
  return p;
}

export function preloadPhonics(letters: string[], length: PhonicLength = 'normal') {
  letters.forEach((l) => void load(l, length).catch(() => {}));
}

/** Play one letter's sound. Falls back to the speech voice if the clip can't play. */
export async function playPhonic(letter: string, fallback: string, length: PhonicLength = 'normal'): Promise<void> {
  if (getSettings().muted) return;
  stopSpeech();
  try { current?.stop(); } catch { /* already stopped */ }
  try {
    const c = audio()!;
    if (c.state !== 'running') await c.resume();
    const buf = await load(letter, length);
    await new Promise<void>((resolve) => {
      const src = c.createBufferSource();
      src.buffer = buf;
      src.connect(c.destination);
      src.onended = () => resolve();
      current = src;
      src.start();
    });
  } catch {
    await say(fallback, KID_VOICE);
  }
}
