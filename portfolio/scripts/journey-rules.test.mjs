// Run: node --test scripts/journey-rules.test.mjs
import assert from "node:assert/strict";
import test from "node:test";
import { SLOTS, SPOKEN_SLOT, WEEK, WEIGHTS, canBook, judgeWeek, nextStage } from "../components/home/journey/rules.ts";

const days = (n) => Array.from({ length: 7 }, (_, i) => i < n);

test("a week passes at four days of 30 minutes, not before", () => {
  assert.equal(judgeWeek(days(4), 30).pass, true);
  assert.deepEqual({ ...judgeWeek(days(3), 30), counted: null }, { counted: null, active: 3, pass: false, missing: 1, penalty: WEEK.penalty });
  assert.equal(judgeWeek(days(7), 29).active, 0);
  assert.equal(judgeWeek(days(7), 45).penalty, 0);
});

test("a shipment goes from missing to clear only through review and a person", () => {
  const path = ["missing"];
  while (path.at(-1) !== "clear") path.push(nextStage(path.at(-1)));
  assert.deepEqual(path, ["missing", "review", "open", "clear"]);
  assert.ok(WEIGHTS.net > WEIGHTS.grossRead && WEIGHTS.net < WEIGHTS.grossPaper);
});

test("only free times can be booked, and the spoken request asks for a free one", () => {
  SLOTS.forEach((slot, i) => assert.equal(canBook(i), slot.kind === "free"));
  assert.ok(canBook(SPOKEN_SLOT));
  assert.equal(canBook(99), false);
});
