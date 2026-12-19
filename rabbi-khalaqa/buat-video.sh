#!/usr/bin/env bash
# =====================================================================
#  buat-video.sh — sediakan video baharu untuk template lirik + logo
# =====================================================================
#  Guna:
#    ./buat-video.sh <video> [logo.png] [potong_atas_%] [bahasa] ["lirik rujukan"]
#
#  Contoh:
#    ./buat-video.sh ~/qasidah2.mp4
#    ./buat-video.sh ~/qasidah2.mp4 assets/logo.png 18 ar "سألتك بالمختار عفوا عن الجاني"
#
#  Apa yang dibuat:
#    1. Video ditukar ke 1080x1920 (9:16). potong_atas_% membuang bahagian
#       atas frame (contoh kain/siling) — 0 = tiada potongan.
#    2. Logo disalin (ruang kosong di tepi dibuang) ke assets/logo.png.
#    3. Durasi dalam index.html dikemas kini ikut panjang video.
#    4. Audio ditranskripsi -> work/transkrip.txt (masa setiap perkataan).
#
#  Selepas itu:
#    - Isi lirik.js guna masa dari work/transkrip.txt
#    - npx hyperframes snapshot --at 5,15,30   (semak gambar)
#    - npx hyperframes render -q draft -o work/preview.mp4   (preview)
#    - npx hyperframes render -o renders/akhir.mp4           (render akhir)
# =====================================================================
set -euo pipefail
cd "$(dirname "$0")"

VIDEO="${1:?Beri laluan video. Contoh: ./buat-video.sh video.mp4}"
LOGO="${2:-assets/logo.png}"
CUT_TOP="${3:-0}"
LANG_CODE="${4:-ar}"
PROMPT="${5:-}"

mkdir -p assets work renders

echo "▶ 1/4  Tukar video ke 1080x1920 (potong atas ${CUT_TOP}%)"
# ffmpeg auto-rotates phone footage; crop top, then centre-crop to 9:16 and scale.
ffmpeg -v error -y -i "$VIDEO" -vf "\
crop=iw:ih*(1-${CUT_TOP}/100):0:ih*${CUT_TOP}/100,\
crop='min(iw,ih*9/16)':'min(ih,iw*16/9)',\
scale=1080:1920:flags=lanczos,setsar=1,fps=30" \
  -c:v libx264 -crf 18 -preset medium -pix_fmt yuv420p \
  -c:a aac -b:a 192k -af "loudnorm=I=-16:TP=-1.5:LRA=11" -ar 48000 \
  -movflags +faststart assets/video.mp4

echo "▶ 2/4  Sediakan logo"
if [ "$(realpath "$LOGO")" != "$(realpath assets/logo.png 2>/dev/null || true)" ]; then
  python3 -I -c "
import sys; from PIL import Image
im = Image.open(sys.argv[1]).convert('RGBA'); bb = im.getbbox()
(im.crop(bb) if bb else im).save(sys.argv[2])" "$LOGO" assets/logo.png
fi

echo "▶ 3/4  Kemas kini durasi"
DUR=$(ffprobe -v error -show_entries format=duration -of csv=p=0 assets/video.mp4)
DUR=$(python3 -c "print(round(float('$DUR'),2))")
sed -i -E "s/(id=\"(root|video|overlay)\"[^>]*data-duration=\")[0-9.]+/\1${DUR}/" index.html
echo "     durasi = ${DUR}s"

echo "▶ 4/4  Transkripsi audio (${LANG_CODE}) -> work/transkrip.txt"
ffmpeg -v error -y -i assets/video.mp4 -ac 1 -ar 16000 work/audio16k.wav
if python3 -c "import faster_whisper" 2>/dev/null; then
  HF_HUB_DISABLE_XET=1 python3 -I tools/transkrip.py work/audio16k.wav work/transkrip.txt "$LANG_CODE" "$PROMPT" \
    2>&1 | grep -v -i warn || true
else
  echo "     (langkau: pasang dahulu -> pip install faster-whisper)"
fi

echo
echo "✔ Siap. Seterusnya: isi lirik.js, kemudian"
echo "    npx hyperframes render -q draft -o work/preview.mp4"
