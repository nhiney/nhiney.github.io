# Homepage

One dark page about the work: no 3D, no canvas. `Journey.tsx` is the page, `Frames.tsx` its ruled parts (products on the first screen, sentence with pictures, experience list, project frames, skills with proof, how she decides), `Playables.tsx` the rules to try, `Backlog.tsx` the planning exercise.

- **Turn it off:** set `JOURNEY_HOME` to `false` in `lib/constants.ts`. The earlier homepage, bar and footer return.
- **Look:** violet acts, amber marks what to remember, hairlines instead of cards, Sora headings over Inter. Pictures are real screens of the products, nothing decorative. The caterpillar on top is the site's `ScrollProgress`.
- **Words and figures:** `journeyCopy.ts` (VI and EN) and `../homeProjects.ts`. Every figure keeps its sample size.
- **Rules visitors play:** `rules.ts`, tested by `node --test scripts/journey-rules.test.mjs`.
