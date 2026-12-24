// The three product rules a visitor can try. Pure logic: the HTML controls and the
// 3D models both read it, and scripts/journey-rules.test.mjs checks it.

// Smart-Logi. Figures from its sample-data demo: the paper says 4,685 kg gross, the AI read 4,085.
export type ShipmentStage = "missing" | "review" | "open" | "clear";
export const WEIGHTS = { net: 4160, grossRead: 4085, grossPaper: 4685 } as const;
const NEXT: Record<ShipmentStage, ShipmentStage> = { missing: "review", review: "open", open: "clear", clear: "missing" };
export const nextStage = (stage: ShipmentStage) => NEXT[stage];

// StravaOps. A day counts from 30 minutes; four such days pass the week, otherwise the fund gets 100,000 VND.
export const WEEK = { minutes: 30, days: 4, penalty: 100_000 } as const;
export function judgeWeek(days: readonly boolean[], minutes: number) {
  const counted = days.map((on) => on && minutes >= WEEK.minutes);
  const active = counted.filter(Boolean).length;
  const pass = active >= WEEK.days;
  return { counted, active, pass, missing: Math.max(0, WEEK.days - active), penalty: pass ? 0 : WEEK.penalty };
}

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
