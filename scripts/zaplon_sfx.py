"""Oryginalna ścieżka do rolki Zapłon: 128 BPM, cięcia na bit, zapłon silnika, drop, cisza przed pytaniem.
Wszystko syntetyczne (bez sampli, bez praw autorskich). Uruchom: python3 scripts/zaplon_sfx.py
Zapisuje public/zaplon/muzyka.wav. CUTS musi zgadzać się z CUTS w src/Zaplon.tsx."""
import wave
import numpy as np

SR = 44100
FPS = 30
CUTS = [0, 28, 56, 98, 127, 155, 183, 211, 253, 309, 380, 450]
TOTAL = CUTS[-1] / FPS
BEAT = 60 / 128
n = int(TOTAL * SR)
out = np.zeros(n)
rng = np.random.default_rng(11)
T = lambda f: CUTS[f] / FPS  # czas początku ujęcia (indeks od 0)


def add(sig, t, gain=1.0):
    i = int(t * SR)
    if i < 0:
        sig, i = sig[-i:], 0
    j = min(n, i + len(sig))
    if i < n:
        out[i:j] += sig[: j - i] * gain


def env_t(d):
    return np.arange(int(d * SR)) / SR


def kick():
    t = env_t(0.4)
    f = 140 * np.exp(-t * 22) + 45
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 8)


def hat(d=0.05):
    t = env_t(d)
    x = np.diff(np.concatenate([[0], rng.standard_normal(len(t))]))
    return x * np.exp(-t * 70) * 0.22


def clap():
    t = env_t(0.18)
    x = rng.standard_normal(len(t))
    e = np.exp(-t * 30) + 0.6 * np.exp(-np.maximum(t - 0.012, 0) * 40) * (t > 0.012)
    return x * e * 0.35


def bass(f, d):
    t = env_t(d)
    saw = 2 * ((t * f) % 1) - 1
    return np.tanh(saw * 2) * np.exp(-t * 5) * 0.35


def impact():
    t = env_t(1.0)
    return np.sin(2 * np.pi * (55 * np.exp(-t * 3) + 32) * t) * np.exp(-t * 4) + rng.standard_normal(len(t)) * np.exp(-t * 16) * 0.5


def whoosh(d=0.45):
    t = env_t(d)
    x = rng.standard_normal(len(t))
    k = np.ones(25) / 25
    x = np.convolve(x, k, 'same')
    return x * np.sin(np.pi * t / d) ** 2 * 2.2


def riser(d):
    t = env_t(d)
    sweep = np.sin(2 * np.pi * np.cumsum(200 + 3000 * (t / d) ** 2) / SR)
    return (rng.standard_normal(len(t)) * 0.3 + sweep * 0.3) * (t / d) ** 2.5


def roar(d=1.2):
    t = env_t(d)
    f = 38 + 70 * (1 - np.exp(-t * 3))
    eng = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * 0.5
    rumble = np.convolve(rng.standard_normal(len(t)), np.ones(60) / 60, 'same') * 3
    return np.tanh((eng + rumble) * 1.5) * np.minimum(t * 8, 1) * np.exp(-t * 1.6) * 0.8


def tone(f, d, decay=6, g=0.3):
    t = env_t(d)
    return (np.sin(2 * np.pi * f * t) + 0.3 * np.sin(4 * np.pi * f * t)) * np.exp(-t * decay) * g


def click():
    t = env_t(0.03)
    return rng.standard_normal(len(t)) * np.exp(-t * 300) * 0.8 + tone(2400, 0.03, 120, 0.4)


def chord(d=2.3):
    t = env_t(d)
    s = sum(np.sin(2 * np.pi * f * t) for f in (110, 164.8, 220, 277.2, 329.6))
    return s * np.minimum(t * 6, 1) * np.exp(-t * 0.9) * 0.12


# 1: hook — klik + uderzenie
add(click(), 0.55, 1.0); add(impact(), 0.6, 0.7)
# 2: cisza, pojedynczy beep
add(tone(880, 0.35, 4, 0.18), T(1) + 0.15)
# 3: zapłon
add(roar(1.4), T(2), 0.9); add(impact(), T(2), 0.8)
# bit 128 BPM od zapłonu do pytania (z przerwą-filtrem w ujęciu 8)
notes = [55, 55, 65.4, 49]
b, i = T(2), 0
while b < T(9) - 0.05:
    soft = T(7) <= b < T(8)
    g = 0.35 if soft else 1.0
    add(kick(), b, 0.95 * g)
    add(hat(), b + BEAT / 2, 0.9 * g)
    if not soft:
        add(bass(notes[(i // 4) % 4], BEAT * 0.9), b, 1.0)
        if i % 2 == 1:
            add(clap(), b, 0.8)
    b += BEAT; i += 1
# dowody: whooshe, ding, 3 kliki
add(whoosh(), T(3) - 0.2, 0.7); add(whoosh(0.3), T(3) + 0.35, 0.5)
add(whoosh(0.4), T(4) - 0.05, 0.8); add(tone(1760, 0.5, 7, 0.22), T(4) + 0.25)
for k in range(3):
    add(click(), T(5) + 0.1 + k * BEAT / 1.5, 0.8); add(tone(1320 + k * 220, 0.25, 12, 0.15), T(5) + 0.1 + k * BEAT / 1.5)
# 7: drop
add(riser(0.9), T(6) - 0.9, 0.7); add(impact(), T(6), 1.0); add(roar(1.0), T(6), 0.8)
# 8: tap
add(tone(660, 0.6, 5, 0.25), T(7) + 0.45); add(click(), T(7) + 0.45, 0.6)
# 9: pęd
add(impact(), T(8), 0.8); add(riser(T(9) - T(8)), T(8), 0.55)
# 10: cisza po uderzeniu
add(impact(), T(9), 0.6)
# 11: akord + klik startu na końcu (pętla)
add(chord(), T(10), 1.0); add(click(), TOTAL - 0.12, 0.9)

out = np.tanh(out * 1.1)
out /= np.max(np.abs(out)) * 1.1
pcm = (out * 32767).astype(np.int16)
with wave.open('public/zaplon/muzyka.wav', 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes(np.repeat(pcm[:, None], 2, axis=1).tobytes())
print('ok', TOTAL, 's')
