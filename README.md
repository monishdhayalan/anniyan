# ANNIYAN.COM

A fantasy complaints court: the Reaper hears a complaint and passes sentence in his hell realm.
Pure front end for now: Vite + TypeScript + GSAP, no framework.

## Run it

```powershell
npm install
npm run dev      # http://127.0.0.1:5173  (add #loading or #talk to open a screen directly)
npm run build    # production files in dist/
```

## Hosting

Every push to `main` builds the site and publishes it to GitHub Pages
(`.github/workflows/deploy.yml`), at https://monishdhayalan.github.io/anniyan/.
The workflow sets `BASE_PATH` to `/anniyan/`; locally and on a custom domain it is `/`.
In code, reach files in `public/assets` through `asset()` from `src/asset.ts`, so they
follow that base; paths in `index.html` and the CSS are rewritten by Vite.

## The four screens

1. **Wait** (`src/screens/wait.ts`): the Reaper on his buffalo above the logo; waits for a click.
2. **Loading** (`src/screens/loading.ts`): always 2-3 s (`MIN_LOADING_MS`), preloads the rest meanwhile.
3. **Talk** (`src/screens/talk.ts`): the talk box, with the four chambers on the side.
4. **Verdict** (`src/screens/verdict.ts`): the hell realm; the idol wakes and the tablet gives the sentence.

The side chambers (Welcome, Vithera Needhi, Punishments, Complaints) are in `src/panels.ts`;
their content is in `src/data/court.ts`.

## Languages

English and Tamil, switched with the corner button. Every string is in `src/i18n/strings.ts`;
the Tamil copy should be proofread by a native speaker before launch.

## Adding the backend later

Complaints are stored through `src/api/complaints.ts`. Today it is `LocalComplaintStore`
(this browser's localStorage). When there is a server and database, write a store with the same
three methods (`list`, `add`, `clear`) that calls your API, and export it as `complaints`.
Nothing else needs to change. Consider moving the sentencing in `src/judge.ts` to the server too.

## Images

- `GeneratedImages/`: raw layer masters made with Codex (each with a `.json` sidecar holding its
  prompt and thread id), plus the fog and stone tablet from `scripts/make-procedural.py`.
- `public/assets/`: web-ready WebP files, built with `npm run assets` (`scripts/build-assets.py`).
- The loader symbol and the bats are inline SVG, so they can be drawn and flapped in code.
- The design system is in `.claude/skills/anniyan-design`.

## Source material

`source-material/` holds the original references the site was built from: the design skill as first
supplied, the Codex handoff, the restored concept images (`output/`) and the reference screenshots
(`ref/`). The site does not load anything from it.

Sound is synthesised in the browser (`src/fx/audio.ts`); there are no audio files.
