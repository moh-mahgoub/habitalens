const cache = new Map();
const year = new Date().getUTCFullYear() - 1;
const vars = "wind_speed_10m,wind_direction_10m";
const key = (lat, lon) =>
  "latitude=" +
  Number(lat).toFixed(2) +
  "&longitude=" +
  Number(lon).toFixed(2) +
  "&wind_speed_unit=ms";
const sector = (a) => Math.floor((a + 22.5) / 45) % 8;
const directions = (ar) =>
  ar
    ? [
        "شمال",
        "شمال شرقي",
        "شرق",
        "جنوب شرقي",
        "جنوب",
        "جنوب غربي",
        "غرب",
        "شمال غربي",
      ]
    : ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
const valid = (s, d) =>
  Number.isFinite(s) &&
  s >= 0 &&
  s <= 150 &&
  (s < 0.5 || (Number.isFinite(d) && d >= 0 && d <= 360));
const faces = (angle, bearing) =>
  Math.cos(((angle - bearing) * Math.PI) / 180) > 1e-8;
export function analyzeWind(rows, bearing, months) {
  const rose = Array(8).fill(0),
    speeds = [0, 0, 0, 0];
  let count = 0,
    front = 0;
  for (const [month, s, d] of rows) {
    if ((months && !months.includes(month)) || !valid(s, d)) continue;
    count++;
    speeds[s < 0.5 ? 0 : s < 3 ? 1 : s < 6 ? 2 : 3]++;
    if (s >= 0.5) {
      rose[sector(d)]++;
      if (faces(d, bearing)) front++;
    }
  }
  const max = Math.max(...rose);
  const dominant = rose
    .map((v, i) => (v === max && v > 0 ? i : null))
    .filter((v) => v !== null);
  return { count, rose, speeds, front, dominant };
}
function description(stats, ar) {
  const { count, dominant, front } = stats;
  if (!count) return ar ? "غير متاح" : "Unavailable";
  const dir = dominant.map((i) => directions(ar)[i]).join(" / ") || "—";
  const pct = Math.round((100 * front) / count);
  return ar
    ? "الاتجاه الأكثر تكرارًا من " +
        dir +
        " · تهب نحو الواجهة في " +
        pct +
        "٪ من الساعات"
    : "Most often from " +
        dir +
        " · Blows toward this facade in " +
        pct +
        "% of hours";
}
export function windSummary(lat, lon, bearing, ar) {
  const rows = cache.get(key(lat, lon))?.rows;
  return rows
    ? year + " · " + description(analyzeWind(rows, bearing), ar)
    : ar
      ? "غير متاح"
      : "Unavailable";
}
async function read(url) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 18000);
  try {
    const response = await fetch(url, {
      signal: controller.signal,
      credentials: "omit",
    });
    if (!response.ok) throw Error(String(response.status));
    return await response.json();
  } finally {
    clearTimeout(timer);
  }
}
async function load(k, item, kind) {
  if (kind === "now") {
    const { current: c } = await read(
      "https://api.open-meteo.com/v1/forecast?" + k + "&current=" + vars,
    );
    if (
      !valid(c.wind_speed_10m, c.wind_direction_10m) ||
      !/^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(c.time)
    )
      throw Error();
    item.now = c;
    item.updated = Date.now();
  } else {
    const { hourly: h } = await read(
      "https://archive-api.open-meteo.com/v1/archive?" +
        k +
        "&models=era5&start_date=" +
        year +
        "-01-01&end_date=" +
        year +
        "-12-31&hourly=" +
        vars,
    );
    if (!Array.isArray(h.time) || h.time.length > 8784) throw Error();
    const rows = h.time.map((t, i) => [
      Number(t.slice(5, 7)),
      h.wind_speed_10m[i],
      h.wind_direction_10m[i],
    ]);
    if (!rows.some(([, s, d]) => valid(s, d))) throw Error();
    item.rows = rows;
  }
}
function roseChart({ rose, count }, ar) {
  const max = Math.max(...rose, 1);
  return (
    '<svg aria-hidden="true" viewBox="-110 -110 220 220" style="display:block;width:210px;max-width:100%;margin:auto;color:inherit">' +
    [24, 48, 72]
      .map(
        (r) =>
          '<circle r="' +
          r +
          '" stroke="currentColor" opacity=".25" fill="none"/>',
      )
      .join("") +
    rose
      .map((v, i) => {
        const r = (72 * v) / max,
          t = (i * Math.PI) / 4;
        return `<path fill="#24a898" transform="rotate(${45 * i})" d="M0 0 L${-r * 0.31} ${-r * 0.95} A${r} ${r} 0 0 1 ${r * 0.31} ${-r * 0.95}Z"/><text x="${91 * Math.sin(t)}" y="${-91 * Math.cos(t)}" text-anchor="middle" font-size="11" fill="currentColor">${(ar ? ["ش", "ش شق", "شق", "ج شق", "ج", "ج غ", "غ", "ش غ"] : directions(false))[i]}<tspan x="${91 * Math.sin(t)}" dy="12">${Math.round((100 * v) / count)}%</tspan></text>`;
      })
      .join("") +
    "</svg>"
  );
}
export function wind(el, lat, lon, bearing, ar = false) {
  const t = (en, arabic) => (ar ? arabic : en);
  const k = key(lat, lon);
  if (!cache.has(k)) {
    if (cache.size >= 12) cache.delete(cache.keys().next().value);
    cache.set(k, {});
  }
  const item = cache.get(k);
  const periods = [
    [12, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    [9, 10, 11],
  ];
  const fmt = new Intl.DateTimeFormat(ar ? "ar" : "en", {
    month: "long",
    timeZone: "UTC",
  });
  const names = Array.from({ length: 12 }, (_, i) =>
    fmt.format(new Date(Date.UTC(year, i, 1))),
  );
  const labels = [
    t("Full year", "السنة كاملة"),
    ...periods.map((a) => names[a[0] - 1] + " – " + names[a[2] - 1]),
    ...names,
  ];
  const unit = t("m/s", "م/ث");
  el.innerHTML = `<p>${t("Loading wind shares coordinates rounded to 0.01° with", "يرسل تحميل الرياح الإحداثيات مقربة إلى ٠٫٠١ درجة إلى")} <a href="https://open-meteo.com/" target="_blank" rel="noopener noreferrer">Open-Meteo</a> · ERA5 / Copernicus · <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a></p><button type="button"></button><div role="status"></div><section></section>`;
  const button = el.querySelector("button"),
    status = el.querySelector("[role=status]"),
    panel = el.querySelector("section");
  function render() {
    const c = item.now;
    button.disabled = !!item.pending;
    button.textContent = item.pending
      ? t("Loading…", "جار التحميل…")
      : t("Load wind data", "تحميل بيانات الرياح");
    status.replaceChildren();
    if (c) {
      const d = c.wind_direction_10m,
        s = c.wind_speed_10m;
      const direction =
        s < 0.5
          ? t("Calm", "ساكنة")
          : t("From ", "من ") +
            directions(ar)[sector(d)] +
            " " +
            Math.round(d) +
            "° · " +
            (faces(d, bearing)
              ? t("Toward facade", "نحو الواجهة")
              : t("Side or rear", "من الجانب أو الخلف"));
      const p = document.createElement("p");
      p.textContent =
        t("Model at 10 m", "نموذج عند ارتفاع ١٠ م") +
        " · " +
        c.time.replace("T", " ") +
        " UTC · " +
        s.toFixed(1) +
        " " +
        unit +
        " · " +
        direction;
      status.append(p);
    }
    if (item.error) status.append(item.error);
    if (!item.rows) return;
    panel.innerHTML = `<p>ERA5 · ${year} UTC · ${t("Hourly winds at 10 m, one year only", "رياح كل ساعة عند ١٠ م لسنة واحدة فقط")}</p><select aria-label="${t("Wind period", "فترة الرياح")}">${labels.map((l) => "<option>" + l + "</option>").join("")}</select><div></div><small>${t("Regional model, not airflow at a window. Winds toward the facade may help ventilation if openings and an exit path exist. Nearby obstacles may redirect flow.", "نموذج إقليمي لا يقيس تدفق الهواء عند النافذة. قد تساعد الرياح المواجهة على التهوية بوجود فتحات ومسار للخروج. قد تغير العوائق اتجاه الرياح.")}</small>`;
    const select = panel.querySelector("select");
    function update() {
      const i = item.period || 0;
      select.selectedIndex = i;
      const stats = analyzeWind(
        item.rows,
        bearing,
        i === 0 ? null : i <= 4 ? periods[i - 1] : [i - 4],
      );
      const { count, speeds, rose } = stats;
      const values = speeds.map(
        (n, j) =>
          ["<0.5", "0.5–<3", "3–<6", "≥6"][j] +
          " " +
          unit +
          " · " +
          Math.round((n * 100) / count) +
          "%",
      );
      panel.querySelector("div").innerHTML = count
        ? `<p>${description(stats, ar)} · ${count} ${t("valid hours", "ساعة صالحة")}</p>${roseChart(stats, ar)}<details><summary>${t("Direction and speed distribution", "توزيع الاتجاه والسرعة")}</summary><p>${rose.map((v, j) => directions(ar)[j] + " " + Math.round((v * 100) / count) + "%").join(" · ")}</p><p dir="ltr">${values.join("<br>")}</p></details>`
        : description(stats, ar);
    }
    select.onchange = () => {
      item.period = select.selectedIndex;
      update();
    };
    update();
  }
  item.refresh = render;
  button.onclick = async () => {
    if (item.pending) return;
    item.pending = true;
    item.error = "";
    render();
    const jobs = [];
    if (!item.rows) jobs.push(load(k, item, "history"));
    if (!item.now || Date.now() - item.updated > 900000)
      jobs.push(load(k, item, "now"));
    const results = await Promise.allSettled(jobs);
    if (results.some((r) => r.status === "rejected"))
      item.error = results.some((r) => r.reason?.message === "429")
        ? t("Rate limit reached. Try later.", "تجاوزت حد الطلبات. حاول لاحقًا.")
        : t(
            "Some wind data unavailable. Retry later.",
            "بعض بيانات الرياح غير متاحة. حاول لاحقًا.",
          );
    item.pending = false;
    if (cache.get(key(lat, lon)) === item) item.refresh();
    document.dispatchEvent(new Event("habitalens-wind"));
  };
  render();
}
