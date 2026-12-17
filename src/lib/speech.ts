import { getSettings } from './progress';

const synth = typeof window !== 'undefined' ? window.speechSynthesis : undefined;
let voice: SpeechSynthesisVoice | undefined;

// Warm, gentle, natural-sounding voices first (iPad/Mac, then Chrome and Edge).
// On iPad, the free "Premium"/"Enhanced" voices (Settings → Accessibility → Spoken
// Content → Voices → English) sound far more natural, and are picked automatically.
const PREFERRED = [
  'Ava', 'Zoe', 'Samantha', 'Nicky', 'Allison', 'Susan', 'Serena', 'Kate', 'Karen', 'Moira', 'Tessa',
  'Google UK English Female', 'Google US English',
  'Microsoft Ava', 'Microsoft Ana', 'Microsoft Jenny', 'Microsoft Aria', 'Microsoft Sonia', 'Microsoft Libby',
];

/** Higher is better: natural/premium quality first, then the friendliest names, then English. */
export function voiceScore(v: Pick<SpeechSynthesisVoice, 'name' | 'lang'>): number {
  if (!v.lang.toLowerCase().startsWith('en')) return -1;
  const name = v.name.toLowerCase();
  let score = 0;
  if (name.includes('premium')) score += 300;
  else if (name.includes('enhanced') || name.includes('natural') || name.includes('neural')) score += 200;
  const i = PREFERRED.findIndex((p) => name.startsWith(p.toLowerCase()));
  if (i >= 0) score += 100 - i;
  if (/en[-_](us|gb|au|ie|nz)/i.test(v.lang)) score += 5;
  return score;
}

function chooseVoice() {
  const voices = (synth?.getVoices() ?? []).filter((v) => voiceScore(v) >= 0);
  voice = voices.sort((a, b) => voiceScore(b) - voiceScore(a))[0];
}
if (synth) {
  chooseVoice();
  synth.addEventListener?.('voiceschanged', chooseVoice);
}

export type VoiceStyle = { rate?: number; pitch?: number };

/** Slower, brighter voice for phonics so young children can hear each sound clearly. */
export const KID_VOICE: VoiceStyle = { rate: 0.35, pitch: 1.1 };

/** Lively, friendly voice for counting: a little quicker and brighter. */
export const LIVELY_VOICE: VoiceStyle = { rate: 0.92, pitch: 1.15 };

export function say(text: string, opts: VoiceStyle = {}): Promise<void> {
  return new Promise((resolve) => {
    if (!synth || getSettings().muted) return resolve();
    synth.cancel();
    const u = new SpeechSynthesisUtterance(text);
    if (voice) u.voice = voice;
    u.lang = voice?.lang ?? 'en-US';
    u.rate = (opts.rate ?? 0.85) * getSettings().speechRate;
    u.pitch = opts.pitch ?? 1.08;
    u.onend = () => resolve();
    u.onerror = () => resolve();
    synth.speak(u);
  });
}

export const stopSpeech = () => synth?.cancel();

const PRAISE = ['Great job!', 'Well done!', 'Super!', 'You did it!', 'Awesome!', 'Fantastic!', 'Brilliant!', 'Yay!'];
const RETRY = ['Oops, try again!', 'Almost! Try again.', 'Not quite. Have another go!'];
export const praise = () => PRAISE[Math.floor(Math.random() * PRAISE.length)];
export const retry = () => RETRY[Math.floor(Math.random() * RETRY.length)];
