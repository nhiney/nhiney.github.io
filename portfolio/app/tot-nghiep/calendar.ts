import type { GraduationEvent } from "./event";

const TIME_ZONE = "Asia/Ho_Chi_Minh";

const utc = (date: Date) => date.toISOString().replace(/[-:]|\.\d{3}/g, "");
const escapeText = (text: string) => text.replace(/[\\;,]/g, "\\$&").replace(/\r?\n/g, "\\n");
const title = (event: GraduationEvent) => `Lễ tốt nghiệp của ${event.name}`;
const place = (event: GraduationEvent) => [event.hall, event.school, event.address].filter(Boolean).join(", ");

// RFC 5545 caps a line at 75 bytes, and a Vietnamese letter can take three.
function fold(line: string) {
  const encoder = new TextEncoder();
  let out = "";
  let bytes = 0;
  for (const char of line) {
    const size = encoder.encode(char).length;
    if (bytes + size > 74) {
      out += "\r\n ";
      bytes = 1;
    }
    out += char;
    bytes += size;
  }
  return out;
}

/** Calendar file for the ceremony, or null while the date is not set. */
export function buildIcs(event: GraduationEvent, pageUrl: string, now = new Date()) {
  if (!event.start || !event.end) return null;
  return (
    [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Yen Nhi//Graduation//VI",
      "CALSCALE:GREGORIAN",
      "METHOD:PUBLISH",
      "BEGIN:VEVENT",
      `UID:graduation-${utc(new Date(event.start))}@startup.id.vn`,
      `DTSTAMP:${utc(now)}`,
      `DTSTART:${utc(new Date(event.start))}`,
      `DTEND:${utc(new Date(event.end))}`,
      `SUMMARY:${escapeText(title(event))}`,
      `LOCATION:${escapeText(place(event))}`,
      `URL:${pageUrl}`,
      "BEGIN:VALARM",
      "ACTION:DISPLAY",
      `DESCRIPTION:${escapeText(title(event))}`,
      "TRIGGER:-P1D",
      "END:VALARM",
      "END:VEVENT",
      "END:VCALENDAR",
    ]
      .map(fold)
      .join("\r\n") + "\r\n"
  );
}

export function googleCalendarUrl(event: GraduationEvent, pageUrl: string) {
  if (!event.start || !event.end) return null;
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: title(event),
    dates: `${utc(new Date(event.start))}/${utc(new Date(event.end))}`,
    location: place(event),
    details: pageUrl,
  });
  return `https://calendar.google.com/calendar/render?${params}`;
}

/** Date and hours as Vietnamese text, always in Vietnam time. */
export function describeWhen(event: GraduationEvent) {
  if (!event.start) return null;
  const start = new Date(event.start);
  const hour = (date: Date) =>
    date.toLocaleTimeString("vi-VN", { timeZone: TIME_ZONE, hour: "2-digit", minute: "2-digit", hour12: false });
  const part = (options: Intl.DateTimeFormatOptions) => start.toLocaleDateString("vi-VN", { timeZone: TIME_ZONE, ...options });
  return {
    weekday: part({ weekday: "long" }),
    date: part({ day: "2-digit", month: "2-digit", year: "numeric" }),
    hours: event.end ? `${hour(start)} – ${hour(new Date(event.end))}` : hour(start),
  };
}

/** The longest name every design has room for. */
export const GUEST_MAX = 24;

/** The guest's name as typed into the link, made safe to print; "" when there is none. */
export function guestName(raw: string | null) {
  const clean = (raw ?? "").normalize("NFC").replace(/[\p{C}\s]+/gu, " ").trim();
  return [...clean].slice(0, GUEST_MAX).join("").trim();
}

/** Every word on the card, in one place for the printed card, the HTML card and screen readers. */
export function cardWords(event: GraduationEvent) {
  const when = describeWhen(event);
  const now = Date.now();
  const who = event.guest || "mọi người";
  const message =
    event.start && event.end && now >= Date.parse(event.end)
      ? `Buổi lễ đã xong. Cảm ơn ${who} đã chung vui cùng Nhi.`
      : event.start && now >= Date.parse(event.start)
        ? `Buổi lễ đang diễn ra, Nhi chờ ${who} ở trường nhé!`
        : // Shorter with a name in it, so the line stays about as long and every design keeps its layout.
          event.guest
          ? `Mời ${who} đến chung vui và chụp ảnh cùng Nhi nhé!`
          : "Mời mọi người đến chung vui và chụp cùng Nhi vài tấm ảnh nhé!";
  const [street, ward, city] = event.address.split(", ");
  const facts: [string, string][] = [
    [when?.weekday ?? "Thời gian dự kiến", when?.date ?? event.month],
    [when ? "Lúc" : "Giờ", when?.hours ?? event.hours],
    [event.hall || "Trường HUIT", street],
  ];
  return { who, message, facts, street, ward, city, note: event.note || "Gần đó còn cơ sở 3, mọi người nhớ tìm đúng số 140 nhé." };
}

/** Time left until the ceremony; null once it has started. */
export function timeLeft(startIso: string, now: number) {
  const ms = new Date(startIso).getTime() - now;
  if (!(ms > 0)) return null;
  const s = Math.floor(ms / 1000);
  return { days: Math.floor(s / 86400), hours: Math.floor(s / 3600) % 24, minutes: Math.floor(s / 60) % 60, seconds: s % 60 };
}
