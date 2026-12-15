import { requestPortfolio } from "./service.js";

async function countLoad() {
  const label = document.querySelector("[data-hits]");
  if (!label) return;
  try {
    const response = await requestPortfolio("/hits", { signal: AbortSignal.timeout(6000) });
    if (!response.ok) return;
    const { total } = await response.json();
    if (!Number.isSafeInteger(total) || total < 1) return;
    const format = new Intl.NumberFormat("en-IN");
    label.textContent = format.format(total) + (total === 1 ? " hit" : " hits");
    label.hidden = false;
  } catch {
    // Don't show a made-up total if the counter is unreachable.
  }
}

if (document.prerendering) document.addEventListener("prerenderingchange", countLoad, { once: true });
else countLoad();

// Keep the native cursor. A short, theme-coloured wake follows mouse motion.
const motion = matchMedia("(any-pointer: fine) and (prefers-reduced-motion: no-preference)");
let stop;
function followMouse() {
  const events = new AbortController();
  const options = { passive: true, signal: events.signal };
  const layer = document.createElement("div");
  layer.setAttribute("aria-hidden", "true");
  layer.className = "pointer-wake";
  layer.style.cssText =
    "position:fixed;inset:0;pointer-events:none;z-index:9999;overflow:hidden;contain:strict;color:var(--accent,var(--blue));";
  function particle(size, style) {
    const el = document.createElement("i");
    el.style.cssText = `position:absolute;left:0;top:0;width:${size}px;height:${size}px;border-radius:50%;opacity:0;${style}`;
    layer.append(el);
    return el;
  }
  const ring = particle(24, "border:1.5px solid currentColor;");
  const dots = Array.from({ length: 7 }, () => particle(5, "background:currentColor;"));
  document.body.append(layer);
  let x,
    y,
    last = 0,
    frame = 0,
    hover = false;
  const trail = [];
  function clear() {
    cancelAnimationFrame(frame);
    frame = last = trail.length = 0;
    layer.hidden = true;
  }
  function draw(now) {
    frame = 0;
    const age = Math.max(0, now - last);
    if (age >= 320) return clear();
    const head = trail[0];
    const dx = x - head.x,
      dy = y - head.y;
    const stretch = Math.min(0.85, Math.hypot(dx, dy) / 65);
    const radius = hover ? 1.48 : 1;
    ring.style.transform = `translate3d(${x - 12 - dx * 0.22}px,${y - 12 - dy * 0.22}px,0) rotate(${Math.atan2(dy, dx)}rad) scale(${radius + stretch},${radius - stretch * 0.35})`;
    ring.style.opacity = (hover ? 0.88 : 0.64) * Math.min(1, (320 - age) / 170);
    trail.unshift({ x, y });
    trail.length = Math.min(trail.length, dots.length + 1);
    dots.forEach((dot, i) => {
      const point = trail[i + 1];
      if (!point || Math.hypot(point.x - x, point.y - y) < 9) {
        dot.style.opacity = 0;
        return;
      }
      const strength = 1 - i / dots.length;
      dot.style.opacity = strength * 0.72;
      dot.style.transform = `translate3d(${point.x - 2.5}px,${point.y - 2.5}px,0) scale(${strength})`;
    });
    frame = requestAnimationFrame(draw);
  }
  window.addEventListener(
    "pointermove",
    (event) => {
      if (
        event.pointerType !== "mouse" ||
        event.target.closest("dialog,textarea,input,[contenteditable]")
      )
        return clear();
      x = event.clientX;
      y = event.clientY;
      hover = !!event.target.closest("a,button,select,[role=button]");
      last = performance.now();
      if (!frame) {
        layer.hidden = false;
        trail.push({ x, y });
        frame = requestAnimationFrame(draw);
      }
    },
    options,
  );
  window.addEventListener(
    "pointerdown",
    (event) => {
      if (event.pointerType !== "mouse" || event.button !== 0 || layer.hidden) return;
      const wave = particle(24, "border:2px solid currentColor;");
      const pos = `translate3d(${event.clientX - 12}px,${event.clientY - 12}px,0)`;
      wave.animate(
        [
          { transform: pos + " scale(.35)", opacity: 0.9 },
          { transform: pos + " scale(2.3)", opacity: 0 },
        ],
        { duration: 300, easing: "ease-out" },
      ).onfinish = () => wave.remove();
    },
    options,
  );
  document.documentElement.addEventListener("pointerleave", clear, options);
  window.addEventListener("blur", clear, options);
  return () => {
    clear();
    events.abort();
    layer.remove();
  };
}
function syncMotion() {
  stop?.();
  stop = motion.matches ? followMouse() : null;
}
motion.addEventListener("change", syncMotion);
syncMotion();
