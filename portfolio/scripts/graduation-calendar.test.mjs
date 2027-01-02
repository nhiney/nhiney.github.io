import assert from "node:assert/strict";
import test from "node:test";
import { buildIcs, cardWords, describeWhen, googleCalendarUrl, GUEST_MAX, guestName, timeLeft } from "../app/tot-nghiep/calendar.ts";

const event = {
  name: "Nguyễn Thị Yến Nhi",
  school: "Trường Đại học Công Thương TP.HCM",
  major: "Kỹ thuật Phần mềm",
  start: "2027-04-20T08:00:00+07:00",
  end: "2027-04-20T11:30:00+07:00",
  hall: "Hội trường C",
  address: "140 Lê Trọng Tấn, Phường Tây Thạnh, TP.HCM",
  at: "10.8,106.6",
  hours: "",
  parking: [],
};
const url = "https://startup.id.vn/tot-nghiep/";

test("calendar file holds the ceremony in UTC, folded and escaped", () => {
  const ics = buildIcs(event, url, new Date("2027-01-01T00:00:00Z"));
  assert.match(ics, /DTSTART:20270420T010000Z\r\n/);
  assert.match(ics, /DTEND:20270420T043000Z\r\n/);
  for (const line of ics.split("\r\n")) assert.ok(Buffer.byteLength(line) <= 75, line);
  const unfolded = ics.replace(/\r\n /g, "");
  assert.ok(unfolded.includes("LOCATION:Hội trường C\\, Trường Đại học Công Thương TP.HCM\\, 140 Lê Trọng Tấn\\, Phường Tây Thạnh\\, TP.HCM"));
});

test("nothing is offered while the date is unknown", () => {
  const pending = { ...event, start: null, end: null };
  assert.equal(buildIcs(pending, url), null);
  assert.equal(googleCalendarUrl(pending, url), null);
  assert.equal(describeWhen(pending), null);
});

test("dates read in Vietnam time", () => {
  const when = describeWhen(event);
  assert.equal(when.date, "20/04/2027");
  assert.equal(when.hours, "08:00 – 11:30");
});

test("countdown stops at the start", () => {
  const start = new Date(event.start).getTime();
  assert.deepEqual(timeLeft(event.start, start - 90061000), { days: 1, hours: 1, minutes: 1, seconds: 1 });
  assert.equal(timeLeft(event.start, start), null);
});

test("a guest's name from the link is cleaned, cut to length and printed in the message", () => {
  assert.equal(guestName(null), "");
  assert.equal(guestName("  \n "), "");
  assert.equal(guestName(" cô\u200b  Lan\n"), "cô Lan");
  assert.equal([...guestName("Ạ".repeat(60))].length, GUEST_MAX);
  const pending = { ...event, start: null, end: null };
  assert.match(cardWords(pending).message, /^Mời mọi người đến/);
  assert.match(cardWords({ ...pending, guest: "cô Lan" }).message, /^Mời cô Lan đến/);
});
