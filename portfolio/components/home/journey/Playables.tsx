"use client";

import { useEffect, useRef, useState } from "react";
import type { JourneyCopy, SpecCase } from "./journeyCopy";
import { FIRST_VERSION, LAST_WEEK, SLOTS, SPOKEN_SLOT, WEEK, WEIGHTS, judgeWeek, misread, nextStage, publish, type RuleVersion, type ShipmentStage } from "./rules";
import { signal } from "./signals";
import s from "./journey.module.css";

// The three rules as plain HTML controls. They work with a keyboard and without WebGL;
// the models only follow along.

export type RuleProps = { c: JourneyCopy; /** Tells the page which requirement just ran. */ onCase: (name: SpecCase) => void };

const played = (label: string) => ({ "data-analytics-event": "product_rule_played", "data-analytics-label": label });

export function ShipmentRule({ c, onCase }: RuleProps) {
  const [stage, setStage] = useState<ShipmentStage>("missing");
  const [tried, setTried] = useState<string | null>(null); // a digit that was right all along
  const answer = useRef<HTMLDivElement>(null);
  const t = c.shipment, step = t.steps[stage];
  const review = stage === "review" || stage === "open";
  const states = [
    { text: t.have, warn: false },
    { text: stage === "missing" ? t.have : review ? t.check : t.checked, warn: review },
    { text: stage === "missing" ? t.missing : t.have, warn: stage === "missing" },
  ];
  const advance = () => {
    const next = nextStage(stage);
    setStage(next);
    setTried(null);
    onCase(next);
    signal({ shipment: next });
    // The button or the digits just pressed go away: the keyboard continues from the answer.
    if (next === "open" || next === "clear") answer.current?.focus({ preventScroll: true });
  };
  return (
    <div className={s.rule}>
      <h3>{c.tryIt}</h3>
      <ul className={s.papers}>
        {t.papers.map((paper, i) => (
          <li key={paper} data-warn={states[i].warn}><span>{paper}</span><span>{states[i].text}</span></li>
        ))}
      </ul>
      <div ref={answer} tabIndex={-1} className={s.answer}><Answer status={step.status} body={tried ? t.same(tried) : step.body} /></div>
      {stage === "open" ? (
        <div className={s.compare}>
          <span>{t.paper}</span><strong>{[...String(WEIGHTS.grossPaper)].map((d, i) => <span key={i}>{d}</span>)}</strong><span>kg</span>
          <span id="ai-read">{t.read}</span>
          <div role="group" aria-labelledby="ai-read">
            {[...String(WEIGHTS.grossRead)].map((d, i) => (
              <button
                key={i}
                type="button"
                aria-label={t.digit(d)}
                onClick={() => (i === misread() ? advance() : setTried(d))}
                {...played("Smart-Logi")}
              >
                {d}
              </button>
            ))}
          </div>
          <span>kg</span>
        </div>
      ) : (
        <button type="button" onClick={advance} className={s.primary} {...played("Smart-Logi")}>{step.action}</button>
      )}
    </div>
  );
}

export function WeekRule({ c, onCase }: RuleProps) {
  const [days, setDays] = useState([true, true, true, false, false, false, false]);
  const [minutes, setMinutes] = useState(35);
  const [rule, setRule] = useState<RuleVersion>(FIRST_VERSION);
  const t = c.week, result = judgeWeek(days, minutes, rule.need);
  const apply = (nextDays: boolean[], nextMinutes: number, nextRule = rule) => {
    setDays(nextDays);
    setMinutes(nextMinutes);
    setRule(nextRule);
    const { counted, pass } = judgeWeek(nextDays, nextMinutes, nextRule.need);
    onCase(nextRule !== rule ? "version" : pass ? "pass" : nextMinutes < WEEK.minutes && nextDays.some(Boolean) ? "short" : "fail");
    signal({ counted, pass });
  };
  const short = minutes < WEEK.minutes;
  return (
    <div className={s.rule}>
      <h3>{c.tryIt}</h3>
      <div className={s.week}>
        {t.days.map((day, i) => (
          <button
            key={day}
            type="button"
            aria-pressed={days[i]}
            aria-label={`${t.dayNames[i]}, ${!days[i] ? t.off : short ? t.short : t.counted}`}
            data-counted={result.counted[i]}
            onClick={() => apply(days.map((on, j) => (j === i ? !on : on)), minutes)}
            {...played("StravaOps")}
          >
            {day}
          </button>
        ))}
      </div>
      <label className={s.minutes}>
        <span>{t.minutes}</span>
        <output>{minutes} {t.unit}</output>
        <input type="range" min={5} max={60} step={5} value={minutes} aria-valuetext={`${minutes} ${t.unit}`} onChange={(e) => apply(days, Number(e.target.value))} />
      </label>
      <div role="group" aria-label={t.ruleLabel} className={s.version}>
        <span>{t.need(rule.need)}<small>{t.version(rule.version)}</small></span>
        {[-1, 1].map((step) => (
          <button key={step} type="button" aria-label={step < 0 ? t.easier : t.harder} aria-disabled={publish(rule, rule.need + step) === rule} onClick={() => { const next = publish(rule, rule.need + step); if (next !== rule) apply(days, minutes, next); }} {...played("StravaOps version")}>
            {step < 0 ? "−" : "+"}
          </button>
        ))}
      </div>
      <Answer
        status={result.pass ? t.pass : t.fail(result.missing)}
        note={rule.version > 1 ? t.lastWeek(LAST_WEEK.active, LAST_WEEK.judgedBy.version) : undefined}
        body={result.pass ? t.passBody(result.active) : short && days.some(Boolean) ? t.tooShort : t.failBody}
      />
    </div>
  );
}

