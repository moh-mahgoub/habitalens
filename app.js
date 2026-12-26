import { DateTime } from "luxon";
import "./style.css";
import { day } from "./solar";
import { wind } from "./wind";
import { camera } from "./camera";
import { report } from "./report";
const $ = (id) => document.getElementById(id),
  main = document.querySelector("main");
let ar = false,
  T = (en, a) => (ar ? a : en),
  s = {
    lat: 30.0444,
    lon: 31.2357,
    zone: "Africa/Cairo",
    face: 155,
    height: 4,
    blocks: [],
    clear: 2,
    shade: 0,
  },
  date = DateTime.now().setZone(s.zone).toISODate(),
  idx = 132,
  tab = 0,
  stop,
  timer,
  example = true;
const hours = (m) =>
  Math.floor(m / 60) + T("h ", "س ") + (m % 60) + T("m", "د");
function render() {
  stop?.();
  clearInterval(timer);
  timer = null;
  document.documentElement.dir = ar ? "rtl" : "ltr";
  document.documentElement.lang = ar ? "ar" : "en";
  main.innerHTML = `<header><strong><svg width="39" height="39" viewBox="0 0 40 40"><rect width="40" height="40" rx="13" fill="#155850"/><path d="M8 25V19L20 9 32 19V25" stroke="white" fill="none" stroke-width="3"/><circle cx="20" cy="23" r="6" fill="#ffbc48"/></svg>HabitaLens</strong><small>${T("Explore before you live.", "استكشف قبل أن تسكن.")}</small><button id="lang">${T("العربية", "English")}</button><button id="theme" aria-label="${T("Appearance", "المظهر")}">◐</button></header>
<section class="place"><div><small>${example ? T("EXAMPLE PROPERTY", "عقار تجريبي") : T("TARGET PROPERTY", "العقار المختار")}</small><h1>${example ? T("Cairo, Egypt", "القاهرة، مصر") : s.lat.toFixed(4) + ", " + s.lon.toFixed(4)}</h1>${s.zone}</div><button id="loc">⌖ ${T("Set location", "تحديد الموقع")}</button></section>
<div id="mapbox"></div>
<nav>${["Sun path|الشمس", "Camera|الكاميرا", "Wind|الرياح", "Report|التقرير"].map((x, i) => `<button class="${tab === i ? "active" : ""}">${x.split("|")[+ar]}</button>`).join("")}</nav>
<div class="grid"><article><div id="view"></div><div id="clock"></div></article>
<aside><small>${T("OUTWARD FACADE", "اتجاه الواجهة للخارج")}</small><h2 id="deg">${s.face}° ${["N", "NE", "E", "SE", "S", "SW", "W", "NW"][Math.round(s.face / 45) % 8]}</h2><input aria-label="${T("Outward bearing", "اتجاه الواجهة")}" id="face" type="range" max="359" value="${s.face}"><div class="row" dir="ltr">N<span>E</span>S<span>W</span>N</div>
<label>${T("Local date", "التاريخ المحلي")}<input type="date" min="1900-01-01" max="2099-12-31" id="date" value="${date}"></label>
<div class="row">${["03-20", "06-21", "09-22", "12-21"].map((m, i) => `<button data-m="${m}">${T(["Mar", "Jun", "Sep", "Dec"], ["مارس", "يونيو", "سبتمبر", "ديسمبر"])[i]}</button>`).join("")}</div>
<details><summary>${T("Window & obstacles", "النافذة والعوائق")}</summary>
${[
  ["height", "Window point above ground", "ارتفاع النقطة"],
  ["clear", "Window top above point", "ارتفاع أعلى النافذة عن النقطة"],
  ["shade", "Overhang depth", "عمق المظلة"],
]
  .map(
    ([k, e, a]) =>
      `<label>${T(e, a)} (m)<input type=number min="${k === "clear" ? 0.1 : 0}" step="0.1" id="${k}" value="${s[k]}"></label>`,
  )
  .join("")}
<p>${T("Obstacle center °, angular width °, height m, distance m. One per line.", "اتجاه العائق وعرضه بالدرجات ثم الارتفاع والمسافة بالمتر لكل سطر")}</p><textarea id="blocks" aria-label="Obstacles" placeholder="180,60,15,10">${s.blocks.join("\n")}</textarea><button id="apply">${T("Apply", "تطبيق")}</button></details></aside></div>
<section id="stats"></section><section id="year"></section>
<footer>${T("Calculated • Clear sky geometry only. No automatic buildings, cloud or indoor light model. Check the time zone and enter nearby obstacles.", "حساب هندسي دون سحب أو مبان تلقائية أو إضاءة داخلية. تحقق من المنطقة الزمنية وأدخل العوائق.")}
<details><summary>${T("Privacy & data", "الخصوصية والبيانات")}</summary>${T("GPS suggests a target. Camera stays local. Opening maps shares map area with OpenStreetMap, search shares your query with Nominatim. Wind sends rounded coordinates to Open-Meteo. Saved reports persist on this device.", "الموقع يقترح هدفاً والكاميرا محلية. الخريطة تشارك المنطقة مع OpenStreetMap والبحث مع Nominatim والرياح تشارك إحداثيات تقريبية مع Open-Meteo. التقارير المحفوظة على جهازك فقط.")}</details></footer>`;
  $("theme").onclick = () => document.body.classList.toggle("dark");
  $("lang").onclick = () => {
    ar = !ar;
    render();
  };
  $("loc").onclick = async () => {
    const box = $("mapbox");
    if (box.innerHTML) {
      box.replaceChildren();
      return;
    }
    (await import("./map")).mount(box, s, T, (next) => {
      Object.assign(s, next);
      example = false;
      render();
    });
  };
  document.querySelectorAll("nav button").forEach(
    (b, i) =>
      (b.onclick = () => {
        tab = i;
        render();
      }),
  );
  $("date").onchange = (e) => {
    if (e.target.value && e.target.validity.valid) {
      date = e.target.value;
      render();
    }
  };
  document.querySelectorAll("[data-m]").forEach(
    (b) =>
      (b.onclick = () => {
        date = date.slice(0, 5) + b.dataset.m;
        render();
      }),
  );
  $("face").oninput = (e) => {
    $("deg").textContent = e.target.value + "°";
  };
  $("face").onchange = (e) => {
    s.face = +e.target.value;
    render();
  };
  $("apply").onclick = () => {
    const blocks = $("blocks")
      .value.trim()
      .split("\n")
      .filter(Boolean)
      .map((x) => x.split(",").map(Number));
    if (
      blocks.some(
        (b) =>
          b.length !== 4 ||
          b.some((x) => !Number.isFinite(x)) ||
          b[1] <= 0 ||
          b[1] > 360 ||
          b[2] < 0 ||
          b[3] <= 0,
      ) ||
      ["height", "clear", "shade"].some(
        (k) => !$(k).value || !$(k).checkValidity(),
      )
    )
      return alert(T("Check dimensions", "تحقق من الأبعاد"));
    Object.assign(s, {
      blocks,
      height: +$("height").value,
      clear: +$("clear").value,
      shade: +$("shade").value,
    });
    render();
  };
  const d = day(date, s);
  idx = Math.min(idx, d.path.length - 1);
  const annual = Array.from({ length: 12 }, (_, i) =>
    day(
      date.slice(0, 5) +
        String(i + 1).padStart(2, "0") +
        "-" +
        (i === 5 || i === 11 ? "21" : "15"),
      s,
    ),
  );
  const paths = [d.path, annual[5].path, annual[11].path];
  paths.current = d.path[idx];
  const view = $("view");
  if (tab === 1)
    stop = camera(view, s.face, paths, ar, (v) => {
      s.face = Math.round(v) % 360;
      tab = 0;
      render();
    });
  if (tab === 2) wind(view, s.lat, s.lon, s.face, ar);
  if (tab === 3) report(view, s, date, d, annual, T);
  if (tab < 2) {
    $("clock").innerHTML =
      `<div class="row"><button id="play" aria-label="${T("Play or pause", "تشغيل أو إيقاف")}">▶</button><input aria-label="${T("Time", "الوقت")}" type=range id="slider" max="${d.path.length - 1}" value="${idx}"><b id="time"></b></div><center id="angle"></center><center dir="ltr">${T("Direct sun", "الشمس المباشرة")} · ${d.periods.map((a) => a.join("–")).join(" / ") || "—"}</center>`;
    $("slider").oninput = (e) => {
      idx = +e.target.value;
      draw();
    };
    $("play").onclick = () => {
      if (timer) {
        clearInterval(timer);
        timer = null;
      } else
        timer = setInterval(() => {
          idx = (idx + 1) % d.path.length;
          $("slider").value = idx;
          draw();
        }, 120);
      $("play").textContent = timer ? "Ⅱ" : "▶";
    };
    draw();
  }
  function draw() {
    const p = (paths.current = d.path[idx]);
    $("time").textContent = p.time;
    $("angle").textContent =
      T("Azimuth ", "السمت ") +
      Math.round(p.az) +
      "° · " +
      T("Elevation ", "الارتفاع ") +
      Math.round(p.alt) +
      "° · " +
      (p.lit
        ? T("Direct sun", "شمس مباشرة")
        : T("No direct sun", "دون شمس مباشرة"));
    if (tab) return;
    const xy = (q, i) => [20 + (560 * i) / d.path.length, 182 - q.alt * 1.7];
    const [x, y] = xy(p, idx);
    view.innerHTML = `<svg viewBox="0 0 600 250" style="display:block;width:100%" dir="ltr"><defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="#addddc"/><stop offset=".72" stop-color="#fff0c7"/></linearGradient><pattern id="windows" width="14" height="15" patternUnits="userSpaceOnUse"><rect width="6" height="8" fill="#fff2ca" opacity=".55"/></pattern></defs>
 <rect width="600" height="250" fill="url(#sky)"/>
 <circle cx="${x}" cy="${y}" r="45" fill="#ffda65" opacity=".28"/>
 <polyline points="${d.path.map(xy).join(" ")}" fill="none" stroke="#975319" stroke-dasharray="5 5" stroke-width="2"/>
 ${d.path.map((q, i) => (q.lit ? `<circle cx="${xy(q, i)[0]}" cy="${xy(q, i)[1]}" r="2" fill="#e58912"/>` : "")).join("")}
 ${p.alt > 0 ? `<circle cx="${x}" cy="${y}" r="17" fill="#ffb52b" stroke="white" stroke-width="3"/>` : ""}
 <path d="M0 150Q70 121 160 171T380 161T600 149V250H0" fill="#92bfaf"/>
 ${Array.from({ length: 23 }, (_, i) => {
   const h = 20 + ((i * 47) % 61);
   return `<g transform="translate(${i * 28} ${225 - h})"><rect width="30" height="105" fill="${["#3d817b", "#619d90", "#246966"][i % 3]}"/><rect width="28" height="${h}" fill="url(#windows)"/></g>`;
 }).join("")}
 <rect y="210" width="600" height="40" fill="#104947"/><g fill="white" font-size="17"><text x="18" y="236">↑ ${d.rise || "—"}</text><text x="580" text-anchor="end" y="236">↓ ${d.set || "—"}</text><text x="300" text-anchor="middle" y="236">${T("Local time", "التوقيت المحلي")}</text></g></svg>`;
  }
  $("stats").innerHTML = [
    [T("Direct estimate", "مباشر تقديري"), hours(d.total)],
    [T("Before shading", "قبل الظل"), hours(d.possible)],
    [T("Daylight", "ضوء النهار"), hours(d.light)],
    [T("Solar noon", "الظهر الشمسي"), d.noon.time],
  ]
    .map(([k, v]) => `<div>${k}<h2>${v}</h2></div>`)
    .join("");
  $("year").innerHTML =
    `<h3>${T("Direct sun · representative days", "الشمس المباشرة · أيام نموذجية")}</h3><div class="bars" dir="ltr">${annual.map((m, i) => `<div><small>${(m.total / 60).toFixed(1)}</small><i style="height:${m.total / 9}px"></i>${i + 1}</div>`).join("")}</div><p>${T("Hours by month · June & December 21, otherwise the 15th", "ساعات حسب الشهر · يوم ٢١ يونيو وديسمبر و١٥ لباقي الشهور")}</p>`;
}
render();
