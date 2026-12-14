// Draw only glyphs on the canvas. The source photo doubles as a no-script fallback.
(() => {
  const figure = document.querySelector("#portrait");
  const slot = figure.parentNode;
  const viewer = document.querySelector("#portrait-view");
  const img = figure.querySelector("img");
  const canvas = figure.querySelector("canvas");
  const toolbar = figure.querySelector("figcaption");
  const [ascii, photo, ripple, enlarge] = toolbar.querySelectorAll("button");
  const ctx = canvas.getContext("2d");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const cols = 116,
    rows = 68,
    dx = 12,
    dy = 18;
  const width = cols * dx,
    height = rows * dy;
  const still = document.createElement("canvas");
  const cells = [];
  const ramp = [" ", ".", ":", "~-", "/|", "+=", "i!", "xv", "oc", "Zs", "XK", "0O", "W8", "%#", "@"];
  const bg = "#060f22";

  function prepare(c) {
    c.font = 'bold 19px Consolas, "Courier New", monospace';
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillStyle = bg;
    c.fillRect(0, 0, width, height);
  }

  function render() {
    if (!ctx || !img.naturalWidth) return;
    const sample = document.createElement("canvas");
    sample.width = cols;
    sample.height = rows;
    const sampler = sample.getContext("2d");
    sampler.imageSmoothingQuality = "high";
    // Match the head-and-shoulders framing of the photo in CSS.
    const cropHeight = (img.naturalWidth * 458) / 522;
    const top = (img.naturalHeight - cropHeight) * 0.25;
    sampler.drawImage(img, 0, top, img.naturalWidth, cropHeight, 0, 0, cols, rows);
    let pixels;
    try {
      pixels = sampler.getImageData(0, 0, cols, rows).data;
    } catch {
      // A local file preview may disallow reading pixels. Keep the original image.
      return;
    }
    still.width = canvas.width = width;
    still.height = canvas.height = height;
    const backing = still.getContext("2d");
    prepare(backing);
    prepare(ctx);
    for (let i = 0; i < cols * rows; i++) {
      const x = ((i % cols) + 0.5) * dx;
      const y = (Math.floor(i / cols) + 0.5) * dy;
      const r = pixels[i * 4],
        g = pixels[i * 4 + 1],
        b = pixels[i * 4 + 2];
      const light = (0.25 * r + 0.6 * g + 0.15 * b) / 255;
      const noise = (Math.sin(i * 193.7) * 3427.4) % 1;
      // Preserve contrast in the face and give the neutral background a cool tint.
      const warm = r > g + 18 && b < g;
      const tone = light ** 0.68 * (warm ? 1.12 : 0.85);
      const value = Math.max(0, Math.min(1, tone + noise * 0.065));
      const options = ramp[Math.round(value * (ramp.length - 1))];
      const glyph = options[(i * 13 + Math.floor(i / cols)) % options.length];
      const color = warm
        ? `rgb(${r * 1.26},${g * 1.16},${b * 1.08})`
        : `rgb(${r * 0.55},${g * 1.05 + 14},${b * 1.32 + 58})`;
      cells.push({ x, y, color, glyph });
      backing.fillStyle = color;
      backing.fillText(glyph, x, y);
    }
    ctx.drawImage(still, 0, 0);
    img.hidden = true;
    canvas.hidden = toolbar.hidden = false;
  }

  // Only the cells around the pointer or in a click wave need to move.
  const symbols = "01#@*+=<>/%$";
  let hover,
    wave,
    frame,
    previous = 0;

  function drawEffect(x, y, radius, band, opacity, now, isHover) {
    const edge = radius + band;
    const x0 = Math.max(0, Math.floor((x - edge) / dx));
    const x1 = Math.min(cols, Math.ceil((x + edge) / dx));
    const y0 = Math.max(0, Math.floor((y - edge) / dy));
    const y1 = Math.min(rows, Math.ceil((y + edge) / dy));
    const active = [];
    ctx.fillStyle = bg;
    for (let row = y0; row < y1; row++) {
      for (let col = x0; col < x1; col++) {
        const index = row * cols + col;
        const cell = cells[index];
        const distance = Math.hypot(cell.x - x, cell.y - y);
        const weight = (1 - Math.abs(distance - radius) / band) * opacity;
        if (weight <= 0) continue;
        ctx.fillRect(col * dx, row * dy, dx, dy);
        active.push({ cell, index, weight, distance });
      }
    }
    // Clear the affected cells first so a moving glyph can cross into a neighbor.
    for (const { cell, index, weight, distance } of active) {
      const phase = now * 0.005 - distance * 0.035;
      const shift = reduced.matches ? 0 : weight * (isHover ? 23 : 9);
      const px = cell.x + shift * Math.cos(phase + cell.y * 0.017);
      const py = cell.y + shift * Math.sin(phase + cell.x * 0.017);
      const symbol =
        !reduced.matches && weight > 0.35
          ? symbols[(index * 7 + Math.floor(now / 100 + distance / 17)) % symbols.length]
          : cell.glyph;
      ctx.fillStyle = cell.color;
      ctx.fillText(symbol, px, py);
      ctx.globalAlpha = weight;
      ctx.fillStyle = weight > 0.65 ? "#edffff" : "#67eaff";
      ctx.fillText(symbol, px, py);
      ctx.globalAlpha = 1;
    }
  }

  function schedule() {
    if (!frame) frame = requestAnimationFrame(animate);
  }
  function animate(now) {
    frame = null;
    if (now - previous < 32) return schedule();
    previous = now;
    ctx.drawImage(still, 0, 0);
    if (wave) {
      const t = Math.max(0, (now - wave.start) / 1150);
      if (t >= 1) wave = null;
      else drawEffect(wave.x, wave.y, reduced.matches ? 0 : wave.reach * t, 140, 1 - t * t, now, false);
    }
    if (hover) {
      const opacity = hover.left ? 1 - (now - hover.left) / 260 : 1;
      if (opacity <= 0) hover = null;
      else drawEffect(hover.x, hover.y, 0, 195, opacity, now, true);
    }
    if (wave || (hover && (!reduced.matches || hover.left))) schedule();
  }
  function reset() {
    if (!cells.length) return;
    hover = wave = null;
    cancelAnimationFrame(frame);
    frame = null;
    ctx.drawImage(still, 0, 0);
  }
  function pulse(x, y) {
    const reach = Math.hypot(Math.max(width - x, x), Math.max(height - y, y)) + 140;
    wave = { x, y, reach, start: performance.now() };
    schedule();
  }
  function position(event) {
    const box = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - box.left) * width) / box.width,
      y: ((event.clientY - box.top) * height) / box.height,
    };
  }
  function track(event) {
    if (event.pointerType === "touch") return;
    hover = position(event);
    schedule();
  }
  function leave() {
    if (!hover) return;
    hover.left = performance.now();
    schedule();
  }
  canvas.addEventListener("pointerenter", track);
  canvas.addEventListener("pointermove", track);
  canvas.addEventListener("pointerleave", leave);
  canvas.addEventListener("pointercancel", leave);
  canvas.addEventListener("pointerdown", (event) => {
    const { x, y } = position(event);
    pulse(x, y);
  });
  window.addEventListener("blur", reset);
  reduced.addEventListener("change", reset);
  ripple.onclick = () => pulse(width / 2, height / 2);
  function showPhoto(original) {
    reset();
    canvas.hidden = ripple.hidden = original;
    img.hidden = !original;
    ascii.setAttribute("aria-pressed", !original);
    photo.setAttribute("aria-pressed", original);
  }
  ascii.onclick = () => showPhoto(false);
  photo.onclick = () => showPhoto(true);
  const expandIcon = enlarge.innerHTML;
  enlarge.onclick = () => {
    reset();
    if (viewer.open) return viewer.close();
    slot.style.height = slot.offsetHeight + "px";
    viewer.append(figure);
    enlarge.innerHTML = '<svg aria-hidden="true"><use href="#close"/></svg>';
    enlarge.setAttribute("aria-label", "Close portrait");
    viewer.showModal();
    enlarge.focus();
  };
  viewer.addEventListener("close", () => {
    reset();
    slot.append(figure);
    slot.style.height = "";
    enlarge.innerHTML = expandIcon;
    enlarge.setAttribute("aria-label", "Expand portrait");
    enlarge.focus({ preventScroll: true });
  });
  viewer.onclick = (event) => {
    if (event.target === viewer) viewer.close();
  };
  if (img.complete) render();
  else img.addEventListener("load", render, { once: true });
})();
