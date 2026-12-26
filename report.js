import { windSummary } from "./wind.js";
const key = "habitalens.reports.v1";
let events;
export function report(el, s, date, d, annual, T) {
  const ar = T("en", "ar") === "ar";
  const hours = (m) => (m / 60).toFixed(1) + T(" h", " س");
  const summer = annual[s.lat < 0 ? 11 : 5],
    winter = annual[s.lat < 0 ? 5 : 11];
  const fields = [
    T("Date", "التاريخ"),
    T("Outward bearing", "اتجاه الواجهة"),
    T("Daylight", "النهار"),
    T("Possible direct sun", "الشمس المباشرة الممكنة"),
    T("After shading", "بعد التظليل"),
    T("Before / after 12:00", "قبل / بعد ١٢ ظهرًا"),
    T("June / December sample", "عينة يونيو / ديسمبر"),
    T("Summer afternoon¹", "بعد الظهر صيفًا¹"),
    T("Winter sun¹", "شمس الشتاء¹"),
    T("Height above ground", "الارتفاع عن الأرض"),
    T("Manual obstacles", "عوائق يدوية"),
    T("Overhang", "البروز"),
    T("Wind · ERA5", "الرياح · ERA5"),
    T("Other openings", "فتحات أخرى"),
  ];
  const notes = T(
    "¹ June and December samples, reversed south of the equator. Afternoon sun may add summer heat. Winter sun may help warm rooms. Tropical seasons vary. Estimates exclude clouds, glazing and unentered obstacles. Cross-ventilation needs a clear path between openings and a pressure difference.",
    "¹ عينتا يونيو وديسمبر مع عكس الفصول جنوب خط الاستواء. قد تزيد شمس العصر حرارة الصيف وتساعد شمس الشتاء في التدفئة. تختلف الفصول في المناطق المدارية. التقديرات لا تشمل السحب أو الزجاج أو العوائق غير المدخلة. تتطلب التهوية المتقاطعة مسارًا مفتوحًا بين الفتحات وفرق ضغط.",
  );
  el.innerHTML = `
<p>${!d.total ? T("No modeled direct sun on this date.", "لا شمس مباشرة في نموذج اليوم المحدد.") : d.am > d.total / 2 ? T("Mostly morning sun.", "أغلب الشمس صباحًا.") : d.am < d.total / 2 ? T("Mostly afternoon sun.", "أغلب الشمس بعد الظهر.") : T("Equal morning and afternoon sun.", "الشمس متساوية صباحًا وبعد الظهر.")} ${T("Modeled shading removes ", "يقلل التظليل المحسوب التعرض بمقدار ")}${hours(d.possible - d.total)}.</p>
<label>${T("Opening on another side?", "فتحة على جانب آخر؟")} <select><option>${T("Unknown", "غير معروف")}</option><option>${T("Yes", "نعم")}</option><option>${T("No", "لا")}</option></select></label>
<p>${T("Compare assessments · saved only in this browser, without coordinates.", "مقارنة التقييمات · تُحفظ في هذا المتصفح فقط دون الإحداثيات.")}</p>
<label>${T("Property label", "اسم العقار")} <input maxlength="60" placeholder="${T("Apartment A", "شقة أ")}"></label>
<button type="button">${T("Save assessment", "حفظ التقييم")}</button>
<button type="button">${T("Export report", "تصدير التقرير")}</button>
<div role="status"></div>
<div tabindex="0" style="overflow:auto;max-width:100%;margin-block:12px"></div><small>${notes}</small>`;
  const input = el.querySelector("input"),
    select = el.querySelector("select"),
    [save, download] = el.querySelectorAll("button"),
    [status, wrap] = el.querySelectorAll("div");
  const current = () => ({
    name: input.value.trim() || T("Property", "عقار") + " " + date,
    values: [
      date,
      s.face + "°",
      hours(d.light),
      hours(d.possible),
      hours(d.total),
      hours(d.am) + " / " + hours(d.total - d.am),
      hours(annual[5].total) + " / " + hours(annual[11].total),
      hours(summer.total - summer.am),
      hours(winter.total),
      s.height + " m",
      s.blocks.length || T("Not modeled", "غير محسوبة"),
      s.shade + " m",
      windSummary(s.lat, s.lon, s.face, ar),
      select.value,
    ],
  });
  let saved = [];
  function error() {
    status.textContent = T(
      "Browser storage unavailable. Export instead.",
      "تعذر التخزين. يمكنك تصدير التقرير.",
    );
  }
  try {
    const list = JSON.parse(localStorage.getItem(key) || "[]");
    if (
      !Array.isArray(list) ||
      list.some(
        (x) => !Array.isArray(x.values) || x.values.length !== fields.length,
      )
    )
      throw Error();
    saved = list;
  } catch {
    error();
    save.disabled = true;
  }
  function commit(list) {
    try {
      if (list.length) localStorage.setItem(key, JSON.stringify(list));
      else localStorage.removeItem(key);
      saved = list;
      status.textContent =
        T("Saved reports: ", "التقارير المحفوظة: ") + list.length;
      draw();
    } catch {
      error();
    }
  }
  function draw() {
    const table = document.createElement("table");
    table.style.cssText =
      "font-size:0.9rem;width:100%;text-align:start;border-collapse:collapse";
    const rows = [current(), ...saved];
    for (let i = -1; i < fields.length; i++) {
      const row = table.insertRow();
      const label = document.createElement("th");
      label.scope = "row";
      label.textContent = fields[i] || T("Property", "العقار");
      row.append(label);
      rows.forEach((r, j) => {
        const cell = document.createElement(i < 0 ? "th" : "td");
        cell.textContent =
          i < 0 ? (j ? r.name : T("Current", "الحالي")) : r.values[i];
        cell.style.cssText =
          "min-width:8rem;overflow-wrap:anywhere;padding:8px;border-bottom:1px solid #8884";
        if (i < 0 && j) {
          const remove = document.createElement("button");
          remove.type = "button";
          remove.textContent = T("Delete", "حذف");
          remove.setAttribute("aria-label", remove.textContent + " " + r.name);
          remove.onclick = () => commit(saved.filter((x) => x !== r));
          cell.append(document.createElement("br"), remove);
        }
        row.append(cell);
      });
    }
    wrap.replaceChildren(table);
  }
  select.onchange = draw;
  save.onclick = () => commit([current(), ...saved]);
  download.onclick = () => {
    const text = [
      "HabitaLens",
      ...[current(), ...saved].map((r) =>
        ["", r.name, ...fields.map((f, i) => f + " · " + r.values[i])].join(
          "\n",
        ),
      ),
      notes,
      "Wind: https://open-meteo.com/ · ERA5 / Copernicus · CC BY 4.0 https://creativecommons.org/licenses/by/4.0/",
    ].join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(
      new Blob([text], { type: "text/plain;charset=utf-8" }),
    );
    a.download = "HabitaLens-" + date + ".txt";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  };
  events?.abort();
  events = new AbortController();
  document.addEventListener("habitalens-wind", draw, { signal: events.signal });
  draw();
}
