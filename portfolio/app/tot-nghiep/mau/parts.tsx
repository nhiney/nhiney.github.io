"use client";

import { useState, type ReactNode } from "react";
import { cardWords, describeWhen, googleCalendarUrl } from "../calendar";
import { PLAN, STREET_NAMES } from "../campusPlan";
import type { GraduationEvent } from "../event";
import { directions, downloadIcs, PAGE_URL } from "../links";
import s from "./parts.module.css";

// What every printed design shares: the words, the three actions and the street plan. Each design brings its own look.

export const SHORT = "HUIT";

export type Invite = ReturnType<typeof invite>;

export function invite(event: GraduationEvent) {
  const when = describeWhen(event);
  const words = cardWords(event);
  return {
    ...words,
    event,
    dated: Boolean(when),
    weekday: when?.weekday ?? null,
    date: when?.date ?? event.month,
    hours: when?.hours ?? event.hours,
    where: `${event.school}, ${event.address}`,
    google: googleCalendarUrl(event, PAGE_URL),
  };
}

/** Day, month and year as numbers once the date is set. */
export function dayParts(v: Invite) {
  const [day, month, year] = v.dated ? v.date.split("/") : [null, ...(v.event.month.match(/\d+/g) ?? ["", ""])];
  return { day, month: String(Number(month)), year };
}

/** `mode` is a Google Maps travel mode; without it, Maps uses the reader's own. */
export function MapsLink({ invite: v, className, mode, children = "Mở Google Maps" }: { invite: Invite; className?: string; mode?: "two-wheeler" | "driving" | "transit"; children?: ReactNode }) {
  return (
    <a className={className} href={directions(v.where) + (mode ? `&travelmode=${mode}` : "")} target="_blank" rel="noopener">
      {children}
    </a>
  );
}

/** The label says what happened, so nothing moves on the page. */
export function CopyAddress({ invite: v, className }: { invite: Invite; className?: string }) {
  const [done, setDone] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(v.where);
      setDone(true);
      window.setTimeout(() => setDone(false), 2400);
    } catch {
      window.prompt("Máy chưa cho chép tự động. Mọi người chép địa chỉ ở đây nhé:", v.where);
    }
  };
  return (
    <button type="button" className={className} onClick={copy} data-extra aria-live="polite">
      {done ? "Đã chép địa chỉ" : "Copy địa chỉ"}
    </button>
  );
}

/** Shown only once the day is set. */
export function CalendarButton({ invite: v, className }: { invite: Invite; className?: string }) {
  if (!v.google) return null;
  return (
    <button type="button" className={className} onClick={() => downloadIcs(v.event)} data-extra>
      Thêm vào Lịch
    </button>
  );
}

const ROADS = ["lanes", "streets", "main"] as const;

/**
 * The streets round the school, traced from OpenStreetMap. Colours come from the design:
 * --map-ground, --map-road, --map-block, --map-campus, --map-ink, --map-on-campus.
 * `view` crops it; the default frames the campus with its three street names.
 */
export function RouteMap({ className, view = "380 62 460 466", id }: { className?: string; view?: string; id: string }) {
  return (
    <svg className={`${s.map} ${className ?? ""}`} viewBox={view} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <rect x="-200" y="-200" width={PLAN.width + 400} height={PLAN.height + 400} className={s.ground} />
      {ROADS.map((kind) => <path key={kind} className={`${s.road} ${s[kind]}`} d={PLAN[kind]} pathLength={1} />)}
      <path className={s.other} d={PLAN.otherCampus} />
      <path className={s.block} d={PLAN.buildings} />
      <path className={s.campus} d={PLAN.campus} />
      <text className={s.campusName} x="601" y="330" textAnchor="middle">{SHORT}</text>
      <text className={s.campusNumber} x="601" y="352" textAnchor="middle">số 140</text>
      <text x="720" y="128" textAnchor="middle">Cơ sở 3</text>
      {STREET_NAMES.map(({ name, d, main }, i) => (
        <g key={name} className={main ? `${s.streetName} ${s.streetMain}` : s.streetName}>
          <path id={`${id}-pho-${i}`} d={d} fill="none" />
          <text dy="0.35em">
            <textPath href={`#${id}-pho-${i}`} startOffset="50%" textAnchor="middle">{name}</textPath>
          </text>
        </g>
      ))}
    </svg>
  );
}

/** The licence asks for this line wherever the plan is shown. */
export function MapCredit({ className }: { className?: string }) {
  return (
    <small className={className}>
      Bản đồ ©{" "}
      <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap contributors</a>
    </small>
  );
}
