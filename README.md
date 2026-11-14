# Element Atlas

A first-pass interactive periodic table with smoked-glass dark and frosted-glass light themes, a draggable Three.js atom viewer, and optional water-drop interaction sounds.

## Run locally

Requires Node.js 22.18+ (or Node.js 24+) and npm.

```bash
cd ~/Downloads/element-atlas
npm install
npm run dev
```

Open the local URL printed by Vite (normally `http://127.0.0.1:5173`).

```bash
npm run build        # Type-check and create the production build in dist/
npm run preview      # Preview the production build
npm test             # Check the 118-element dataset using Node's built-in test runner
npx playwright install chromium
npx playwright test  # Browser interaction, keyboard, mobile, and reduced-motion checks
```

## In this layout

- All 118 elements, including the detached lanthanide and actinide rows.
- Click a cell to update the 3D atom, properties, and shell distribution.
- Drag to rotate; scroll or pinch to zoom. Toolbar buttons pause motion, zoom, reset, toggle shell guides, and open a focus view.
- Search by name, symbol, or exact atomic number. Filter by family using the menu or legend.
- Use arrow keys, Home, or End on a focused table cell to navigate.
- Responsive layout with an independently scrolling table on small screens.
- Reduced-motion support and a fallback when WebGL is unavailable.
- Spring-eased shell changes, softly shifting nucleons, animated shell bars, and click ripples.
- Header sun/moon toggle with a circular theme reveal in browsers supporting View Transitions; simpler transitions elsewhere. Theme preference is saved locally.
- Larger, higher-contrast typography: 15px descriptions, 13–16px property text, and 24px element symbols in roomier table cells. The responsive explorer uses content-sized columns so longer descriptions cannot overlap the table.
- During the circular reveal, the viewer renders the new palette once and pauses its continuous loop. Per-cell color transitions and decorative animations also pause, then resume without changing your play/pause preference.
- Header speaker toggle enables quiet, synthesized water-drop clicks, hover notes, and glassy chimes. Sound is off by default, never autoplays, and can be muted immediately. Hover notes are quieter and rate-limited; there is no background loop or external audio download.

## Scientific scope

This is a **layout prototype and educational schematic**, not a physics simulator. Circular shell paths are a visualization, not literal electron trajectories. The nucleus is a representative cluster, not a one-to-one nucleon model. Approximate neutron counts use a rounded atomic weight or the bracketed mass number of a representative isotope. Electron configurations of superheavy elements are predictions. Categories follow one common ten-family convention; boundary classifications vary.

Element data lives in `src/data/elements.ts`. Before using this for formal teaching, verify the dataset against current IUPAC atomic weights and NIST ground-state configurations. No external 3D assets or chemistry APIs are required. Manrope and IBM Plex Mono are served locally from `public/fonts/`, with their SIL Open Font License files and system-font fallbacks; the app no longer needs a font CDN.

## Main files

- `src/App.tsx` — overall layout, selection, filters, and UI controls.
- `src/components/AtomScene.tsx` — Three.js atom, orbit controls, lighting, and animation.
- `src/components/PeriodicTable.tsx` — table placement and keyboard navigation.
- `src/styles.css` — glass treatment, typography, and responsive layouts.
- `src/themes.css` — contrast-adjusted light and dark palettes.
- `src/motion.css` — interaction ripples, reveals, and UI animation.
- `src/lib/interactionAudio.ts` — Web Audio water-drop synthesis, gentle echoes, and reverb.
- `src/hooks/usePreferences.ts` — locally saved theme and sound preferences.
- `src/data/elements.ts` — all 118 elements and electron shell calculations.

Built with React, TypeScript, Vite, Three.js, React Three Fiber, and Drei.
