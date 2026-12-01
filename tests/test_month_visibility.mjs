import assert from "node:assert/strict";
import test from "node:test";

import { monthOrdinal, removeExpiredMonthRows } from "../site/month-visibility.mjs";

function month(name, firstBlockStart) {
  return { month: name, firstBlockStart };
}

const entries = [
  month("August 2026", "2026-08-17T08:00:00-04:00"),
  month("September 2026", "2026-09-07T08:00:00-04:00"),
  month("October 2026", "2026-10-05T08:00:00-04:00"),
  month("November 2026", "2026-11-02T08:00:00-05:00"),
  month("December 2026", "2026-12-07T08:00:00-05:00"),
  month("January 2027", "2027-01-04T08:00:00-05:00"),
];

test("removes August through October once December begins", () => {
  const visible = removeExpiredMonthRows(entries, new Date("2026-12-01T12:00:00-05:00"));
  assert.deepEqual(visible.map((entry) => entry.month), ["November 2026", "December 2026", "January 2027"]);
});

test("keeps the first row through November", () => {
  const visible = removeExpiredMonthRows(entries, new Date("2026-11-30T23:59:59-05:00"));
  assert.deepEqual(visible.map((entry) => entry.month), entries.map((entry) => entry.month));
});

test("removes a row whenever its final month is two months behind", () => {
  const extended = [
    ...entries,
    month("February 2027", "2027-02-01T08:00:00-05:00"),
    month("March 2027", "2027-03-01T08:00:00-05:00"),
    month("April 2027", "2027-04-05T08:00:00-04:00"),
  ];
  const visible = removeExpiredMonthRows(extended, new Date("2027-03-01T12:00:00-05:00"));
  assert.deepEqual(visible.map((entry) => entry.month), ["February 2027", "March 2027", "April 2027"]);
});

test("calculates month boundaries in Eastern Time", () => {
  assert.equal(monthOrdinal("2026-12-01T04:30:00Z"), monthOrdinal("2026-11-30T23:30:00-05:00"));
});
