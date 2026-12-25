// Run: node --test scripts/journey-rules.test.mjs
import assert from "node:assert/strict";
import test from "node:test";
import { BACKLOG, DRAFT, SPRINT, fits, pointsOf, reviewSprint, FIRST_VERSION, LAST_WEEK, SLOTS, SPOKEN_SLOT, WEEK, WEIGHTS, canBook, judgeWeek, misread, nextStage, publish } from "../components/home/journey/rules.ts";

const days = (n) => Array.from({ length: 7 }, (_, i) => i < n);

test("a week passes at four days of 30 minutes, not before", () => {
  assert.equal(judgeWeek(days(4), 30).pass, true);
  assert.deepEqual({ ...judgeWeek(days(3), 30), counted: null }, { counted: null, active: 3, pass: false, missing: 1, penalty: WEEK.penalty });
  assert.equal(judgeWeek(days(7), 29).active, 0);
  assert.equal(judgeWeek(days(7), 45).penalty, 0);
});

test("a new rule version changes this week and leaves last week alone", () => {
  const second = publish(FIRST_VERSION, 3);
  assert.deepEqual(second, { version: 2, need: 3 });
  assert.equal(judgeWeek(days(3), 30, second.need).pass, true);
  assert.equal(judgeWeek(days(3), 30, publish(second, 5).need).missing, 2);
  assert.ok(LAST_WEEK.active < LAST_WEEK.judgedBy.need);
  assert.equal(LAST_WEEK.judgedBy.version, 1);
  for (const need of [0, 8, 3]) assert.equal(publish(second, need), second);
});

test("a shipment goes from missing to clear only through review and a person", () => {
  const path = ["missing"];
  while (path.at(-1) !== "clear") path.push(nextStage(path.at(-1)));
  assert.deepEqual(path, ["missing", "review", "open", "clear"]);
  assert.equal(misread(), 1);
  assert.equal(misread(4685, 4685), -1);
  assert.ok(WEIGHTS.net > WEIGHTS.grossRead && WEIGHTS.net < WEIGHTS.grossPaper);
});

test("only free times can be booked, and the spoken request asks for a free one", () => {
  SLOTS.forEach((slot, i) => assert.equal(canBook(i), slot.kind === "free"));
  assert.ok(canBook(SPOKEN_SLOT));
  assert.equal(canBook(99), false);
});

test("a sprint is judged by its worst gap, and the good one fits exactly", () => {
  assert.equal(reviewSprint([]), "empty");
  assert.equal(reviewSprint(["clash", "voice"]), "nobody");
  assert.equal(reviewSprint(["booking", "voice"]), "clash");
  assert.equal(reviewSprint(["booking", "clash", "news"]), "left");
  assert.equal(reviewSprint(["booking", "clash", "voice"]), "ready");
  assert.equal(pointsOf(["booking", "clash", "voice"]), SPRINT);
  for (const { id } of BACKLOG.filter((t) => !["booking", "clash", "voice"].includes(t.id))) assert.equal(fits(["booking", "clash", "voice"], id), false);
});

test("the draft sprint starts bookable but open to a clash, and the fix does not fit without a swap", () => {
  assert.equal(reviewSprint(DRAFT), "clash");
  assert.equal(fits(DRAFT, "clash"), false);
});
