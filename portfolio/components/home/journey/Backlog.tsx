"use client";

import { useState } from "react";

import type { JourneyCopy } from "./journeyCopy";
import { BACKLOG, DRAFT, SPRINT, fits, pointsOf, reviewSprint, type TaskId } from "./rules";
import s from "./frames.module.css";

/** One minute as a Product Owner: six tasks, one sprint, and what the choice means for the people waiting. */
export function Backlog({ c }: { c: JourneyCopy }) {
  const [picked, setPicked] = useState<TaskId[]>(DRAFT);
  const [refused, setRefused] = useState<TaskId | null>(null);
  const t = c.backlog, used = pointsOf(picked), verdict = reviewSprint(picked), answer = t.verdicts[verdict];

  const toggle = (id: TaskId) => {
    if (picked.includes(id)) setPicked(picked.filter((p) => p !== id));
    else if (fits(picked, id)) setPicked([...picked, id]);
    else return setRefused(id);
    setRefused(null);
  };

  return (
    <section className={`${s.frames} ${s.sheets} ${s.backlog}`} aria-labelledby="backlog-title">
      <h2 id="backlog-title" className={s.h2}>{t.title} <span>{t.lead}</span></h2>
      <div className={s.sheet}>
        <ul className={s.tasks}>
          {BACKLOG.map(({ id, points }) => {
            const on = picked.includes(id);
            return (
              <li key={id}>
                <button type="button" aria-pressed={on} data-full={(!on && !fits(picked, id)) || undefined} onClick={() => toggle(id)} data-analytics-event="backlog_task_toggled" data-analytics-label={id}>
                  <span><strong>{t.tasks[id][0]}</strong>{t.tasks[id][1]}</span>
                  <b>{t.points(points)}</b>
                </button>
              </li>
            );
          })}
        </ul>
        <div className={s.sprint} data-verdict={refused ? "full" : verdict}>
          <p className={s.capacity}><strong>{t.sprint}</strong> <span>{used}/{t.points(SPRINT)}</span></p>
          <div className={s.cells} aria-hidden="true">
            {Array.from({ length: SPRINT }, (_, i) => <i key={i} data-on={i < used || undefined} />)}
          </div>
          <div role="status" className={s.verdict}>
            {/* Keyed so each new answer fades in. */}
            <div key={refused ?? verdict}>
              <h3>{refused ? t.fullTitle : answer[0]}</h3>
              <p>{refused ? t.full(t.tasks[refused][0], pointsOf([refused]), SPRINT - used) : answer[1]}</p>
            </div>
          </div>
          <p className={s.sprintFoot}>
            <span>{t.note}</span>
            {picked.length > 0 && <button type="button" onClick={() => { setPicked([]); setRefused(null); }}>{t.again}</button>}
          </p>
        </div>
      </div>
    </section>
  );
}
