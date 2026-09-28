# PrivexLabs Creative Engine v1.0

The visual marketing system for PrivexLabs: rules, motion, templates, campaigns, sound and production workflow.
Source of truth for brand: the PrivexLabs Design System ("Mineral & Signal").

## Start here
**To make or edit an asset:** open `PrivexLabs Creative Engine.dc.html` → section **00 / Template Studio**.
Pick any of the 31 templates: social posts, carousels, events, hiring, testimonials, before/after, myth/fact, stories, campaign formats, banners (LinkedIn, X, YouTube, blog, newsletter), display ads (300×250, 728×90, 300×600) and presentation slides, fill it from a campaign, change theme, visual and every line of text, then download as **PNG, JPG, PDF (1×, 2×, ½×), WebM or MP4**. Edits save in your browser.
**To edit the brand film:** open `PrivexLabs Brand Story.dc.html` → Tweaks panel → format and all headlines, tagline and URL (`*word*` = highlight) → Share → Export → Video.

| Open | What it is |
|---|---|
| `PrivexLabs Creative Engine.dc.html` | Usage guide: quality standard, motion and visual language, metaphor library, brand story, sound, platform specs, how-tos, production system, asset manifest |
| `PrivexLabs Animation Library.dc.html` | 23 live motion modules; export any of them as WebM or PNG at 1920×1080, 1080×1080, 1080×1350 or 1080×1920 in dark, light or viridian |
| `PrivexLabs Brand Story.dc.html` | Brand film 01, "Inside" (34s). Tweaks → format: 16:9, 9:16, 1:1, 4:5. Share → Export → Video for MP4 |
| `PrivexLabs Social Templates.dc.html` | 9 **reusable templates** (edit text in place; Tweaks: theme, freeze motion, safe zones) |
| `PrivexLabs Campaigns.dc.html` | 3 **finished campaigns** × 6 formats + concept and 15s/30s cut scripts |

## Reusable vs finished
- **Reusable templates:** `Templates/*.svg` (editable text), the Social Templates page, `Source/px-motion.js`, the end card.
- **Finished creative:** `Campaigns/CMP-0x/*.png`, `Social/*.png`, the brand film.

## Folders
```
Brand/              logo, mark, mono, favicon, avatar (SVG)
Animation-Library/  WebM loops (M12, M13, M15); export more from the library
Graphics/           patterns + 7 metaphor glyphs (SVG)
Templates/          editable SVG templates (statistic, quote, announcement, end card)
Social/             PNG exports of TPL-01…08
Campaigns/          CMP-01 Already inside · CMP-02 Inside the boundary · CMP-03 Less manual
Presentations/      TPL-09 cover PNG
Sound/              SFX kit: Tick, Pulse, Connect, Cut, Resolve, 20s ambient bed (WAV)
Source/             px-motion.js · brand-story.jsx · webm-export.js · export-kit.js
Documentation/      README, asset-manifest.json/.csv, brief + storyboard templates
```

## Using the motion library in any web page
```html
<canvas id="px" style="width:100%;aspect-ratio:16/9"></canvas>
<script src="px-motion.js"></script>
<script>PXMotion.mount(px, 'M13', { theme: 'dark' });</script>
```
Modules: M01–M02 ambient · M10–M17 metaphors · L01–L03 logo/loader · T01–T05 type/number · S01–S02 line/process · X01–X03 transitions · C01 CTA.
Text modules take `opts.text`; T05 takes `opts.value`, `decimals`, `suffix` and `label`.

## Naming
`PrivexLabs_[Area]_[Subject]_[Variant]_[WxH].[ext]` — e.g. `PrivexLabs_Ad_PrivateAI_15s_1080x1920.mp4`.
Content IDs `PXC-YYYY-NNN` · campaigns `CMP-NN` · templates `TPL-NN`.

## Notes
- Fonts: Archivo, Newsreader and IBM Plex Mono (Google Fonts). SVG templates import them; install them locally for offline editing.
- Case-study figures in TPL-07 are placeholders (`00%`). Replace them with measured outcomes and a source before publishing.
- The mark is the design system's original mark. Replace it everywhere if an official logo exists.
