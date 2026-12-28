# Pisahkan garisan emas bangunan (Madrasah Hasaniah & rumah N9) daripada latar hijau,
# dan panjangkan latar 1080x1440 -> 1080x1920 (atas 0-400 & bawah 1210-1440 diregang).
# Keluar (dalam <out>): latar-bersih.png, madrasah.png, rumah.png (semua 1080x1920)
import sys, numpy as np
from PIL import Image
from scipy.ndimage import median_filter, binary_dilation, gaussian_filter
src, out = sys.argv[1], sys.argv[2]
im = np.asarray(Image.open(src).convert("RGB")).astype(np.float32)
lum = im.mean(2)
diff = lum - median_filter(lum, size=15)
H, W = lum.shape
boxes = {"madrasah": (0, 600, 565, 905), "rumah": (615, 455, 1080, 915)}
hole = np.zeros_like(lum, bool)
layers = {}
for name, (x0, y0, x1, y1) in boxes.items():
    m = np.zeros_like(lum, bool)
    m[y0:y1, x0:x1] = diff[y0:y1, x0:x1] > 6
    a = np.clip((diff - 3) / 22, 0, 1) * binary_dilation(m, iterations=1)
    rgba = np.zeros((H, W, 4), np.float32)
    rgba[..., :3] = np.clip(im + 25, 0, 255)
    rgba[..., 3] = a * 255
    if name == "madrasah": rgba[650:715, :50, 3] = 0  # buang titik hiasan
    layers[name] = rgba
    hole |= binary_dilation(m, iterations=4)
    hole[y0:y1, x0:x1] |= gaussian_filter(m[y0:y1, x0:x1].astype(float), 6) > 0.08
# kawasan lain yang dibuang: logo kecil, kapsul, titik
for (x0, y0, x1, y1) in [(905, 0, 1080, 205), (125, 45, 210, 140), (0, 660, 45, 705)]:
    hole[y0:y1, x0:x1] = True
keep = (~hole).astype(np.float32)
clean = im.copy()
for s in (8, 20, 45):  # isian berperingkat (normalized convolution)
    num = np.stack([gaussian_filter(im[..., c] * keep, s) for c in range(3)], 2)
    den = gaussian_filter(keep, s)[..., None]
    fill = num / np.maximum(den, 1e-4)
    ok = (den[..., 0] > 0.2) & hole & (clean.sum(2) == im.sum(2))
    clean[ok] = fill[ok]
rest = hole & (clean.sum(2) == im.sum(2))
clean[rest] = fill[rest]
# tambah sedikit bijian supaya kawasan isian tak nampak licin
rng = np.random.default_rng(7)
clean[hole] += rng.normal(0, 1.5, (hole.sum(), 1))

def stretch(arr):
    top = np.asarray(Image.fromarray(arr[:400].astype(np.float32) if arr.ndim == 2 else arr[:400]).resize((W, 640)) if False else 0)
    out = np.zeros((1920, W, arr.shape[2]), np.float32)
    for c in range(arr.shape[2]):
        ch = Image.fromarray(arr[..., c].astype(np.float32), mode="F")
        out[:640, :, c] = np.asarray(ch.crop((0, 0, W, 400)).resize((W, 640), Image.BICUBIC))
        out[640:1450, :, c] = arr[400:1210, :, c]
        out[1450:, :, c] = np.asarray(ch.crop((0, 1210, W, 1440)).resize((W, 470), Image.BICUBIC))
    return out

Image.fromarray(np.clip(stretch(clean), 0, 255).astype(np.uint8)).save(f"{out}/latar-bersih.png")
for name, rgba in layers.items():
    Image.fromarray(np.clip(stretch(rgba), 0, 255).astype(np.uint8), "RGBA").save(f"{out}/{name}.png")
print("ok")
