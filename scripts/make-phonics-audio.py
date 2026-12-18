#!/usr/bin/env python3
"""Make the letter-sound clips (Orton-Gillingham style: short, clean sounds, no extra "uh") in public/audio/phonics/ (Mac only: uses `say` and `ffmpeg`).

Typed text can't make the speech voice say some sounds on their own ("sss" comes out
as "ess ess ess"). So each clip is spoken by the Samantha voice and, where needed,
cut out of a real word (e.g. the "sss" at the end of "hiss"). Clips are then made
louder and given soft edges. Run:  python3 scripts/make-phonics-audio.py
"""
import os, re, subprocess, tempfile

VOICE, RATE = 'Samantha', '140'
SLOWER = 2  # every clip is played this many times slower than normal speech
OUT = os.path.join(os.path.dirname(__file__), '..', 'public', 'audio', 'phonics')

# letter: (text to speak, start sec, end sec or None, slow-down factor[, speaking rate])
# A start/end cuts the sound out of the word; slow-down stretches short sounds.
# With a speaking rate, the word is spoken that slowly and SLOWER is not applied.
SOUNDS = {
    'a': ('at', 0.01, 0.22, 1.3),     # short "a" as in apple
    'b': ('but', 0.0, 0.08, 1),       # the "b" at the start of "but"
    'c': ('cut', 0.01, 0.13, 1),      # the "c" at the start of "cut"
    'd': ('dog', 0.0, 0.07, 1),       # short, clean "d" (no "uh"), from the start of "dog"
    'e': ('eh', 0, None, 1),
    'f': ('fah', 0.02, 0.32, 1, 80),  # a husky "faah", spoken slowly (not stretched: stretching hiss sounds like whirring)
    'g': ('gut', 0.0, 0.08, 1),       # the "g" at the start of "gut"
    'h': ('hat', 0.0, 0.08, 1),       # a breathy "h", from the start of "hat"
    'i': ('if', 0.02, 0.18, 1.3),     # short "i" as in insect
    'j': ('jam', 0.0, 0.09, 1),       # short "j", from the start of "jam"
    'k': ('cut', 0.01, 0.13, 1),      # same sound as c
    'l': ('lip', 0.0, 0.08, 2.5),     # the "lll" at the start of "lip"
    'm': ('Mmmm', 0, None, 3),      # a pure hum
    'n': ('Unnn', 0.08, 0.29, 1.8),   # the "nnn" in "unn"
    'o': ('ah', 0, None, 1),          # short "o" as in octopus
    'p': ('pig', 0.0, 0.09, 1),       # a quiet puff "p", from the start of "pig"
    'q': ('quack', 0.02, 0.18, 1, 80),  # "kw" from the start of "quack", spoken slowly
    'r': ('Errr', 0, None, 1),
    's': ('hiss', 0.24, 0.40, 2.5),   # the "sss" at the end of "hiss"
    't': ('tub', 0.0, 0.11, 1),       # the "t" at the start of "tub"
    'u': ('uh', 0, None, 1),
    'v': ('van', 0.0, 0.07, 3),       # the "vvv" at the start of "van"
    'w': ('wet', 0.0, 0.08, 1),       # clipped "w", from the start of "wet"
    'x': ('box', 0.35, 0.55, 1),      # the "ks" at the end of "box"
    'y': ('yes', 0.0, 0.10, 1),       # clipped "y", from the start of "yes"
    'z': ('buzz', 0.37, 0.55, 1.4, 40),  # "zz" from the end of "buzz", spoken very slowly
}

# Extra sound shaping: soften the hiss of "f" so it sounds husky.
EXTRA = {'f': ['lowpass=f=4500']}

def atempo(slow):
    # ffmpeg's atempo works between 0.5 and 2, so chain it for bigger stretches.
    parts, t = [], 1 / slow
    while t < 0.5:
        parts.append('atempo=0.5'); t /= 0.5
    if abs(t - 1) > 1e-3: parts.append(f'atempo={t:.4f}')
    return parts

def run(*a):
    return subprocess.run(a, check=True, capture_output=True, text=True)

# Sound Hunt plays a second, slightly longer set from public/audio/phonics/long/.
VARIANTS = [('', 1), ('long', 1.4)]

for folder, longer in VARIANTS:
  out_dir = os.path.join(OUT, folder)
  os.makedirs(out_dir, exist_ok=True)
  with tempfile.TemporaryDirectory() as tmp:
    for letter, (text, start, end, slow, *rate) in SOUNDS.items():
        if not rate: slow *= SLOWER
        slow *= longer
        src = os.path.join(tmp, f'{letter}.aiff')
        run('say', '-v', VOICE, '-r', str(rate[0]) if rate else RATE, '-o', src, text)
        cut = [f'atrim=start={start}' + (f':end={end}' if end else ''), 'asetpts=PTS-STARTPTS']
        if not end:  # whole word: trim silence at both ends
            cut = ['silenceremove=start_periods=1:start_threshold=-50dB',
                   'areverse', 'silenceremove=start_periods=1:start_threshold=-50dB', 'areverse']
        # Padding stops the stretch from swallowing the end of very short clips; trimmed off after.
        chain = cut + ['apad=pad_dur=0.3'] + atempo(slow) + \
            ['areverse', 'silenceremove=start_periods=1:start_threshold=-60dB', 'areverse']
        chain += EXTRA.get(letter, [])
        mid = os.path.join(tmp, f'{letter}.wav')
        run('ffmpeg', '-y', '-v', 'error', '-i', src, '-af', ','.join(chain), '-ac', '1', '-ar', '44100', mid)
        # Make every clip equally loud (peak just under full volume), with soft edges.
        peak = float(re.search(r'max_volume: (-?[\d.]+) dB',
                     subprocess.run(['ffmpeg', '-i', mid, '-af', 'volumedetect', '-f', 'null', '-'],
                                    capture_output=True, text=True).stderr).group(1))
        dur = float(run('ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', mid).stdout)
        fade = min(0.03, dur / 4)
        post = f'volume={-1 - peak}dB,afade=t=in:d={fade},afade=t=out:st={max(0, dur - fade)}:d={fade},' \
               'adelay=60,apad=pad_dur=0.1'  # tiny lead-in so iPad doesn't clip the start
        run('ffmpeg', '-y', '-v', 'error', '-i', mid, '-af', post, '-codec:a', 'libmp3lame', '-b:a', '96k',
            os.path.join(out_dir, f'{letter}.mp3'))
        print(f'{folder or "normal"} {letter}: {dur:.2f}s', end='  ')
  print()
