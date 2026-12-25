import type { CSSProperties } from "react";

import type { Flow } from "./flows";
import s from "./flow.module.css";

/** The line through every step: along its lane, then across to the next lane halfway between two steps. */
function route(steps: Flow["steps"]) {
  return steps.map(({ lane }, i) => (i ? `H${i} V${lane + 0.5} H${i + 0.5}` : `M0.5 ${lane + 0.5}`)).join(" ");
}

/** A swimlane chart on wide screens, a numbered list with the lane named on each step on phones. */
export function FlowChart({ flow }: { flow: Flow }) {
  const { lanes, steps } = flow;
  return (
    <section id="flow" className={s.flow} aria-labelledby="flow-title">
      <h2 id="flow-title">{flow.title}</h2>
      <div className={s.chart} style={{ "--steps": steps.length, "--lanes": lanes.length } as CSSProperties}>
        {lanes.map((lane, i) => <div key={lane} className={s.lane} style={{ "--row": i + 1 } as CSSProperties} aria-hidden="true">{lane}</div>)}
        <svg viewBox={`0 0 ${steps.length} ${lanes.length}`} preserveAspectRatio="none" aria-hidden="true"><path d={route(steps)} /></svg>
        <ol>
          {steps.map((step, i) => (
            <li key={step.text} style={{ "--col": i + 1, "--row": step.lane + 1 } as CSSProperties}>
              <span className={s.who}>{lanes[step.lane]}</span>
              <strong>{step.text}</strong>
              {step.unless ? <small>{step.unless}</small> : null}
            </li>
          ))}
        </ol>
      </div>
      <p>{flow.after}</p>
    </section>
  );
}
