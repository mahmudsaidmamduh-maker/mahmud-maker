"""Generate firqah-akikah-nasri/index.html: silent intro, synced voice-over edit, word-by-word captions."""
import json, re, html

S = "/tmp/claude-0/s/266209597469/scratchpad/v2"
P = "/home/user/mahmud-maker/firqah-akikah-nasri"

grade = re.search(r'data-color-grading="([^"]*)"', open("/home/user/mahmud-maker/firqah-ahmadi/index.html").read()).group(1)
data = json.load(open(f"{S}/captions_v2.json"))
GOLD = {"Nazri,", "Firqah", "Ahmadi", "Ahmadi,", "akikah", "best", "lah!", "berbesar", "hati", "Terima", "kasih!"}

INTRO = 2.6
EDIT_LEN = 20.10
VIDEO_END = round(INTRO + EDIT_LEN, 2)
END_START = round(VIDEO_END - 0.08, 2)
TOTAL = round(END_START + 4.9, 2)

cap_html, cap_js = [], []
for li, ln in enumerate(data):
    ws = ln["words"]
    start = ws[0]["s"] + INTRO
    end = min(ln["end"] + INTRO, VIDEO_END - 0.05)
    spans = []
    for wi, w in enumerate(ws):
        cls = "w gold" if w["t"] in GOLD else "w"
        spans.append(f'<span class="{cls}" id="c{li}w{wi}">{html.escape(w["t"])}</span>')
    cap_html.append(f'          <div class="cap" id="cap{li}">{" ".join(spans)}</div>')
    cap_js.append(f'      capLine("#cap{li}", {start:.3f}, {end:.3f}, [{", ".join(f"{w['s']+INTRO:.3f}" for w in ws)}]);')
lines = data

