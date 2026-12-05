# Hanzi Path ad studio

Vertical 1080×1920 marketing videos in **Arabic + Chinese only**. The app is the hero of every ad, and all people, buildings and backgrounds come from Canva. The full method is in the `hanzi-path-ad-studio` skill.

## Layout (src/ → work/ via setup.sh)
| Path | What |
|---|---|
| `ad5/stage5.html` + `make5.py` | Hook ad "أنت تتكلم الصينية… ولا تعرف! / 你其实会说中文！": kinetic type, Riyadh/Beijing split |
| `ad5/stage6.html` + `make6.py AD` | Story ads `beijing`, `riyadh`: Canva characters, speech bubbles, real app screen, payoff |
| `ad5/stage7.html` + `make7.py ar_story` | Same engine for the Arabic course for Chinese speakers (Chinese-first captions, phone mockup `MOCKS`, "coming soon" badge) |
| `ad5/stage8.html` + `make8.py p28\|rtl` | Premium concept ads for the Arabic course (Chinese-first): "3500 汉字 → 28 字母" + letter forms + tracing preview; "从右往左" classical columns → Arabic Ruqaa line → Silk Road word bridges |
| `ad5/*_c.png`, `*_s.jpg`, `silk_s.jpg` | Canva assets (design "Hanzi Path – Ad Assets" DAHcz2WJSsE, pages 2–8) |
| `vid/out/hp_ar/<scene>/` | Real app screen recordings (record more with `vid/rec.py`) |
| `sf/gz.flac` | Guzheng track (CC0 samples), 111.6 BPM, a cut every 4.3 s |
| `vo/mix.py AD` | Places voice lines in order (never overlapping), ducks the music, muxes |
| `vo/studio.py` | Uses the Google Chirp 3 HD studio clips from `content/ads/vo.json` |

## Make or refresh an ad
```bash
bash marketing/ads/setup.sh            # add --voices for the open-source fallback voices
cd marketing/ads/work/ad5 && python3 make6.py beijing 5.5,9.6,11.5   # stills first: check them
python3 make6.py beijing                                             # full render
cd ../vo && python3 mix.py beijing                                   # voice + music
```
Voice: edit `content/ads/vo_lines.json`, then run `bash scripts/ad_voice_cloudshell.sh` in Cloud Shell. It records only changed lines and pushes `content/ads/vo.json`. Run `mix.py` again after that.
