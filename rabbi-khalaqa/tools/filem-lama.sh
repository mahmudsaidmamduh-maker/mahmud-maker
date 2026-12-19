#!/usr/bin/env bash
# Rupa filem lama: kelabu pudar + glow lembut + grain + vignette + kerlipan.
# Guna: tools/filem-lama.sh <input.mp4> <output.mp4> [mask-kabur.png] [saat_mula] [durasi]
set -euo pipefail
IN="$1"; OUT="$2"; MASK="${3:-assets/mask-kabur.png}"; SS="${4:-0}"; T="${5:-}"
TARG=(); [ -n "$T" ] && TARG=(-t "$T")
# NO_GRADE=1 : kekalkan warna asal video (contoh video yang sudah hitam-putih)
if [ "${NO_GRADE:-0}" = "1" ]; then
  GRADE="curves=all='0/0.03 0.4/0.47 1/1',"
  VIG=""
else
  VIG="vignette=angle=PI/4.2,"

  GRADE="curves=r='0/0.08 0.5/0.51 1/0.9':g='0/0.08 0.5/0.5 1/0.9':b='0/0.09 0.5/0.5 1/0.89',colorchannelmixer=rr=0.4532:rg=0.4579:rb=0.0889:gr=0.2332:gg=0.6779:gb=0.0889:br=0.2332:bg=0.4579:bb=0.3089,"
fi
ffmpeg -v error -y -ss "$SS" "${TARG[@]}" -i "$IN" -loop 1 -i "$MASK" -filter_complex "\
[0:v]scale=1080:1920:flags=lanczos,setsar=1,fps=30,split[a][b];\
[b]gblur=sigma=24,eq=brightness=-0.04[bl];[1:v]format=gray[m];\
[bl][m]alphamerge[blm];[a][blm]overlay=shortest=1:format=auto,format=gbrp,\
${GRADE}split[base][hl];\
[hl]curves=all='0/0 0.55/0 1/1',gblur=sigma=14[glow];\
[base][glow]blend=all_mode=screen:all_opacity=0.45,\
gblur=sigma=0.6,unsharp=5:5:0.35,\
format=yuv420p,eq=contrast=0.95,${VIG}\
eq=brightness='0.012*sin(2*PI*t*7.3)+0.008*sin(2*PI*t*2.1)':eval=frame,\
noise=alls=14:allf=t+u,\
format=yuv420p[v]" -map "[v]" -an -c:v libx264 -crf 18 -preset medium -movflags +faststart "$OUT"
