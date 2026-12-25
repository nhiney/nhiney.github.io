# Journey homepage

Black from top to bottom, one dandelion of light. `Journey.tsx` is the page, `Frames.tsx` its ruled parts (sentence with pictures, experience list, project frames, how she decides), `Backlog.tsx` the planning exercise, `stage.ts` draws the single canvas behind it.

- **Turn it off:** set `JOURNEY_HOME` to `false` in `lib/constants.ts`. The earlier homepage, bar and footer return.
- **Look:** violet acts, amber marks what to remember, hairlines instead of cards, Sora headings over Inter. No white panels, no daylight scenes. The caterpillar on top is the site's `ScrollProgress`.
- **Words and figures:** `journeyCopy.ts` (VI and EN) and `../homeProjects.ts`. Every figure keeps its sample size.
- **Rules visitors play:** `rules.ts`, tested by `node --test scripts/journey-rules.test.mjs`.
- **Page to scene:** controls call `signal()` in `signals.ts`; the render loop reads it. Scrolling never re-renders React.
- **Flower:** `dandelion.ts` animates the shape in `../sceneShapes.ts`. **Figures, cheer, written words:** `swarm.ts`.
- **Models:** built in `harbour.ts`, `track.ts`, `clinic.ts`; `craft.ts` turns them into dark glass and draws their edges. No lights, no shadows.
- **No 3D** (no WebGL, lost graphics, data saver, no JavaScript): stills in `public/journey/`. Retake them when a scene changes.