page = f'''<!doctype html>
<html lang="ms" data-resolution="portrait">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=1080, height=1920" />
    <script src="assets/js/gsap.min.js"></script>
    <style>
      * {{ margin: 0; padding: 0; box-sizing: border-box; }}
      html, body {{ margin: 0; width: 1080px; height: 1920px; overflow: hidden; background: #0f2a1f; }}
      body {{ font-family: "Poppins", sans-serif; color: #f6ecd6; }}
      :root {{ --gold: #d9b26f; --gold-hi: #f4dca6; --gold-lo: #9a7135; }}
      .gold-text {{
        background: linear-gradient(180deg, var(--gold-hi) 0%, var(--gold) 45%, var(--gold-lo) 100%);
        -webkit-background-clip: text; background-clip: text; color: transparent;
      }}

      /* ---------- FOOTAGE ---------- */
      #cam {{ position: absolute; inset: 0; overflow: hidden; }}
      #punch {{ position: absolute; inset: 0; transform-origin: 50% 30%; }}
      #interview {{ position: absolute; inset: 0; width: 1080px; height: 1920px; object-fit: cover; }}
      #frame-grad {{
        position: absolute; inset: 0;
        background:
          linear-gradient(180deg, rgba(8,24,17,0.55) 0%, rgba(8,24,17,0) 14%),
          linear-gradient(0deg, rgba(8,24,17,0.80) 0%, rgba(8,24,17,0) 34%);
      }}
      #gold-border {{ position: absolute; top: 36px; left: 36px; width: 1008px; height: 1848px; border: 2px solid rgba(217,178,111,0.55); border-radius: 26px; }}
      #flash {{ position: absolute; inset: 0; background: #fff4da; opacity: 0; }}

      /* ---------- INTRO: who is speaking (cold open) ---------- */
      #intro {{ background: #0f2a1f; overflow: hidden; }}
      #intro-bg {{ position: absolute; inset: 0; width: 1080px; height: 1920px; object-fit: cover; }}
      #intro-glow {{ position: absolute; top: 510px; left: 140px; width: 800px; height: 700px; background: radial-gradient(ellipse at 50% 50%, rgba(244,220,166,0.38) 0%, rgba(244,220,166,0) 62%); }}
      #intro-arch {{ position: absolute; top: 535px; left: 250px; width: 580px; height: 615px; border: 3px solid var(--gold); border-radius: 290px 290px 24px 24px; box-shadow: 0 0 40px rgba(217,178,111,0.35), inset 0 0 60px rgba(0,0,0,0.2); background: linear-gradient(180deg, rgba(60,120,90,0.35), rgba(10,30,22,0.55)); }}
      #intro-photo {{ position: absolute; top: 508px; left: 270px; width: 540px; height: 640px; object-fit: contain; filter: drop-shadow(0 18px 30px rgba(0,0,0,0.45)); }}
      #intro-fade {{ position: absolute; top: 880px; left: 0; width: 1080px; height: 200px; background: linear-gradient(180deg, rgba(15,42,31,0) 0%, rgba(15,42,31,0.85) 70%, rgba(15,42,31,0.95) 100%); }}
      #intro .q {{ position: absolute; top: 292px; left: 120px; width: 840px; text-align: center; font: 700 50px/1.2 "Playfair Display"; color: #fff; text-shadow: 0 4px 20px rgba(0,0,0,0.5); }}
      #intro .q span {{ display: inline-block; }}
      #intro .q .on {{ color: var(--gold-hi); }}
      #intro .ev-k {{ position: absolute; top: 318px; left: 120px; width: 840px; text-align: center; font: 600 30px/1 "Poppins"; letter-spacing: 10px; color: #efe3c7; }}
      #intro .ev {{ position: absolute; top: 340px; left: 90px; width: 900px; text-align: center; font: 700 78px/1.1 "Playfair Display"; letter-spacing: 2px; filter: drop-shadow(0 4px 14px rgba(0,0,0,0.45)); }}
      #intro .name {{ position: absolute; top: 1162px; left: 120px; width: 840px; text-align: center; font: 700 60px/1.15 "Playfair Display"; }}
      #intro .rule {{ position: absolute; top: 1248px; left: 440px; width: 200px; height: 3px; background: var(--gold); }}
      #intro .title {{ position: absolute; top: 1266px; left: 120px; width: 840px; text-align: center; font: 500 30px/1.35 "Poppins"; color: #efe3c7; }}

      /* ---------- OVERLAYS ---------- */
      #bug {{ position: absolute; top: 84px; left: 72px; width: 176px; height: 220px; object-fit: contain; transform-origin: 0% 0%; filter: drop-shadow(0 0 16px rgba(8,24,17,0.9)) drop-shadow(0 4px 10px rgba(0,0,0,0.55)); }}
      #lower {{ position: absolute; top: 700px; left: 120px; width: 640px; height: 118px; border-radius: 18px; background: rgba(12,34,25,0.9); border: 2px solid var(--gold); box-shadow: 0 14px 40px rgba(0,0,0,0.45); overflow: hidden; }}
      #lower .name {{ position: absolute; top: 16px; left: 112px; font: 700 42px/1.1 "Poppins"; color: #fff; }}
      #lower .role {{ position: absolute; top: 68px; left: 112px; font: 500 28px/1.1 "Poppins"; letter-spacing: 3px; color: var(--gold-hi); }}
      #lower .bars {{ position: absolute; top: 34px; left: 30px; width: 64px; height: 50px; }}
      #lower .bars i {{ position: absolute; bottom: 0; width: 9px; height: 50px; border-radius: 5px; background: var(--gold); transform-origin: 50% 100%; }}
      #lower .bars i:nth-child(1) {{ left: 0; }} #lower .bars i:nth-child(2) {{ left: 14px; }}
      #lower .bars i:nth-child(3) {{ left: 28px; }} #lower .bars i:nth-child(4) {{ left: 42px; }}
      #lower .bars i:nth-child(5) {{ left: 56px; }}
      #lower .sweep {{ position: absolute; top: 0; left: -200px; width: 160px; height: 118px; background: linear-gradient(100deg, rgba(255,255,255,0), rgba(255,240,200,0.25), rgba(255,255,255,0)); }}

      /* ---------- CAPTIONS ---------- */
      .cap {{ position: absolute; top: 1330px; left: 120px; width: 768px; text-align: center; font: 800 56px/1.18 "Poppins"; color: #fff;
        -webkit-text-stroke: 10px #0b1f16; paint-order: stroke fill; text-shadow: 0 6px 18px rgba(0,0,0,0.55); opacity: 0; }}
      .cap .w {{ display: inline-block; transform-origin: 50% 80%; }}
      .cap .w.gold {{ color: var(--gold-hi); }}

      /* ---------- END CARD ---------- */
      #endcard {{ background: #0f2a1f; }}
      #end-bg {{ position: absolute; inset: 0; width: 1080px; height: 1920px; object-fit: cover; }}
      #end-logo {{ position: absolute; top: 330px; left: 240px; width: 600px; height: 520px; object-fit: contain; }}
      #end-shine {{ position: absolute; top: 330px; left: 240px; width: 600px; height: 520px; overflow: hidden;
        -webkit-mask: url(assets/img/logo.png) center / contain no-repeat; mask: url(assets/img/logo.png) center / contain no-repeat; }}
      #end-shine div {{ position: absolute; top: 0; left: -300px; width: 220px; height: 520px; background: linear-gradient(100deg, rgba(255,255,255,0), rgba(255,250,230,0.85), rgba(255,255,255,0)); }}
      #end-cta {{ position: absolute; top: 905px; left: 0; width: 1080px; text-align: center; font: 700 70px/1.15 "Playfair Display"; }}
      #end-sub {{ position: absolute; top: 1010px; left: 0; width: 1080px; text-align: center; font: 500 34px/1.35 "Poppins"; color: #efe3c7; }}
      #end-arrow {{ position: absolute; top: 1130px; left: 510px; width: 60px; height: 60px; }}
      #end-arrow div {{ width: 60px; height: 60px; border-right: 6px solid var(--gold); border-bottom: 6px solid var(--gold); transform: rotate(45deg); }}
    </style>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-start="0" data-duration="{TOTAL}" data-width="1080" data-height="1920">

      <!-- FOOTAGE: camera picture + phone voice-over (synced, pauses removed, CapCut outro removed).
           framed on the couple; starts after the silent intro; cut points (video time): 9.60, 15.60, 18.95 -->
      <div id="cam">
        <div id="punch">
          <video data-color-grading="{grade}" id="interview" class="clip" src="assets/video/testimoni-edit.mp4" data-start="{INTRO}" data-duration="{round(VIDEO_END-INTRO,2)}" data-track-index="0" data-has-audio="true" data-volume="1" playsinline></video>
        </div>
        <div id="frame-grad"></div>
        <div id="gold-border"></div>
        <div id="flash"></div>
      </div>

      <!-- Logo bug -->
      <img id="bug" class="clip" src="assets/img/logo-bug.png" alt="Al-Ahmadi" data-start="{INTRO+0.1}" data-duration="{round(END_START-INTRO-0.1,2)}" data-track-index="1" data-track-kind="graphics" />

      <!-- CAPTIONS (auto, from the voice-over transcript; spelling corrected) -->
      <div id="captions" class="clip" data-start="{INTRO}" data-duration="{round(VIDEO_END-INTRO,2)}" data-track-index="3" data-track-kind="captions" data-layout-allow-overlap>
{chr(10).join(cap_html)}
      </div>

      <!-- INTRO (silent): the couple, event, name -->
      <div id="intro" class="clip" data-start="0" data-duration="{INTRO}" data-track-index="4" data-track-kind="graphics">
        <img id="intro-bg" src="assets/img/background.png" alt="" />
        <div id="intro-glow"></div>
        <div id="intro-arch"></div>
        <img id="intro-photo" src="assets/img/couple-portrait.png" alt="Encik Nazri dan isteri" />
        <div class="ev gold-text">MAJLIS AKIKAH</div>
        <div class="name gold-text">Encik Nazri &amp; Isteri</div>
        <div class="rule"></div>
        <div class="title">Testimoni Pelanggan<br />Firqah Al-Ahmadi</div>
      </div>

      <!-- END CARD -->
      <div id="endcard" class="clip" data-start="{END_START}" data-duration="4.9" data-track-index="5" data-track-kind="graphics">
        <img id="end-bg" src="assets/img/background.png" alt="" />
        <img id="end-logo" src="assets/img/logo.png" alt="Al-Ahmadi" />
        <div id="end-shine" data-layout-allow-overflow><div></div></div>
        <div id="end-cta" class="gold-text">Tempah Sekarang</div>
        <div id="end-sub">Firqah Al-Ahmadi &middot; @firqah.ahmadi</div>
        <div id="end-arrow"><div></div></div>
      </div>

      <!-- SFX -->
      <audio id="sfx-impact" src="assets/sfx/impact-bass-1.mp3" data-start="0.03" data-duration="2.1" data-track-index="11" data-volume="0.35"></audio>
      <audio id="sfx-whoosh1" src="assets/sfx/whoosh-cinematic.mp3" data-start="{INTRO-0.19:.2f}" data-duration="2.2" data-track-index="12" data-volume="0.28" data-fade-out="0.6"></audio>
      <audio id="sfx-whoosh2" src="assets/sfx/whoosh-short.mp3" data-start="{END_START-0.05:.2f}" data-duration="0.57" data-track-index="11" data-volume="0.35"></audio>
      <audio id="sfx-sparkle" src="assets/sfx/sparkle.mp3" data-start="{END_START+0.75:.2f}" data-duration="0.7" data-track-index="12" data-volume="0.35"></audio>
      <audio id="sfx-chime" src="assets/sfx/chime.mp3" data-start="{END_START+1.4:.2f}" data-duration="2.5" data-track-index="11" data-volume="0.25"></audio>
    </div>

    <script>
      window.__timelines = window.__timelines || {{}};
      const tl = gsap.timeline({{ paused: true }});

      /* ---- Camera: punch-ins hide every pause cut ---- */
      tl.set("#punch", {{ scale: 1.0 }}, 0);
      tl.set("#punch", {{ scale: 1.0 }}, 2.6);
      tl.to("#punch", {{ scale: 1.030, duration: 9.56, ease: "none" }}, 2.62);
      tl.set("#punch", {{ scale: 1.05 }}, 12.2);
      tl.to("#punch", {{ scale: 1.080, duration: 5.96, ease: "none" }}, 12.22);
      tl.set("#punch", {{ scale: 1.0 }}, 18.2);
      tl.to("#punch", {{ scale: 1.030, duration: 3.31, ease: "none" }}, 18.22);
      tl.set("#punch", {{ scale: 1.06 }}, 21.55);
      tl.to("#punch", {{ scale: 1.090, duration: 1.11, ease: "none" }}, 21.57);
      // flash-cut from the intro into the interview
      tl.fromTo("#flash", {{ opacity: 0.55 }}, {{ opacity: 0, duration: 0.3, ease: "power2.out", immediateRender: false }}, {INTRO});

      /* ---- INTRO (silent): frame 0 already shows the couple + name (thumbnail) ---- */
      tl.fromTo("#intro-bg", {{ scale: 1.08, transformOrigin: "50% 100%" }}, {{ scale: 1.0, duration: {INTRO}, ease: "power1.out" }}, 0);
      tl.fromTo("#intro-photo", {{ y: 50, scale: 0.96 }}, {{ y: 0, scale: 1, duration: 0.9, ease: "expo.out" }}, 0);
      tl.to("#intro-photo", {{ scale: 1.03, duration: 1.5, ease: "none" }}, 0.9);
      tl.fromTo("#intro-arch", {{ scale: 0.92, opacity: 0.5 }}, {{ scale: 1, opacity: 1, duration: 0.8, ease: "power3.out" }}, 0);
      tl.fromTo("#intro-glow", {{ opacity: 0.4 }}, {{ opacity: 1, duration: 1.2, ease: "sine.inOut" }}, 0);
      tl.fromTo("#intro .ev", {{ scale: 1.15, opacity: 0.3 }}, {{ scale: 1, opacity: 1, duration: 0.7, ease: "expo.out" }}, 0);
      tl.fromTo("#intro .name", {{ scale: 1.12 }}, {{ scale: 1, duration: 0.6, ease: "expo.out" }}, 0);
      tl.fromTo("#intro .title", {{ y: 16, opacity: 0.5 }}, {{ y: 0, opacity: 1, duration: 0.5, ease: "power3.out" }}, 0.1);
      tl.fromTo("#intro .rule", {{ scaleX: 0.2 }}, {{ scaleX: 1, duration: 0.6, ease: "power3.inOut" }}, 0.1);
      tl.to(["#intro .ev", "#intro .name", "#intro .rule", "#intro .title"], {{ y: -60, opacity: 0, duration: 0.18, ease: "power3.in", stagger: 0.015 }}, {INTRO-0.2:.2f});
      tl.to("#intro-photo", {{ scale: 1.12, opacity: 0, duration: 0.2, ease: "power2.in" }}, {INTRO-0.2:.2f});

      /* ---- Logo bug ---- */
      tl.fromTo("#bug", {{ scale: 0.8, opacity: 0 }}, {{ scale: 1, opacity: 1, duration: 0.6, ease: "back.out(1.6)" }}, {INTRO+0.15:.2f});
      tl.to("#bug", {{ opacity: 0, duration: 0.3 }}, {END_START - 0.4:.2f});

      /* ---- Captions: line in, each word pops gold-white as it is spoken ---- */
      function capLine(sel, start, end, times) {{
        tl.fromTo(sel, {{ opacity: 0, y: 14 }}, {{ opacity: 1, y: 0, duration: 0.12, ease: "power2.out" }}, start - 0.04);
        const ws = document.querySelectorAll(sel + " .w");
        ws.forEach((w, i) => {{
          tl.fromTo(w, {{ opacity: 0.8, scale: 0.94 }}, {{ opacity: 1, scale: 1.1, duration: 0.1, ease: "power2.out" }}, times[i]);
          tl.to(w, {{ scale: 1, duration: 0.15, ease: "power2.out" }}, times[i] + 0.1);
        }});
        tl.to(sel, {{ opacity: 0, duration: 0.08 }}, end - 0.08);
      }}
{chr(10).join(cap_js)}

      /* ---- END CARD ---- */
      const E = {END_START};
      tl.fromTo("#endcard", {{ opacity: 0 }}, {{ opacity: 1, duration: 0.5, ease: "power2.out" }}, E);
      tl.fromTo("#end-bg", {{ scale: 1.06, transformOrigin: "50% 100%" }}, {{ scale: 1.0, duration: 4.9, ease: "power1.out" }}, E);
      tl.fromTo("#end-logo", {{ scale: 0.6, opacity: 0, filter: "blur(12px)" }}, {{ scale: 1, opacity: 1, filter: "blur(0px)", duration: 0.9, ease: "expo.out" }}, E + 0.3);
      tl.fromTo("#end-shine div", {{ x: 0 }}, {{ x: 1200, duration: 1.1, ease: "power2.inOut" }}, E + 0.8);
      tl.fromTo("#end-cta", {{ y: 50, opacity: 0 }}, {{ y: 0, opacity: 1, duration: 0.6, ease: "power3.out" }}, E + 1.4);
      tl.fromTo("#end-sub", {{ y: 30, opacity: 0 }}, {{ y: 0, opacity: 1, duration: 0.5, ease: "power3.out" }}, E + 1.65);
      tl.fromTo("#end-arrow", {{ y: -20, opacity: 0 }}, {{ y: 0, opacity: 1, duration: 0.4 }}, E + 2.0);
      tl.to("#end-arrow", {{ y: 18, duration: 0.5, ease: "sine.inOut", yoyo: true, repeat: 3 }}, E + 2.4);

      window.__timelines["main"] = tl;
    </script>
  </body>
</html>
'''
open(f"{P}/index.html", "w").write(page)
print("written; total", TOTAL, "lines", len(lines))
