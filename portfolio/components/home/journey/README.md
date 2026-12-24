# Journey homepage

One scroll from night to morning: `Journey.tsx` is the page, `stage.ts` draws the single canvas behind it.

- **Turn it off:** set `JOURNEY_HOME` to `false` in `lib/constants.ts`. The earlier homepage, bar and footer return.
- **Words and figures:** `journeyCopy.ts` (VI and EN) and `../homeProjects.ts`. Every figure keeps its sample size.
- **Rules visitors play:** `rules.ts`, tested by `node --test scripts/journey-rules.test.mjs`.
- **Page to scene:** controls call `signal()` in `signals.ts`; the render loop reads it. Scrolling never re-renders React.
- **No 3D** (no WebGL, lost graphics, data saver, no JavaScript): stills in `public/journey/`. Retake them when a scene changes.
- **After touching lights or shadows:** open the page fresh at the top and check the dandelion has its stem. If the shadow
  map does not exist, the graphics card silently skips every lit material and the console stays clean.
