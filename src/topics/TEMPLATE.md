# Adding a topic (template, from the Projectile Motion pilot)

Copy `grade11/projectile-motion/` as your starting point. This file says what every topic needs and how the shared pieces fit.

> Written from the pilot on 2026-11-25. When you build topic #2, check this against what you actually had to do and fix whatever is out of date.

## Checklist

1. Make the folder `src/topics/grade<N>/<slug>/` (slug is kebab-case).
2. **`physics.js`**: pure functions, no React. Take one params object, validate it, throw `RangeError` on bad input. Accept a `drag = 0` style hook only if the topic could later have it.
3. **`physics.test.js`**: test against known textbook values, symmetries, limits and conservation laws (see the pilot's energy-conservation test). Run `npm test`.
4. **Content files** (all the words live here, never in shared components):
   - `presets.js`: `{ id, label, hint?, apply(params), isActive(params), highlight: [statKeys], note }` plus a `customNote`. `isActive` is worked out from the numbers, so it can never disagree with the sliders.
   - `equations.js`: `getEquations(...)` taking whichever settings change the equations (the pilot passes `height`) and returning `{ id, label, tex }`. Use the same ids as the stat keys so a preset can highlight both. Every equation must be correct at CBSE level for the grade.
   - `explainer.jsx`: `buildExplainerSections(params, ...)` returning `{ id, heading, body }` with `<strong className="live-value">` around numbers taken from the live state.
5. **`<TopicName>.jsx`**: the page. Wrap it in `<TopicLayout title subtitle>`. Keep one state object for the inputs; work everything else out from it with `useMemo`. Add `<TopicName>.css` for layout only (colours and fonts come from tokens).
6. **Registry**: append one entry to `src/topics/index.js`:
   `{ grade, chapter, title, slug, path: '/grade<N>/<slug>', load: () => import('./grade<N>/<slug>/<TopicName>.jsx') }`
7. Check: `npm test`, `npm run build`, then open the page on a desktop-width and a phone-width window. Try every preset, drag every slider, press Launch/Pause/Replay.

## Shared components (`src/components/shared`)

Import from `components/shared` (the `index.js` barrel).

| Component | Props | Notes |
|-----------|-------|-------|
| `TopicLayout` | `title`, `subtitle`, `children` | Back link, the **only** tape strip, title. Use it on every topic page. |
| `PhysicsCanvas` | `worldWidth`, `worldHeight` (minimum visible metres), `xLabel`, `yLabel`, `ariaLabel`, `children` | Same scale on both axes. Draws in real CSS pixels. Layers go inside as children. |
| Layers (inside `PhysicsCanvas`) | see below | World coordinates in metres, +y up. Sizes in "px" stay constant on screen. |
| `ParameterSlider` | `label`, `unit` (include any leading space), `min`, `max`, `step`, `value`, `onChange(number)`, `format?`, `disabled?` | |
| `PresetButtons` | `presets` `[{id,label,hint?}]`, `activeId`, `onSelect(id)` | Doodle star marks the active one. |
| `StickyNote` | `children` | Give it `key={activePresetId ?? 'custom'}` so it re-animates when the text changes. |
| `StatReadout` | `label`, `value` (text), `unit`, `highlighted` | No border. Highlighter swipe when `highlighted`. |
| `PlaybackControls` | `clock`, `duration`, `startLabel` | Button + time slider. Works with `useSimulationClock`. |
| `ExplainerPanel` | `title`, `sections` | Body can be a string or React elements. |
| `EquationDisplay` | `title`, `equations`, `highlighted` (ids), `legend` | LaTeX via KaTeX. |

Canvas layers: `PathLayer` (`points`, `variant="planned"|"traveled"`), `DotLayer` (`x`, `y`, `radius=6`, `ring=3`, `tone`), `ArrowLayer` (`x`, `y`, `dx`, `dy` in pixels, `label`, `tone`, `dashed`), `GuideLine` (`from`, `to`), `TextLayer` (`x`, `y`, `dx`, `dy`, `anchor`), `PlatformLayer` (`height`), `AngleArc` (`x`, `y`, `angle`, `label`). For custom drawing inside the canvas, call `useCanvas()` to get `toX`, `toY`, `scale`, `width`, `left`, `right`, `ground`.

If a topic needs a layer or component that doesn't exist, add it to the shared layer, make it generic, and document it here.

## Hooks and utilities

- `useSimulationClock({ duration, playbackRate? })` returns `{ time, playing, play, pause, restart, seek }`. Restart it in a `useEffect` whenever the inputs change. For users with `prefers-reduced-motion`, `seek(0)` instead of auto-playing (the pilot does this).
- `niceCeil`, `tickStep`, `tickValues`, `tickLabel` (`utils/niceNumbers.js`): tidy axis numbers. `formatNumber(value, digits)` (`utils/format.js`).

## Lessons from the pilot

- **Landing exactly on the ground:** floating-point maths can leave y = 1e-15, which breaks `y === 0` checks. The physics layer pins landing to exactly 0. Do the same in any new physics.
- **Presets must read their state from the numbers**, not from a separate "which preset" variable.
- **A preset must make sense on its own.** "Flat shot" sets a launch height, because a flat shot from the ground goes nowhere.
- **Labels on the canvas** need a paper-coloured halo (already in `.canvas-text`) and a placement that avoids the path. Check the narrow-phone view too.
- **Highlights are content.** Which stat or equation a preset highlights belongs in `presets.js`, with the same keys as the stat and equation ids.
- **Do not add a second tape strip, curved leader arrows, bordered stat cards or a navy theme.** See `DESIGN.md`.
