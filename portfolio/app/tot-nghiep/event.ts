import { ALBUM, type Shot } from "./album";

// Everything about the ceremony lives here. Leave a value null/"" while it is
// unknown: the page then says so and hides what depends on it.
export interface GraduationEvent {
  name: string;
  school: string;
  major: string;
  /** ISO 8601 with the +07:00 offset, e.g. "2027-04-20T08:00:00+07:00". */
  start: string | null;
  end: string | null;
  /** Both shown while the exact day is still open. */
  month: string;
  hours: string;
  /** Hall or room, e.g. "Hội trường C". */
  hall: string;
  address: string;
  at: string;
  /** One short line on the map side once known: which gate, where to park. */
  note: string;
  /** Photos of the day; empty until there are some. */
  album: Shot[];
  /** Who this copy is for, from `?gui=`. Without it the card speaks to everyone. */
  guest?: string;
}

export const EVENT: GraduationEvent = {
  name: "Nguyễn Thị Yến Nhi",
  school: "Trường Đại học Công Thương TP.HCM",
  major: "Kỹ thuật Phần mềm",
  start: null,
  end: null,
  month: "Tháng 4 năm 2027",
  hours: "08:00–11:30",
  hall: "",
  address: "140 Lê Trọng Tấn, P. Tây Thạnh, TP.HCM",
  at: "10.80692,106.628681",
  note: "",
  album: ALBUM,
};
