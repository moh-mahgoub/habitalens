import L from "leaflet";
import "leaflet/dist/leaflet.css";
import tz from "tz-lookup";
import { IANAZone } from "luxon";
let last = 0;
export function mount(el, s, T, confirm) {
  el.innerHTML = `
<p>${T("Map tiles share the viewed area with OpenStreetMap. Address searches go to Nominatim. GPS finds your position only. Tap the target building to correct it.", "تشارك الخريطة المنطقة مع OpenStreetMap والبحث مع Nominatim. يحدد GPS موقعك فقط. المس المبنى لتصحيح الموقع.")}</p>
<div style="display:flex;gap:6px;flex-wrap:wrap"><input maxlength="160" style="min-width:0;flex:1" aria-label="${T("Address", "العنوان")}" placeholder="${T("Address or city", "العنوان أو المدينة")}"><button type="button">${T("Search", "بحث")}</button><button type="button">GPS</button></div>
<div role="status"></div><div class="matches"></div>
<div class="plot" dir="ltr" style="height:255px;isolation:isolate;color:#222;margin:12px 0"></div>
<small>© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a> · Nominatim</small>
<form>
${[
  [T("Latitude", "خط العرض"), -90, 90],
  [T("Longitude", "خط الطول"), -180, 180],
  [
    T(
      "Facade outward ° from true north",
      "اتجاه الواجهة للخارج من الشمال الحقيقي °",
    ),
    0,
    360,
  ],
]
  .map(
    ([name, a, b]) =>
      `<label>${name}<input dir="ltr" type="number" min="${a}" max="${b}" required step="any"></label>`,
  )
  .join("")}
<label>${T("Estimated time zone · edit if needed", "المنطقة الزمنية التقريبية · عدّل عند الحاجة")}<input dir="ltr" required></label>
<button>${T("Confirm property", "تأكيد العقار")}</button></form>`;
  const [q, lat, lon, face, zone] = el.querySelectorAll("input");
  const [search, gps] = el.querySelectorAll("button");
  const status = el.querySelector("[role=status]"),
    matches = el.querySelector(".matches");
  const say = (x) => (status.textContent = x);
  const map = L.map(el.querySelector(".plot"), {
    scrollWheelZoom: false,
  }).setView([s.lat, s.lon], 18);
  L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 19,
    attribution:
      '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
  })
    .on("tileerror", () =>
      say(
        T(
          "Map unavailable. Enter coordinates manually.",
          "الخريطة غير متاحة. أدخل الإحداثيات يدويًا.",
        ),
      ),
    )
    .addTo(map);
  const pin = L.circleMarker([s.lat, s.lon], {
    radius: 7,
    color: "#fff",
    fillColor: "#006b63",
    fillOpacity: 1,
  }).addTo(map);
  const line = L.polyline([], { color: "#006b63", weight: 5 }).addTo(map);
  function draw() {
    const p = map.latLngToLayerPoint(pin.getLatLng()),
      a = (Number(face.value) * Math.PI) / 180;
    line.setLatLngs([
      pin.getLatLng(),
      map.layerPointToLatLng(p.add([55 * Math.sin(a), -55 * Math.cos(a)])),
    ]);
  }
  function choose(a, b, center = true) {
    if (
      !Number.isFinite(a) ||
      !Number.isFinite(b) ||
      Math.abs(a) > 90 ||
      Math.abs(b) > 180
    )
      return;
    lat.value = a.toFixed(6);
    lon.value = b.toFixed(6);
    zone.value = tz(a, b);
    pin.setLatLng([a, b]);
    if (center) map.setView([a, b], 18);
    draw();
  }
  face.value = s.face;
  choose(s.lat, s.lon);
  zone.value = s.zone;
  map.on("click", (e) => {
    const p = e.latlng.wrap();
    choose(p.lat, p.lng, false);
  });
  map.on("zoomend", draw);
  face.oninput = draw;
  lat.onchange = lon.onchange = () =>
    choose(lat.valueAsNumber, lon.valueAsNumber);
  gps.onclick = () => {
    if (!navigator.geolocation)
      return say(T("GPS unavailable", "الموقع غير متاح"));
    say(T("Locating…", "جار التحديد…"));
    navigator.geolocation.getCurrentPosition(
      ({ coords: c }) => {
        choose(c.latitude, c.longitude);
        say(T("GPS accuracy ±", "دقة الموقع ±") + Math.ceil(c.accuracy) + " m");
      },
      () =>
        say(
          T(
            "Location denied or unavailable. Use map or coordinates.",
            "تعذر تحديد موقعك. استخدم الخريطة أو الإحداثيات.",
          ),
        ),
      { enableHighAccuracy: true, timeout: 12000 },
    );
  };
  q.onkeydown = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      search.click();
    }
  };
  search.onclick = async () => {
    if (!q.value.trim()) return;
    if (Date.now() - last < 1500) return say(T("Wait a moment", "انتظر لحظة"));
    last = Date.now();
    search.disabled = true;
    matches.replaceChildren();
    say(T("Searching…", "جار البحث…"));
    const controller = new AbortController(),
      timer = setTimeout(() => controller.abort(), 12000);
    try {
      const r = await fetch(
        "https://nominatim.openstreetmap.org/search?format=jsonv2&limit=4&q=" +
          encodeURIComponent(q.value.trim()),
        { signal: controller.signal },
      );
      if (r.status === 429)
        return say(
          T("Rate limited. Retry later.", "حاول لاحقًا لتجاوز حد الطلبات."),
        );
      if (!r.ok) throw Error();
      for (const x of (await r.json()).slice(0, 4)) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.textContent = x.display_name;
        btn.onclick = () => {
          choose(Number(x.lat), Number(x.lon));
          matches.replaceChildren();
          say("");
        };
        matches.append(btn);
      }
      say(matches.children.length ? "" : T("No matches", "لا نتائج"));
    } catch {
      say(
        T(
          "Search unavailable. Use coordinates.",
          "البحث غير متاح. استخدم الإحداثيات.",
        ),
      );
    } finally {
      clearTimeout(timer);
      search.disabled = false;
    }
  };
  el.querySelector("form").onsubmit = (e) => {
    e.preventDefault();
    if (!IANAZone.isValidZone(zone.value.trim())) {
      zone.focus();
      return say(
        T("Use a zone like Europe/London", "استخدم منطقة مثل Europe/London"),
      );
    }
    map.remove();
    confirm({
      lat: +lat.value,
      lon: +lon.value,
      face: +face.value % 360,
      zone: zone.value.trim(),
    });
  };
  requestAnimationFrame(() => map.invalidateSize());
}
