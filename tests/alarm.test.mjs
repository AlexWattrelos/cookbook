import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { alarmSamples } from "../app/alarm.js";

test("the alarm loop plays at full volume and ends on a silence", () => {
  const samples = alarmSamples(48000);
  assert.equal(Math.max(...samples), 1);
  assert.equal(Math.min(...samples), -1);
  assert.ok(samples.filter(sample => sample !== 0).length > samples.length / 3);
  assert.ok(samples.slice(-9600).every(sample => sample === 0));
});

test("the alarm is available offline", () => {
  assert.match(readFileSync(new URL("../sw.js", import.meta.url), "utf8"), /"app\/alarm\.js"/);
});
