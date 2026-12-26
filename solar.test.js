import test from "node:test";
import assert from "node:assert/strict";
import { day, geometry, position, norm } from "./solar.js";
import { cameraAxis, facadeFromCamera } from "./camera.js";

const base = {
  face: 180,
  blocks: [],
  clear: 2,
  shade: 0,
  height: 1,
  lat: 40.71,
  lon: -74,
  zone: "America/New_York",
};
test("NREL SPA reference example at 2003-10-17 12:30:30 MST", () => {
  // Reda & Andreas NREL/TP-560-34302 Appendix A.5. Allow simpler orbital model and refraction differences.
  const sun = position(
    Date.parse("2003-10-17T19:30:30Z"),
    39.742476,
    -105.1786,
  );
  assert.ok(Math.abs(sun.az - 194.34024) < 0.5);
  assert.ok(Math.abs(sun.alt - (90 - 50.11162)) < 0.2);
});
test("Civil days include repeats and omit skipped clock hours", () => {
  const spring = day("2025-03-09", base).path,
    fall = day("2025-11-02", base).path;
  assert.equal(spring.length, 23 * 12);
  assert.equal(fall.length, 25 * 12);
  assert.equal(
    spring.some((p) => p.time === "02:30"),
    false,
  );
  assert.equal(fall.filter((p) => p.time === "01:30").length, 2);
  assert.throws(() => day("2025-01-01", { ...base, zone: "Missing/Zone" }));
});
test("Southern and northern seasonal reversal and exposure bounds", () => {
  for (const place of [
    base,
    { ...base, lat: -33.87, lon: 151.21, zone: "Australia/Sydney", face: 0 },
  ]) {
    const june = day("2025-06-21", place),
      dec = day("2025-12-21", place);
    assert.equal(june.light > dec.light, place.lat > 0);
    for (const d of [june, dec]) {
      assert.ok(d.rise && d.set && d.noon.alt > 0);
      assert.ok(d.total > 0 && d.total <= d.possible && d.possible <= d.light);
      assert.equal(d.total, d.path.filter((p) => p.lit).length * 5);
    }
  }
});
test("Polar day and night have no spurious sunrise or sunset", () => {
  const place = { ...base, lat: 69.65, lon: 18.96, zone: "Europe/Oslo" };
  const summer = day("2025-06-21", place),
    winter = day("2025-12-21", place);
  assert.equal(summer.light, 1440);
  assert.equal(winter.light, 0);
  assert.equal(winter.total, 0);
  for (const d of [summer, winter]) {
    assert.ok(!d.rise);
    assert.ok(!d.set);
  }
});
test("Floor, obstacle sector crossing north, overhang, and back-facing sun", () => {
  const model = { ...base, face: 0, blocks: [[355, 30, 11, 10]] };
  const sun = { az: 5, alt: 40 };
  assert.equal(geometry(sun, model).lit, false);
  assert.equal(geometry(sun, { ...model, height: 10 }).lit, true);
  assert.equal(geometry({ ...sun, az: 25 }, model).lit, true);
  assert.equal(geometry({ ...sun, az: 180 }, model).front, false);
  assert.equal(geometry(sun, { ...model, height: 10, shade: 4 }).lit, false);
  assert.equal(geometry({ ...sun, alt: -10 }, model).lit, false);
  assert.ok(Math.abs(geometry({ az: 180, alt: 45 }, base).depth - 2) < 1e-6);
});
test("Rear camera in portrait and landscape, uncertain axes and outward normal", () => {
  assert.equal(cameraAxis(0, 90, 0).az, 0);
  assert.equal(cameraAxis(90, 0, -90).az, 0);
  assert.equal(cameraAxis(270, 90, 0).az, 90);
  assert.equal(cameraAxis(null, 90, 0), null);
  assert.equal(cameraAxis(0, 0, 0), null);
  assert.equal(facadeFromCamera(270), 90);
  assert.equal(norm(-721), 359);
});
