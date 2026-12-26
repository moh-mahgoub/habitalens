import test from "node:test";
import assert from "node:assert/strict";
import { analyzeWind, windSummary } from "./wind.js";
test("Meteorological bearings, calm hours, missing observations and seasonal subset", () => {
  const rows = [
    [12, 4, 355],
    [1, 2, 10],
    [2, 0, null],
    [2, null, 20],
    [3, 9, 180],
    [1, 4, 360],
    [1, 2, 90],
  ];
  const winter = analyzeWind(rows, 0, [12, 1, 2]);
  assert.equal(winter.count, 5);
  assert.equal(winter.front, 3);
  assert.deepEqual(winter.speeds, [1, 2, 2, 0]);
  assert.deepEqual(winter.dominant, [0]);
  assert.equal(analyzeWind(rows, 180).front, 1);
  assert.equal(windSummary(0, 0, 0, false), "Unavailable");
});
