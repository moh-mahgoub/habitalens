import Sun from "suncalc";
import { DateTime } from "luxon";
export const norm = (x) => ((x % 360) + 360) % 360;
const r = Math.PI / 180;
export function position(t, lat, lon) {
  const p = Sun.getPosition(new Date(+t), lat, lon);
  return { az: norm(180 + p.azimuth / r), alt: p.altitude / r };
}
export function geometry({ az, alt }, s) {
  const c = Math.cos((az - s.face) * r),
    front = c > 1e-8 && alt > 0;
  const blocked = s.blocks.some(
    ([dir, width, h, d]) =>
      Math.cos((az - dir) * r) >= Math.cos((width * r) / 2) - 1e-9 &&
      alt <= Math.atan2(h - s.height, d) / r,
  );
  const depth = (s.clear * c) / Math.tan(alt * r) - s.shade;
  return {
    front,
    lit: front && !blocked && depth > 0,
    depth: front && !blocked ? Math.max(0, depth) : 0,
  };
}
export function day(date, s) {
  const start = DateTime.fromISO(date, { zone: s.zone }).startOf("day");
  if (!start.isValid) throw Error("zone");
  const end = start.plus({ days: 1 }),
    path = [],
    periods = [];
  let light = 0,
    possible = 0,
    total = 0,
    am = 0,
    noon,
    rise,
    set,
    prev;
  for (let ms = +start; ms < +end; ms += 300000) {
    const t = DateTime.fromMillis(ms, { zone: s.zone }),
      p = position(ms + 150000, s.lat, s.lon),
      g = geometry(p, s);
    const time = t.toFormat("HH:mm");
    path.push({ ...p, ...g, time, ms });
    if (!noon || p.alt > noon.alt) noon = { ...p, time };
    const up = p.alt >= -0.833;
    if (up) light += 5;
    if (up && prev === false) rise = time;
    if (!up && prev === true) set = time;
    prev = up;
    if (g.front) possible += 5;
    if (g.lit) {
      total += 5;
      if (t.hour < 12) am += 5;
      if (periods.at(-1)?.[1] === time)
        periods.at(-1)[1] = t.plus({ minutes: 5 }).toFormat("HH:mm");
      else periods.push([time, t.plus({ minutes: 5 }).toFormat("HH:mm")]);
    }
  }
  return { path, light, possible, total, am, noon, rise, set, periods };
}
