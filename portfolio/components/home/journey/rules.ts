// The product rules a visitor can try. Pure logic, used by the controls
// and checked by scripts/journey-rules.test.mjs.

// Smart-Logi. Figures from its sample-data demo: the paper says 4,685 kg gross, the AI read 4,085.
export type ShipmentStage = "missing" | "review" | "open" | "clear";
export const WEIGHTS = { net: 4160, grossRead: 4085, grossPaper: 4685 } as const;
const NEXT: Record<ShipmentStage, ShipmentStage> = { missing: "review", review: "open", open: "clear", clear: "missing" };
export const nextStage = (stage: ShipmentStage) => NEXT[stage];
/** Where the AI's reading and the paper part ways: the one digit a person has to catch. */
export const misread = (read: number = WEIGHTS.grossRead, paper: number = WEIGHTS.grossPaper) =>
  [...String(read)].findIndex((digit, i) => digit !== String(paper)[i]);

// StravaOps. A day counts from 30 minutes; four such days pass the week, otherwise the fund gets 100,000 VND.
export const WEEK = { minutes: 30, days: 4, penalty: 100_000 } as const;
/** `need` is the number of days the club's current rule version asks for. */
export function judgeWeek(days: readonly boolean[], minutes: number, need: number = WEEK.days) {
  const counted = days.map((on) => on && minutes >= WEEK.minutes);
  const active = counted.filter(Boolean).length;
  const pass = active >= need;
  return { counted, active, pass, missing: Math.max(0, need - active), penalty: pass ? 0 : WEEK.penalty };
}

// Every published change is a new version. A finished week keeps the version it was judged by.
export type RuleVersion = { version: number; need: number };
export const FIRST_VERSION: RuleVersion = { version: 1, need: WEEK.days };
export const publish = (rule: RuleVersion, need: number): RuleVersion =>
  need < 1 || need > 7 || need === rule.need ? rule : { version: rule.version + 1, need };
/** Sample: last week ended with three active days, under the first version. */
export const LAST_WEEK = { active: 3, judgedBy: FIRST_VERSION } as const;

// ICare. The morning shown on the real booking screen (public/projects/icare-time-*.webp).
export type SlotKind = "free" | "taken" | "own";
export const SLOTS: readonly { time: string; kind: SlotKind }[] = [
  { time: "08:00", kind: "free" },
  { time: "08:30", kind: "taken" },
  { time: "09:00", kind: "free" },
  { time: "09:30", kind: "own" },
  { time: "10:00", kind: "free" },
  { time: "10:30", kind: "free" },
  { time: "11:00", kind: "taken" },
  { time: "13:30", kind: "free" },
];
/** The slot the sample spoken request asks for. */
export const SPOKEN_SLOT = 2;
/** Only a free time can be booked; the other two answer with a reason. */
export const canBook = (index: number) => SLOTS[index]?.kind === "free";

// A planning exercise around a clinic booking app. The points are sample numbers.
export type TaskId = "map" | "booking" | "news" | "voice" | "reminder" | "clash";
export const SPRINT = 10;
export const BACKLOG: readonly { id: TaskId; points: number }[] = [
  { id: "map", points: 3 },
  { id: "booking", points: 4 },
  { id: "news", points: 2 },
  { id: "voice", points: 3 },
  { id: "reminder", points: 2 },
  { id: "clash", points: 3 },
];
/** The sprint the visitor starts from: bookable, but two people can take the same time. */
export const DRAFT: TaskId[] = ["map", "booking", "news"];
export const pointsOf = (ids: readonly TaskId[]) => BACKLOG.reduce((sum, task) => sum + (ids.includes(task.id) ? task.points : 0), 0);
export const fits = (ids: readonly TaskId[], id: TaskId) => pointsOf([...ids, id]) <= SPRINT;
export type Verdict = "empty" | "nobody" | "clash" | "left" | "ready";
/** The most serious thing still wrong for the people waiting; "ready" when nothing is. */
export function reviewSprint(ids: readonly TaskId[]): Verdict {
  if (!ids.length) return "empty";
  if (!ids.includes("booking")) return "nobody";
  if (!ids.includes("clash")) return "clash";
  return ids.includes("voice") ? "ready" : "left";
}
