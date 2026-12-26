# How Battery Storage Stabilizes the Grid (Grid-Scale BESS & the Duck Curve)

A full-bleed **3D cel-shaded vertical engineering explainer reel** built with **Three.js + GSAP + HyperFrames** (`1080×1920`, `30 fps`, `95.1 s`, H.264 MP4 with AAC 48 kHz stereo audio).

## Video Specifications

| Property | Value |
|---|---|
| Resolution | `1080 × 1920` (9:16 portrait) |
| Frame Rate | `30 fps` (`2,853` frames) |
| Duration | `95.1 s` |
| Video Codec | H.264 High (`yuv420p`, `+faststart`) |
| Audio | AAC `48 kHz` stereo `192 kbps` (`-14 LUFS` voiceover + upbeat music bed + 28 frame-synced SFX) |
| Delivery File | [`reel.mp4`](./reel.mp4) (`28.56 MB`) |
| Independent QA Score | **9.4 / 10 (`PASS`)** — every category `9.2–9.5 / 10`, `0` glitches |

## Narrative Structure (Show → Problem → Fix → Name It Last)

1. **01 · Sunset Crisis (`0:00–0:15`):** Cutaway living room lights dim & flicker at sunset as solar crashes to zero, evening demand spikes, grid frequency drops below `50 Hz`, and generators trip.
2. **02 · The Duck Curve (`0:15–0:27`):** Live 3D Duck Curve billboard + rotating 3D physical frequency dial (`50.00 Hz → 48.80 Hz`) over the solar farm as the sun sinks.
3. **03 · Gas Peakers — Too Slow (`0:27–0:36`):** Open-cutaway gas turbine slowly spooling up with a giant 3D racing clock (`00:00 → 10:00+ min`) losing the race against the plunging frequency needle.
4. **04 · `<200 ms` Battery Fix (`0:36–0:52`):** Grid-scale battery containers detect the dip and inject `+100 MW` in under `200 ms` — snapping frequency straight back to `50.00 Hz` as golden power pulses surge to the city.
5. **05 · Inside the BESS (`0:52–1:09`):** Fly inside a cutaway BESS container: thousands of lithium-ion cell racks feed blue DC power into a bi-directional inverter converting `1500V DC → 50.00 Hz AC` locked in exact phase with the grid (*Name It Last: BESS — Battery Energy Storage System*).
6. **06 · Daily Arbitrage (`1:09–1:22`):** Charge at 12:00 Noon on cheap excess solar (`$20/MWh`), discharge at 7:00 PM peak (`$240/MWh`) — buy low, sell high.
7. **07 · 100 MW Utility Scale & Recap (`1:22–1:35`):** Pull out over the full utility battery yard (`100 MW` powering `~75,000 homes` for hours) into a sweeping sunset panorama.

## Preview & Render Locally

Requires [HyperFrames](https://hyperframes.studio):

```bash
# Live interactive preview
hyperframes preview

# Render 1080x1920 @ 30fps MP4
hyperframes render --fps 30 -o export.mp4
```
