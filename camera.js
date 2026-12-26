const rad = Math.PI / 180;
const wrap = (a) => ((a % 360) + 360) % 360;
export const facadeFromCamera = (heading) => wrap(heading + 180);

// W3C intrinsic Z-X'-Y'' rotation of the rear camera's optical axis (0,0,-1).
// Rotating the display within its own plane does not change this axis.
export function cameraAxis(alpha, beta, gamma) {
  if (![alpha, beta, gamma].every(Number.isFinite)) return null;
  const [a, b, g] = [alpha, beta, gamma].map((v) => v * rad);
  const x =
    -Math.cos(a) * Math.sin(g) - Math.sin(a) * Math.sin(b) * Math.cos(g);
  const y =
    -Math.sin(a) * Math.sin(g) + Math.cos(a) * Math.sin(b) * Math.cos(g);
  if (Math.hypot(x, y) < 0.1) return null;
  return {
    az: wrap(Math.atan2(x, y) / rad),
    alt: Math.asin(-Math.cos(b) * Math.cos(g)) / rad,
  };
}

export function camera(el, bearing, paths, ar, confirm) {
  const t = (en, arabic) => (ar ? arabic : en);
  const manual = t("Manual view", "عرض يدوي");
  const initial = facadeFromCamera(bearing);
  el.innerHTML = `
 <p>${t("Aim straight at the wall from outside. Keep the screen upright and level. Move in a figure eight away from metal. Camera and compass stay on this device.", "وجّه الهاتف عموديًا على الواجهة من الخارج مع إبقاء الشاشة مستقيمة. حرّكه على شكل ٨ بعيدًا عن المعادن. تبقى بيانات الكاميرا والبوصلة على جهازك.")}</p>
 <div style="position:relative;height:clamp(215px,38vh,410px);overflow:hidden;border-radius:16px;background:linear-gradient(#163854,#577475)">
 <video muted playsinline autoplay style="width:100%;height:100%;object-fit:cover"></video>
 <canvas aria-hidden="true" style="position:absolute;inset:0;width:100%;height:100%"></canvas></div>
 <p style="background:#153345;color:white;padding:8px;border-radius:8px"><span style="color:#ffcf58">● ${t("Selected day", "اليوم المحدد")}</span> · <span style="color:#81efff">● ${t("June", "يونيو")}</span> · <span style="color:#ffb5cd">● ${t("December", "ديسمبر")}</span></p>
 <button type="button"></button> <output></output>
 <p role="status"></p>
 <label>${t("View direction °", "اتجاه النظر °")}<input type="range" min="0" max="359" value="${Math.round(initial) % 360}"></label>
 <label>${t("Tilt °", "الميل °")}<input type="range" min="-70" max="80" value="0"></label>
 <label>${t("True north correction ° (+ east)", "تصحيح الشمال الحقيقي ° (+ شرق)")}<input type="number" min="-180" max="180" value="0"></label>
 <p>${t("Approximate field of view. North may be magnetic. Check against a map. Drag sliders to override sensors. The wall faces opposite your view. Confirm its location separately.", "مجال الرؤية تقريبي وقد يكون الشمال مغناطيسيًا. تحقق بالخريطة. حرّك المؤشرات للضبط اليدوي. الواجهة عكس اتجاه النظر. أكّد الموقع بشكل منفصل.")}</p>
 <button type="button"></button>`;
  const [start, apply] = el.querySelectorAll("button");
  const [az, alt, offset] = el.querySelectorAll("input");
  const canvas = el.querySelector("canvas"),
    video = el.querySelector("video"),
    ctx = canvas.getContext("2d");
  const output = el.querySelector("output"),
    status = el.querySelector("[role=status]");
  const ready = t("Start camera", "تشغيل الكاميرا");
  let stream,
    active = false,
    auto = false,
    generation = 0,
    timer,
    last = 0;
  const heading = () =>
    wrap(+az.value + Math.max(-180, Math.min(180, +offset.value)));
  const dirs = ar
    ? ["ش", "ش ق", "ق", "ج ق", "ج", "ج غ", "غ", "ش غ"]
    : ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
  function draw() {
    const h = canvas.clientHeight,
      w = canvas.clientWidth;
    canvas.width = w * 2;
    canvas.height = h * 2;
    ctx.scale(2, 2);
    const center = heading(),
      tilt = +alt.value;
    output.textContent =
      (Math.round(center) % 360) +
      "° " +
      dirs[Math.round(center / 45) % 8] +
      " · " +
      tilt +
      "°";
    apply.textContent =
      t("Use outward direction ", "اعتماد اتجاه الواجهة ") +
      (Math.round(facadeFromCamera(center)) % 360) +
      "°";
    if (!w || !h) return;
    const scale = Math.max(w, h) / 76;
    const X = (a) => w / 2 + (wrap(a - center + 180) - 180) * scale,
      Y = (b) => h / 2 + (tilt - b) * scale;
    ctx.textAlign = "center";
    ctx.font = "bold 14px sans-serif";
    ctx.shadowColor = "black";
    ctx.shadowBlur = 4;
    function label(text, x, y, color = "white") {
      ctx.fillStyle = color;
      ctx.fillText(text, x, y);
    }
    ctx.fillStyle = "#082234aa";
    ctx.fillRect(0, 0, w, 33);
    dirs.forEach((d, i) => label(d, X(i * 45), 22));
    for (let i = 0; i < 360; i += 5) ctx.fillRect(X(i), 27, 1, 5);
    ctx.fillStyle = "#ffffff99";
    ctx.fillRect(0, Y(0), w, 1);
    paths.forEach((path, i) => {
      const color = ["#ffcf58", "#81efff", "#ffb5cd"][i];
      ctx.beginPath();
      ctx.strokeStyle = color;
      ctx.lineWidth = i ? 2 : 3;
      ctx.setLineDash(i ? [6, 4] : []);
      let prev;
      for (const [index, point] of path.entries()) {
        const { az: a, alt: b } = point;
        if (b < 0) {
          prev = null;
          continue;
        }
        const x = X(a),
          y = Y(b);
        if (prev && Math.abs(prev.x - x) < scale * 180) ctx.lineTo(x, y);
        else ctx.moveTo(x, y);
        if (!i && path[index - 1]?.alt < 0) label("☀↑", x, y + 15, color);
        if (!i && path[index + 1]?.alt < 0) label("☀↓", x, y + 15, color);
        prev = { x, b };
      }
      ctx.stroke();
    });
    if (paths.current?.alt >= 0)
      label(
        "☀ " + Math.round(paths.current.alt) + "°",
        X(paths.current.az),
        Y(paths.current.alt),
        "#ffcf58",
      );
    if (Number.isFinite(paths.wind))
      label(t("Wind ↓", "رياح ↓"), X(paths.wind), 51, "#81efff");
    label("＋", w / 2, h / 2 + 5);
  }
  function reset() {
    ++generation;
    active = false;
    auto = false;
    clearTimeout(timer);
    stream?.getTracks().forEach((track) => track.stop());
    stream = null;
    video.srcObject = null;
    for (const type of ["deviceorientation", "deviceorientationabsolute"])
      window.removeEventListener(type, sense);
    start.textContent = ready;
    status.textContent = manual;
  }
  function sense(e) {
    if (!auto || performance.now() - last < 75) return;
    const apple = Number.isFinite(e.webkitCompassHeading);
    if (!apple && !e.absolute) return;
    const axis = cameraAxis(
      apple ? -e.webkitCompassHeading : e.alpha,
      e.beta,
      e.gamma,
    );
    if (!axis) return;
    last = performance.now();
    az.value = Math.round(axis.az) % 360;
    alt.value = Math.round(axis.alt);
    const accuracy = e.webkitCompassAccuracy;
    status.textContent =
      t("Compass · uncertainty ", "البوصلة · هامش الخطأ ") +
      (Number.isFinite(accuracy) && accuracy >= 0
        ? "±" + accuracy + "°"
        : t("unknown", "غير معروف"));
    clearTimeout(timer);
    timer = setTimeout(
      () =>
        (status.textContent = t(
          "Reading stale · adjust manually",
          "قراءة قديمة · اضبط يدويًا",
        )),
      3000,
    );
    draw();
  }
  az.oninput = alt.oninput = () => {
    auto = false;
    clearTimeout(timer);
    status.textContent = manual;
    draw();
  };
  offset.oninput = draw;
  apply.onclick = () => {
    const value = facadeFromCamera(heading());
    reset();
    confirm(value);
  };
  start.onclick = async () => {
    if (active) return reset();
    active = true;
    const id = ++generation;
    start.textContent = t("Stop camera", "إيقاف الكاميرا");
    try {
      const orientation = window.DeviceOrientationEvent;
      const grant = orientation?.requestPermission
        ? orientation.requestPermission().catch(() => "denied")
        : Promise.resolve("granted");
      const media = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: "environment" } },
        audio: false,
      });
      if (id !== generation) {
        media.getTracks().forEach((track) => track.stop());
        return;
      }
      stream = media;
      if (media.getVideoTracks()[0]?.getSettings?.().facingMode === "user")
        throw Error("Rear camera unavailable");
      video.srcObject = media;
      await video.play();
      if ((await grant) === "granted" && id === generation) {
        auto = true;
        for (const type of ["deviceorientation", "deviceorientationabsolute"])
          window.addEventListener(type, sense);
      }
    } catch {
      if (id === generation) {
        reset();
        status.textContent = t(
          "Camera unavailable. Use sliders or map.",
          "الكاميرا غير متاحة. استخدم المؤشرات أو الخريطة.",
        );
      }
    }
  };
  function hide() {
    if (document.hidden) reset();
  }
  document.addEventListener("visibilitychange", hide);
  window.addEventListener("pagehide", reset);
  window.addEventListener("resize", draw);
  reset();
  draw();
  return () => {
    reset();
    window.removeEventListener("resize", draw);
    window.removeEventListener("pagehide", reset);
    document.removeEventListener("visibilitychange", hide);
    el.replaceChildren();
  };
}
