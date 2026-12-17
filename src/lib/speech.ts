import { getSettings } from './progress';

const synth = typeof window !== 'undefined' ? window.speechSynthesis : undefined;
let voice: SpeechSynthesisVoice | undefined;

// Friendly, clear voices first (iPad/macOS, Chrome, Windows).
const PREFERRED = ['Samantha', 'Karen', 'Moira', 'Tessa', 'Google US English', 'Microsoft Aria', 'Microsoft Jenny'];

function chooseVoice() {
  const voices = synth?.getVoices() ?? [];
  voice =
    PREFERRED.map((n) => voices.find((v) => v.name.startsWith(n))).find(Boolean) ??
    voices.find((v) => v.lang.startsWith('en') && v.localService) ??
    voices.find((v) => v.lang.startsWith('en'));
}
if (synth) {
  chooseVoice();
  synth.addEventListener?.('voiceschanged', chooseVoice);
}

export type VoiceStyle = { rate?: number; pitch?: number };

/** Slower, brighter voice for phonics so young children can hear each sound clearly. */
export const KID_VOICE: VoiceStyle = { rate: 0.35, pitch: 1.2 };

export function say(text: string, opts: VoiceStyle = {}): Promise<void> {
  return new Promise((resolve) => {
    if (!synth || getSettings().muted) return resolve();
    synth.cancel();
    const u = new SpeechSynthesisUtterance(text);
    if (voice) u.voice = voice;
    u.lang = voice?.lang ?? 'en-US';
    u.rate = (opts.rate ?? 0.85) * getSettings().speechRate;
    u.pitch = opts.pitch ?? 1.1;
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
