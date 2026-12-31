import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { alarmSamples } from "../app/alarm.js";

test("the alarm loop is one bell strike at full volume, then three seconds of silence", () => {
  const rate = 48000, samples = alarmSamples(rate);
  const peak = samples.reduce((highest, sample) => Math.max(highest, Math.abs(sample)), 0);
  assert.ok(peak > 0.99 && peak <= 1);
  assert.equal(samples.length, Math.round(4.6 * rate));
  assert.ok(samples.slice(-3 * rate).every(sample => sample === 0));
});

test("the alarm is available offline", () => {
  assert.match(readFileSync(new URL("../sw.js", import.meta.url), "utf8"), /"app\/alarm\.js"/);
});