export function SlotRule({ c, onCase }: RuleProps) {
  const [slot, setSlot] = useState<number | null>(null);
  const [said, setSaid] = useState<number | null>(null); // words shown so far, null when not speaking
  const timer = useRef(0);
  const t = c.slots, words = t.phrase.split(" ");
  useEffect(() => () => window.clearInterval(timer.current), []);

  const pick = (index: number) => {
    window.clearInterval(timer.current);
    setSaid(null);
    setSlot(index);
    onCase(SLOTS[index].kind);
    signal({ slot: index, speaking: false });
  };
  const speak = () => {
    window.clearInterval(timer.current);
    setSlot(null);
    onCase("pick");
    signal({ slot: null, speaking: true });
    let shown = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? words.length : 0;
    setSaid(shown);
    timer.current = window.setInterval(() => {
      if (++shown <= words.length) return setSaid(shown);
      window.clearInterval(timer.current);
      setSlot(SPOKEN_SLOT);
      onCase(SLOTS[SPOKEN_SLOT].kind);
      signal({ slot: SPOKEN_SLOT, speaking: false });
    }, 230);
  };

  const chosen = slot === null ? null : SLOTS[slot];
  const answer = chosen && t.answer[chosen.kind];
  return (
    <div className={s.rule}>
      <h3>{c.tryIt}</h3>
      <div role="group" aria-label={t.group} className={s.slots}>
        {SLOTS.map(({ time, kind }, i) => (
          <button key={time} type="button" data-kind={kind} aria-pressed={slot === i} aria-label={`${time}, ${t.kinds[kind]}`} onClick={() => pick(i)} {...played("ICare")}>
            {time}
          </button>
        ))}
      </div>
      <button type="button" className={s.speak} onClick={speak} {...played("ICare voice")}>
        <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="currentColor" d="M12 15a3.5 3.5 0 0 0 3.5-3.5v-5a3.5 3.5 0 1 0-7 0v5A3.5 3.5 0 0 0 12 15Zm6.5-3.5a1 1 0 1 0-2 0 4.5 4.5 0 0 1-9 0 1 1 0 1 0-2 0 6.5 6.5 0 0 0 5.500 6.400V20.5a1 1 0 1 0 2 0v-2.600a6.5 6.5 0 0 0 5.500-6.400Z" /></svg>
        {t.speak}
      </button>
      <Answer
        status={answer ? answer.status(chosen.time) : said !== null ? t.speaking : t.start}
        body={answer ? answer.body : said !== null ? "" : t.startBody}
        quote={said !== null ? words.slice(0, said).join(" ") : undefined}
      />
    </div>
  );
}

function Answer({ status, body, note, quote }: { status: string; body: string; note?: string; quote?: string }) {
  return (
    <div className={s.result}>
      {quote !== undefined && <p className={s.quote} aria-hidden="true">{quote || "\u00a0"}</p>}
      <div aria-live="polite">
        <p><strong>{status}</strong></p>
        {body && <p>{body}</p>}
        {note && <p className={s.lastWeek}>{note}</p>}
      </div>
    </div>
  );
}
