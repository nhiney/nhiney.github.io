import { guestName } from "./calendar";
import { album } from "./album";
import type { GraduationEvent } from "./event";

/**
 * What the link adds: `?gui=cô Lan` names the guest; `?ngay=2027-04-20` tries out a date, to see the countdown and
 * calendar before the real day is known; `?album=thu` tries out the album.
 */
export function fromLink(known: GraduationEvent): GraduationEvent {
  const link = new URLSearchParams(window.location.search);
  const event = { ...known, guest: guestName(link.get("gui")), album: album(link.get("album") === "thu") };
  const day = link.get("ngay");
  if (event.start || !day || !/^\d{4}-\d{2}-\d{2}$/.test(day) || Number.isNaN(Date.parse(day))) return event;
  return { ...event, start: `${day}T08:00:00+07:00`, end: `${day}T11:30:00+07:00` };
}
