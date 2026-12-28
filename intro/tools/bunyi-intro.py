# Bunyi intro sintetik: riser lembut, dua whoosh (bangunan muncul), hentakan + gemerincing emas (logo).
import sys, numpy as np, wave
from scipy.signal import butter, sosfilt, fftconvolve
SR, D = 48000, 6.5
t = np.arange(int(SR * D)) / SR
rng = np.random.default_rng(3)
def bp(x, lo, hi):
    return sosfilt(butter(2, [lo, hi], "band", fs=SR, output="sos"), x)
def env(t0, a, d):
    e = np.zeros_like(t); m = t >= t0
    tt = t[m] - t0
    e[m] = np.minimum(tt / a, 1) * np.exp(-np.maximum(tt - a, 0) / d)
    return e
L = np.zeros_like(t); R = np.zeros_like(t)
# riser 0.2–3.1s: hingar ditapis, kuat perlahan-lahan, sedikit nada pad
n = rng.normal(0, 1, t.size)
rise = np.clip((t - 0.2) / 2.9, 0, 1) ** 2 * (t < 3.1)
riser = bp(n, 300, 4000) * rise * 0.18
pad = sum(np.sin(2 * np.pi * f * t) for f in (110, 164.8, 220)) * 0.05 * np.clip(t / 1.5, 0, 1) * np.exp(-np.maximum(t - 3.1, 0) / 1.2)
# whoosh
w1 = bp(rng.normal(0, 1, t.size), 500, 3000) * env(0.45, 0.35, 0.35) * 0.35
w2 = bp(rng.normal(0, 1, t.size), 400, 2500) * env(1.55, 0.35, 0.35) * 0.35
# hentakan logo 3.1s
boom = np.sin(2 * np.pi * 52 * t + 4 * np.exp(-np.maximum(t - 3.1, 0) * 8)) * env(3.1, 0.005, 0.55) * 0.9
hit = bp(rng.normal(0, 1, t.size), 80, 1500) * env(3.1, 0.003, 0.12) * 0.5
chime = sum(np.sin(2 * np.pi * f * t) * g for f, g in ((1046.5, 1), (1568, 0.6), (2093, 0.45), (3136, 0.25))) * env(3.12, 0.004, 1.1) * 0.12
spark = bp(rng.normal(0, 1, t.size), 5000, 12000) * env(3.12, 0.01, 0.8) * 0.06
dry_m = riser + pad + boom + hit
L = dry_m + w1 * 1.2 + w2 * 0.6 + chime + spark
R = dry_m + w1 * 0.6 + w2 * 1.2 + chime * 0.9 + spark
# gema dewan
ir_t = np.arange(int(SR * 2.8)) / SR
irL = rng.normal(0, 1, ir_t.size) * np.exp(-ir_t * 6.9 / 2.4); irR = rng.normal(0, 1, ir_t.size) * np.exp(-ir_t * 6.9 / 2.4)
irL[:int(.03 * SR)] = 0; irR[:int(.037 * SR)] = 0
wetL = fftconvolve(L, irL)[:t.size]; wetR = fftconvolve(R, irR)[:t.size]
wetL *= np.abs(L).max() / np.abs(wetL).max() * 0.55; wetR *= np.abs(R).max() / np.abs(wetR).max() * 0.55
L, R = L + wetL, R + wetR
fade = np.clip((D - t) / 0.8, 0, 1)
st = np.stack([L * fade, R * fade], 1)
st = st / np.abs(st).max() * 0.89
with wave.open(sys.argv[1], "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((st * 32767).astype("<i2").tobytes())
