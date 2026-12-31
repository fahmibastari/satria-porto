# Aldi Satria

A film portfolio built with Next.js App Router and React. No database, OAuth, Drive API key, or external font service is required.

![Desktop preview](docs/desktop.jpg)

[Mobile preview](docs/mobile.jpg) · [Scroll sequence](docs/sequence.jpg) · [Color comparison](docs/color.jpg) · [Fashion grading](docs/fashion.jpg)

## Local development

Use Node.js 24 and npm. Run `npm ci`, then `npm run dev`. To check production, run `npm run build` and `npm start`.

For Vercel, import this repository, select the root directory and the Next.js preset, and use the default build command. No environment variables are required.

## Alternate edition

Open `/konsep` directly for *Cut on Paper*, an unlisted film-poster edition. It uses the same project data as the main portfolio. There is no link from the homepage. The route sets `noindex, nofollow` and is accessible to anyone with the URL.

The silent 20-second montage loads only when a visitor plays the showreel. Its chapter links follow the current shot. When replacing `public/media/paper-reel.mp4`, update the chapter times in `app/konsep/edition.jsx` to match the new cut.

## How the edit works

1. A full-bleed frame from *Sunday Ride — Krui* introduces the editor. Four thumbnails select different featured projects.
2. Scrolling advances the selected shot on a canvas. On narrow screens the crop follows the rider along the beach.
3. The frame pulls back into a contact sheet. Reversing the scroll reverses the edit. Reduced motion skips the sequence and data saving uses stills.
4. Selected Work shows ten projects in a grid or index, with eight genre filters. Seven projects play locally. *DJP Bengkulu & Lampung* opens a Google Drive player. *Baju Lebaran* loads a YouTube player on request and *Seruit* links to the official lyric video on YouTube.
5. Color Study includes three split-screen comparisons from the separate Marriott grading film. Fashion uses 24 frames sampled at 12 fps from the supplied breakdown, starting at 6 seconds. Keep the 6-column, 4-row layout of `fashion-passes.webp` when replacing it. The four steps in `app/films.mjs` mark frames in that sequence.

## Media and credits

- Edit titles, poster names and Drive IDs in `app/films.mjs`. The headings are editorial labels based on the supplied filenames. No individual project credits are inferred.
- The player mounts only after selection. Each H.264/AAC copy has the MP4 index at the front for progressive playback. The eight encodes total 101.4 MB. The page never requests this whole collection on entry.
- The four hero WebP sheets each hold a 4×4 sequence. Only the active sheet loads when scrolling begins. Keep the 16-frame layout when replacing it. Update the horizontal focus data in `app/story.mjs` if the featured shot changes.
- The DJP grid card uses a WebP poster and a silent 9-second preview (2.28 MB). It plays when at least 30% of the card is visible. Reduced motion, browser-reported data saving and index view use the poster alone.
- The full DJP film stays on Google Drive. Keep its file ID in `app/films.mjs` and verify that visitors can play it without signing in. The modal also links to the Drive viewer if embedded playback is blocked. Other local films use Drive only for optional source links.
- Leave masters, personal documents and contact details outside version control. Use only approved portfolio media. Confirm screening and music rights with the editor before public launch.
- For a larger catalogue, host playback copies with a streaming provider and update the playback URL in `app/page.jsx`. Keep posters and scrub sheets local.
- Local images and footage come from the supplied portfolio. The two YouTube projects use lazy-loaded thumbnails with a title fallback. Anton is self-hosted under the [SIL Open Font License](public/fonts/OFL.txt).

## Checks

`npm test` checks the media, poster pairs and animation timing. Run `npm run build` before `npm run test:ui`. The latter runs against the compiled page and local media using Playwright request fixtures. It does not require a listening server. Install Chromium with `npx playwright install chromium` or set `TEST_BROWSER_CHANNEL=chrome` to use an installed Chrome binary.

The UI suite covers 1280×800, 390×844, 320×568 and 844×390, including forward and reverse scroll, reduced motion, the grade slider, fashion timeline, filters, index view, preview controls, film switching and local playback. YouTube and Drive requests use fixtures to check URLs and player behavior without streaming third-party media. Screenshots go to `test-results/`.

## Design references

- [MotionSites Cinematic Scroll Websites](https://github.com/Motionsites-AI/claude-skill/tree/main/plugins/motionsites-web-builder/skills/cinematic-scroll-websites) — Renaissance Film pull-back, adapted to a short contact-sheet reveal with pre-rendered frames.
- [Salman Rajesh](https://www.salmanrajesh.com/) — direct access to films and a separate archive.
- [Bryan Wibberley](https://www.bryanwibberley.com/) — prominent editorial identity and clear project types.
- [Format's film portfolio selection](https://www.format.com/magazine/features/film/compelling-film-based-portfolios/) — changing scale across a sequence of stills.
- [Filmsupply](https://www.filmsupply.com/) — shot-led browsing.
