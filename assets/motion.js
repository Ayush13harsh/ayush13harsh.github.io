(() => {
  "use strict";
  const root = document.documentElement;
  const storageKey = "ayush-portfolio-motion";
  const system = window.matchMedia("(prefers-reduced-motion: reduce)");
  const pointer = window.matchMedia("(hover: hover) and (pointer: fine)");
  const button = document.querySelector(".motion-switch");
  const canvas = document.querySelector(".field-space");
  const context = canvas && canvas.getContext("2d", { alpha: true });
  let preference;
  try { preference = localStorage.getItem(storageKey); } catch {}
  let enabled = preference !== "off" && !system.matches;
  let frameId = 0;
  let elapsed = 0;
  let lastPaint = 0;
  let width = 0;
  let height = 0;
  let stageScale = 0;
  let targetScroll = 0;
  let drift = 0;
  let pointX = 0, pointY = 0, smoothX = 0, smoothY = 0;
  let observer;
  root.classList.add("motion-ready");

  // Repeatable node locations keep the field calm when a visitor returns to a section.
  let seed = 2471;
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  const dust = Array.from({ length: 82 }, () => ({
    x: random(), y: random(), depth: .12 + random() * .78, violet: random() > .74
  }));
  const traces = [];
  for (const side of [-1, 1]) {
    for (let lane = 0; lane < 14; lane++) {
      const startX = side * (.16 + lane * .077);
      const elbow = side * (.06 + (lane % 4) * .03);
      const z = .65 + (lane % 5) * .16;
      const route = [
        [startX, z + 4.1], [startX, z + 2.55],
        [startX + elbow, z + 2.22], [startX + elbow, z + .85],
        [startX + 2 * elbow, z + .48], [startX + 2 * elbow, z - .32],
        [startX + 3.15 * elbow, z - .63], [startX + 3.15 * elbow, z - .91]
      ];
      traces.push({ route, phase: random(), packet: lane % 3 === 1, violet: side === 1 && lane % 4 > 0 });
    }
  }
  const loop = (value, length) => ((value % length) + length) % length;
  function sizeCanvas() {
    if (!context) return;
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    if (!width || !height) return;
    const ratio = Math.min(window.devicePixelRatio || 1, width < 650 ? 1.35 : 1.6);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    stageScale = Math.max(width * .83, height * .79);
    paint();
  }
  function paint() {
    if (!context || !width || !height) return;
    context.clearRect(0, 0, width, height);
    const ang = drift * .3;
    const horizonX = width * (.57 + Math.sin(ang) * .035) + smoothX * 7;
    const horizonY = height * (.25 + Math.cos(ang) * .045) + smoothY * 5;
    const dolly = Math.sin(drift * .43) * .19;
    function project(x, z, elevation = 0) {
      const depth = 1 / Math.max(.28, .56 + z - dolly);
      return [
        horizonX + (x + .018 * smoothX) * stageScale * depth,
        horizonY + (.53 - elevation) * height * depth
      ];
    }
    function pathThrough(points) {
      context.beginPath();
      for (let i = 0; i < points.length; i++) {
        if (i === 0) context.moveTo(points[i][0], points[i][1]);
        else context.lineTo(points[i][0], points[i][1]);
      }
      context.stroke();
    }
    // Distant telemetry nodes drift more slowly than the board beneath them.
    for (const star of dust) {
      const x = star.x * width + smoothX * star.depth * 7;
      const y = loop(star.y * (height + 25) - drift * 11 * star.depth + smoothY * 4, height + 25) - 12;
      context.fillStyle = star.violet ? "rgb(159 154 250 / .37)" : "rgb(109 203 232 / .41)";
      const r = .40 + star.depth * .74;
      context.fillRect(x, y, r, r);
      if (star.depth > .86) {
        context.fillStyle = "rgb(132 200 247 / .16)";
        context.fillRect(x - 2.5, y + .3, 6, .6);
        context.fillRect(x + .3, y - 2.5, .6, 6);
      }
    }
    context.lineWidth = .7;
    // Etched registration lines on a receding substrate.
    for (let x = -2.8; x <= 2.8; x += .26) {
      context.strokeStyle = "rgb(92 143 199 / .10)";
      pathThrough([project(x, -.26), project(x, 5.1)]);
    }
    for (let z = -.16; z < 5.2; z += .42) {
      context.strokeStyle = "rgb(87 137 185 / " + (.12 / (1 + z * .7)) + ")";
      pathThrough([project(-2.4, z), project(2.4, z)]);
    }
    for (const trace of traces) {
      const pts = trace.route.map(([x,z]) => project(x, z, .013));
      const ink = trace.violet ? "141 146 252" : "70 198 226";
      context.lineWidth = trace.packet ? 1.05 : .8;
      context.strokeStyle = "rgb(" + ink + " / " + (trace.packet ? ".33" : ".17") + ")";
      pathThrough(pts);
      const via = pts[3];
      context.fillStyle = "rgb(" + ink + " / .44)";
      context.fillRect(via[0] - 1, via[1] - 1, 2, 2);
      if (!trace.packet) continue;
      const t = loop(elapsed * .000058 + trace.phase, 1) * (pts.length - 1);
      const k = Math.floor(t);
      const fraction = t - k;
      const start = pts[k], end = pts[k + 1];
      const px = start[0] + (end[0] - start[0]) * fraction;
      const py = start[1] + (end[1] - start[1]) * fraction;
      if (px < -5 || px > width + 5 || py < 0 || py > height + 5) continue;
      const speed = Math.hypot(end[0] - start[0], end[1] - start[1]);
      const trail = Math.min(.22, 12 / Math.max(1, speed), fraction);
      const tail = [px - (end[0] - start[0]) * trail, py - (end[1] - start[1]) * trail];
      const glow = context.createRadialGradient(px, py, 0, px, py, 6);
      glow.addColorStop(0, "rgb(" + ink + " / .38)");
      glow.addColorStop(1, "rgb(" + ink + " / 0)");
      context.fillStyle = glow;
      context.fillRect(px - 6, py - 6, 12, 12);
      context.strokeStyle = "rgb(" + ink + " / .74)";
      context.lineWidth = 1.2;
      pathThrough([tail, [px,py]]);
      context.fillStyle = "rgb(209 244 255 / .82)";
      context.fillRect(px - .85, py - .85, 1.7, 1.7);
    }
  }
  function frame(now) {
    frameId = 0;
    if (!enabled || document.hidden || !context) return;
    const interval = width < 650 ? 50 : 1000 / 28;
    if (!lastPaint || now - lastPaint >= interval) {
      elapsed += lastPaint ? Math.min(now - lastPaint, 100) : 0;
      lastPaint = now;
      drift += (targetScroll - drift) * .10;
      smoothX += (pointX - smoothX) * .07;
      smoothY += (pointY - smoothY) * .07;
      paint();
    }
    frameId = requestAnimationFrame(frame);
  }
  function syncFrame() {
    if (frameId) cancelAnimationFrame(frameId);
    frameId = 0;
    lastPaint = 0;
    if (enabled && !document.hidden && context) frameId = requestAnimationFrame(frame);
  }
  const selector = ".section-head,.project,.exp-row,.toolbox dl>div,.about-left,.contact-layout,.degree,.cert-row,.practice,.project-art";
  function setupEntrances() {
    if (observer) observer.disconnect();
    document.querySelectorAll(".motion-enter").forEach(el => el.classList.remove("motion-enter"));
    if (!enabled || !("IntersectionObserver" in window)) return;
    observer = new IntersectionObserver(entries => {
      let order = 0;
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const element = entry.target;
        element.style.setProperty("--field-delay", String(Math.min(order++, 3) * 45) + "ms");
        element.classList.add("motion-enter");
        element.dataset.motionSeen = "true";
        observer.unobserve(element);
      }
    }, { rootMargin: "0px 0px -1% 0px", threshold: .025 });
    document.querySelectorAll(selector).forEach(el => {
      if (el.dataset.motionSeen !== "true") observer.observe(el);
    });
  }
  function applyPreference() {
    root.dataset.motion = enabled ? "on" : "off";
    if (button) {
      button.textContent = enabled ? "Motion on" : "Motion off";
      button.setAttribute("aria-pressed", String(enabled));
    }
    if (!enabled) {
      smoothX = 0; smoothY = 0;
      drift = targetScroll;
      paint();
    }
    setupEntrances();
    syncFrame();
  }
  if (button) button.addEventListener("click", () => {
    enabled = !enabled;
    try { localStorage.setItem(storageKey, enabled ? "on" : "off"); } catch {}
    applyPreference();
  });
  function systemChanged() {
    let stored;
    try { stored = localStorage.getItem(storageKey); } catch {}
    enabled = !system.matches && stored !== "off";
    applyPreference();
  }
  if (system.addEventListener) system.addEventListener("change", systemChanged);
  else if (system.addListener) system.addListener(systemChanged);

  function setScroll() { targetScroll = Math.min(20, Math.max(0, window.scrollY / 820)); }
  window.addEventListener("scroll", setScroll, { passive: true });
  window.addEventListener("pointermove", event => {
    if (!enabled || !pointer.matches || !width || !height) return;
    pointX = 2 * event.clientX / width - 1;
    pointY = 2 * event.clientY / height - 1;
  }, { passive: true });
  document.documentElement.addEventListener("pointerleave", () => { pointX = 0; pointY = 0; });
  document.addEventListener("visibilitychange", syncFrame);
  window.addEventListener("resize", sizeCanvas, { passive: true });
  setScroll();
  drift = targetScroll;
  sizeCanvas();
  applyPreference();
})();
