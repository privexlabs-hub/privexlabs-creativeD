# PrivexLabs Creative Engine

The PrivexLabs creative OS, meaning the marketing and motion system, as a standalone static site. It was ported from five pages of the Claude Design project `64e32a78-5f02-4905-9030-3161485d659e`, which only ran inside the Claude Design runtime. Everything now works in a plain browser. The motion library animates and exports. The Template Studio edits 31 templates and downloads them. Campaigns and social templates render at true pixel size, and the brand film plays and renders to video. The full asset library is browsable and downloadable.

The project's sixth page, `PrivexLabs Website.dc.html`, is out of scope and was not ported.

## Run it

```sh
npm install
npm run build:all   # kit → build → render library loops → build
npm start           # serves out/ at http://127.0.0.1:4321
```

For development, use `npm run dev`. `npm run build` alone is enough once the library exists in `public/PrivexLabs/`. The verification scripts and the library render need Google Chrome. Set `CHROME_PATH` if it is not in the default macOS location.

## Pages

| Route | Source page | What it does |
|---|---|---|
| `/` | PrivexLabs Creative Engine | The guide (sections 00–11) and the Template Studio at `/#studio` |
| `/animation-library/` | PrivexLabs Animation Library | The px-motion modules, live, with WebM and PNG export at four sizes. `?m=L01` opens a module |
| `/brand-story/` | PrivexLabs Brand Story | Brand film 01 "Inside" in four formats, with editable copy, PNG stills and WebM render. `?format=9:16&cut=15s` |
| `/campaigns/`, `/campaigns/[id]/` | PrivexLabs Campaigns | Three campaigns, each with a concept, a cut script and six formats as editable artboards, plus PNG and zip |
| `/templates/`, `/templates/tpl-0N/` | PrivexLabs Social Templates | Nine social templates as editable artboards, plus PNG and zip. TPL-05 has safe zones |
| `/assets/` | the `PrivexLabs/` library | All 29 manifest rows linked to their files and pages, folders, audio and video previews, and a zip of everything |
| `/render/` | — | The automation harness the scripts drive. It is not linked from the site. Opened by a person, it waits for a click |

Edits are kept in this browser's local storage. The keys are `pxl-studio-v1`, which uses the source's own shape, plus `pxl-artboards-v1`, `pxl-film-v1` and `pxl-ui-theme`.

## Exports and browser support

- **PNG, JPG and PDF** work in every current browser. Artboards are rasterised with the fonts inlined once and motion frozen at the middle of its loop.
- **WebM** is rendered frame by frame through WebCodecs, using VP9 (`vp09.00.10.08`) at 30 fps. The exact configuration is probed first with `VideoEncoder.isConfigSupported`, and the button explains itself if a browser refuses. This works in current Chrome and Edge. Cancelling a render, or leaving its page, stops it and saves nothing. A frame that fails to draw is retried. If it still fails, the frames rendered so far are saved as a file marked `_partial`. If the encoder itself fails, the render stops with an error and no file.
- **MP4** in the Studio records in real time through MediaRecorder, where `isTypeSupported` allows it. The preview pauses while it records, and a recording can be cancelled. The brand film exports WebM only, because MediaRecorder cannot capture the DOM. To convert: `ffmpeg -i film.webm -c:v libx264 -pix_fmt yuv420p film.mp4`.
- **The brand film** renders through a hidden copy of the frame. Each frame is serialised with its fonts, decoded as an image and encoded, so playback carries on while it renders. The full 34 s film at 1920×1080 renders in about 40 s in headless Chrome.

## The asset library

`public/PrivexLabs/` mirrors the design project's tree, and three commands rebuild it:

- `npm run kit` vendors the motion engine into `src/motion/vendor/` and regenerates the manifest module. It then runs the project's own `export-kit.js` to write the SVG graphics and templates, the six WAV cues and `asset-manifest.json`/`.csv`. It also copies the brand SVGs, the sources, the docs and the finished PNGs that downloaded whole from the project.
- `npm run render:library` renders the three `Animation-Library/` loops, M12, M13 and M15 at 1280×720, through the site's own exporter in headless Chrome. It needs a build first.
- `npm run build:all` runs kit, build, render and build again, so the served site lists the rendered files.

The design project's read API truncates binaries over 256 KiB. The three WebM loops and two of the WAVs could not be downloaded, so they are regenerated from source. The generated SVGs and WAVs come from the same generator as the originals. They lack only the originals' content-credential metadata.

## Verification

```sh
npm run typecheck
npm run lint:ds       # design-system adherence (tokens, fonts, component contracts)
npm run verify        # verify-app + verify-export + verify-assets, against out/
npm run audit         # 390 / 820 / 1440 px: no horizontal scroll, 44 px touch targets
npm run verify:film   # slow, opt-in: full 34 s film and 15 s cut renders
npm run spike:webcodecs
```

- **verify-app** checks every route. Each must render, log no errors, load its fonts, draw canvases that are not blank, and make no request off the machine. It also checks internal links, true artboard sizes, Studio persistence across a reload, film playback and every asset link.
- **verify-export** drives every exporter through the browser's real download path. It checks file magic, pixel size and WebM duration, and counts the frames inside each WebM. It also checks that safe zones never ship, that the film is deterministic, and that the library zip holds exactly the library.
- **verify-assets** checks folder counts, the mapping from each manifest row to files and pages, and that each file's size matches its name. It confirms the WAV and WebM headers, loop lengths and frame counts, and that verbatim copies are byte-identical to the imported project.

## Layout and conventions

```
design-source/     the imported project, verbatim (provenance)
public/PrivexLabs/ the asset library        public/fonts/ self-hosted Archivo, IBM Plex Mono, Newsreader
src/design-system/ tokens and components, copied from privexlabsOS (one change, below)
src/motion/        px-motion.js / px-templates.js vendored verbatim, plus a typed surface
src/film/          brand-story.jsx verbatim (piece.tsx), the engine's easing and timeline maths, exporter
src/artboards/     social and campaign artboards at true pixel size
src/export/        WebM encoder and muxer, stills, MP4 recorder, capability probes
src/components/ce/ the pages (app chrome uses the ce- classes in src/app/creative.css)
scripts/           kit, library render, verification suite
```

The one change to the design system: its light colour tokens also apply under `[data-theme="light"]`, not only at the root. Without it, a light artboard inside the dark page inherited the dark tokens. The page theme is set on `<html>` before first paint, so light-mode readers never see a dark frame.

`src/motion`, `src/film` and `src/artboards` carry the source's literal colours and pixel sizes, because an export has to match the published formats. They are exempt from the token rule. Everything else uses design-system tokens only, and `npm run lint:ds` enforces that.

## Where this differs from the canvas

- **Click-to-edit text** on the social and campaign artboards is a text panel beside each artboard. The artboard itself stays exactly as exported.
- **Host export** under Share, Export and Video is rebuilt in the browser as described above.
- **The brand film's 15 s cut** is listed in the manifest as "trim Order + Signal on the timeline". It is built the way the engine trims, by retiming each scene rather than cutting it off. The timings are Noise 2.5, Order 1.5, Signal 1.5, System 2.5, Capability 2 and Mark 5 seconds. Trimming Order and Signal alone cannot reach 15 s from 34 s.
- **The film's SYSTEM / ONLINE label** stays on one line. In the source it wrapped onto three lines in every format.
- **Copy inconsistencies** in the source are kept verbatim. The manifest says "23 modules", but px-motion.js defines 24. It says campaigns have "7 formats", but each campaign canvas has six.
- **The published TPL-05 PNG** puts its motion visual about 114 px lower than its own markup does. The export here follows the markup.
