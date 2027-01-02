import { buildIcs } from "./calendar";
import type { GraduationEvent } from "./event";

export const PAGE_URL = "https://startup.id.vn/tot-nghiep/";

export const directions = (to: string) => `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(to)}`;

export function downloadIcs(event: GraduationEvent) {
  const ics = buildIcs(event, PAGE_URL);
  if (!ics) return;
  const url = URL.createObjectURL(new Blob([ics], { type: "text/calendar;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = "le-tot-nghiep-yen-nhi.ics";
  a.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
}
