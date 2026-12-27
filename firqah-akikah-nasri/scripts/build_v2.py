"""Akikah testimonial (Encik Nasri): camera picture + clearer phone voice-over, pauses cut, captions.

Times below are voice-over (VO) times. Camera time = VO time + OFF.
"""
import json, subprocess, sys

S = "/tmp/claude-0/s/266209597469/scratchpad/v2"
P = "/home/user/mahmud-maker/firqah-akikah-nasri"
OFF = 1.275          # measured by speech-band cross-correlation, constant over the clip
CAM_END = 24.30      # camera clip ends at 24.34 s

# (vo_start, vo_end)
SEGS = [(1.25, 10.85), (11.20, 17.20), (17.60, 20.95), (22.55, 23.70)]

LINES = [
    [("Assalamualaikum,", 1.35)],
    [("saya", 2.21), ("Nazri,", 2.64)],
    [("saya", 3.27), ("nak", 3.41), ("mengucapkan", 3.51), ("terima", 3.92), ("kasih", 4.49)],
    [("kepada", 5.00), ("Firqah", 5.47), ("Ahmadi", 5.84)],
    [("untuk", 6.44), ("majlis", 7.01), ("akikah", 7.47)],
    [("pada", 8.16), ("hari", 8.63), ("ini", 9.10)],
    [("untuk", 9.52), ("anak", 9.91), ("saya", 10.22), ("Heladri.", 10.53)],
    [("Persembahan", 11.22), ("yang", 12.24), ("dibuat", 12.71)],
    [("oleh", 13.40), ("team", 13.86), ("Firqah", 14.22), ("Ahmadi,", 14.79)],
    [("sangat", 16.05), ("best", 16.50), ("lah!", 16.95)],
    [("dan", 17.62), ("kami", 17.75), ("berbesar", 18.03), ("hati", 18.72)],
    [("dengan", 19.06), ("kehadiran", 19.58), ("anda", 20.26), ("semua.", 20.61)],
    [("Terima", 22.62), ("kasih!", 23.00)],
]
LINE_END = {6: 10.85, 9: 17.20, 11: 20.95, 12: 23.70}


def vo_to_edit(t):
    acc = 0.0
    for s, e in SEGS:
        if s - 0.05 <= t <= e + 0.05:
            return round(acc + min(max(t - s, 0), e - s), 3)
        acc += e - s
    raise ValueError(t)


def build_media():
    fc, labels = [], []
    for i, (s, e) in enumerate(SEGS):
        d = e - s
        cs, ce = s + OFF, e + OFF
        if ce > CAM_END:   # last line runs past the camera clip: hold the last frame
            fc.append(f"[0:v]trim={cs:.3f}:{CAM_END},setpts=PTS-STARTPTS,tpad=stop_mode=clone:stop_duration={ce-CAM_END+0.1:.3f},trim=0:{d:.3f}[v{i}]")
        else:
            fc.append(f"[0:v]trim={cs:.3f}:{ce:.3f},setpts=PTS-STARTPTS[v{i}]")
        out = 0.3 if i == len(SEGS) - 1 else 0.02
        fc.append(f"[1:a]atrim={s:.3f}:{e:.3f},asetpts=PTS-STARTPTS,apad=whole_dur={d:.3f},"
                  f"afade=t=in:d=0.015,afade=t=out:st={d-out-0.01:.3f}:d={out}[a{i}]")
        labels.append(f"[v{i}][a{i}]")
    fc.append("".join(labels) + f"concat=n={len(SEGS)}:v=1:a=1[v][a]")
    fc.append("[v]crop=600:1067:100:213,scale=1080:1920:flags=lanczos,unsharp=5:5:0.6,setsar=1,fps=30[vo]")
    fc.append("[a]highpass=f=90,afftdn=nf=-28,acompressor=threshold=-20dB:ratio=2.5:attack=10:release=150,"
              "loudnorm=I=-16:TP=-1.5:LRA=9,aresample=48000[ao]")
    subprocess.run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y",
                    "-i", f"{S}/raw.mp4", "-i", f"{S}/vo.m4a",
                    "-filter_complex", ";".join(fc), "-map", "[vo]", "-map", "[ao]",
                    "-c:v", "libx264", "-crf", "16", "-preset", "medium", "-pix_fmt", "yuv420p",
                    "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart",
                    f"{P}/assets/video/testimoni-edit.mp4"], check=True)


def build_captions():
    out = []
    for li, ln in enumerate(LINES):
        words = []
        for wi, (t, s) in enumerate(ln):
            words.append({"t": t, "s": vo_to_edit(s)})
        end = LINE_END.get(li, LINES[li + 1][0][1] if li + 1 < len(LINES) else 23.7)
        out.append({"words": words, "end": vo_to_edit(min(end, ln[-1][1] + 1.0) if li not in LINE_END else end)})
    json.dump(out, open(f"{S}/captions_v2.json", "w"), ensure_ascii=False, indent=0)
    total = sum(e - s for s, e in SEGS)
    print("total", round(total, 3))
    for l in out:
        print(f'{l["words"][0]["s"]:6.2f}-{l["end"]:6.2f}', " ".join(w["t"] for w in l["words"]))


if __name__ == "__main__":
    if "media" in sys.argv:
        build_media()
    build_captions()
