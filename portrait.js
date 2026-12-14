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
  let frame,
    lastMove = 0;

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
    // A closer crop gives the eyes, hair and shirt enough cells to read at phone sizes.
    sampler.drawImage(img, 15, 28, 340, 298, 0, 0, cols, rows);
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
      // Lift warm midtones and blue shadows while keeping the sky subdued.
      const warm = r > g + 6;
      const blue = b > r + 31 && light < 0.45;
      const tone = Math.sqrt(light) * (warm ? 1.48 : blue ? 1.48 : 0.82);
      const value = Math.max(0, Math.min(1, tone + noise * 0.105));
      const options = ramp[Math.round(value * (ramp.length - 1))];
      const glyph = options[(i * 13 + Math.floor(i / cols)) % options.length];
      const color = warm
        ? `rgb(${r * 2},${g * 1.73},${b * 1.12})`
        : blue
          ? `rgb(${r * 2 + 22},${g * 3.4 + 38},${b * 2.6 + 30})`
          : `rgb(${r * 0.83 - 66},${g * 1.3 - 78},${b * 1.5 - 50})`;
      cells.push({ x, y, color, glyph });
      backing.fillStyle = color;
      backing.fillText(glyph, x, y);
    }
    ctx.drawImage(still, 0, 0);
    img.hidden = true;
    canvas.hidden = toolbar.hidden = false;
  }

  // Reuse the static glyph layer between interactions, redrawing only the affected area.
  function pulse(x, y, large) {
    cancelAnimationFrame(frame);
    const start = performance.now();
    const reach = large ? Math.hypot(Math.max(width - x, x), Math.max(height - y, y)) + 140 : 270;
    const duration = large ? 1150 : 510;
    function animate(now) {
      ctx.drawImage(still, 0, 0);
      const t = Math.min(1, (now - start) / duration);
      if (t >= 1) return;
      const radius = reduced.matches ? 0 : reach * t;
      const band = reduced.matches ? 260 : 120;
      const edge = radius + band;
      const x0 = Math.max(0, Math.floor((x - edge) / dx));
      const x1 = Math.min(cols, Math.ceil((x + edge) / dx));
      const y0 = Math.max(0, Math.floor((y - edge) / dy));
      const y1 = Math.min(rows, Math.ceil((y + edge) / dy));
      for (let row = y0; row < y1; row++) {
        for (let col = x0; col < x1; col++) {
          const cell = cells[row * cols + col];
          const distance = Math.hypot(cell.x - x, cell.y - y);
          const strength = (1 - Math.abs(distance - radius) / band) * (1 - t * t);
          if (strength <= 0) continue;
          ctx.fillStyle = bg;
          ctx.fillRect(col * dx, row * dy, dx, dy);
          const wave = "+*#@01";
          const symbol =
            !reduced.matches && strength > 0.5
              ? wave[(row * 7 + col + Math.floor(15 * t)) % wave.length]
              : cell.glyph;
          ctx.fillStyle = strength > 0.6 ? "#e0fcff" : "#48d9ff";
          ctx.globalAlpha = strength;
          ctx.fillText(symbol, cell.x, cell.y);
          ctx.globalAlpha = 1 - strength;
          ctx.fillStyle = cell.color;
          ctx.fillText(cell.glyph, cell.x, cell.y);
          ctx.globalAlpha = 1;
        }
      }
      frame = requestAnimationFrame(animate);
    }
    frame = requestAnimationFrame(animate);
  }

  function interact(event) {
    const box = canvas.getBoundingClientRect();
    pulse(
      ((event.clientX - box.left) * width) / box.width,
      ((event.clientY - box.top) * height) / box.height,
      event.type === "pointerdown",
    );
  }
  canvas.addEventListener("pointerdown", interact);
  canvas.addEventListener("pointermove", (event) => {
    if (event.buttons || event.pointerType === "touch" || event.timeStamp - lastMove < 45) return;
    lastMove = event.timeStamp;
    interact(event);
  });
  ripple.onclick = () => pulse(width / 2, height / 2, true);
  function showPhoto(original) {
    canvas.hidden = ripple.hidden = original;
    img.hidden = !original;
    ascii.setAttribute("aria-pressed", !original);
    photo.setAttribute("aria-pressed", original);
  }
  ascii.onclick = () => showPhoto(false);
  photo.onclick = () => showPhoto(true);
  const expandIcon = enlarge.innerHTML;
  enlarge.onclick = () => {
    if (viewer.open) return viewer.close();
    slot.style.height = slot.offsetHeight + "px";
    viewer.append(figure);
    enlarge.innerHTML = '<svg aria-hidden="true"><use href="#close"/></svg>';
    enlarge.setAttribute("aria-label", "Close portrait");
    viewer.showModal();
    enlarge.focus();
  };
  viewer.addEventListener("close", () => {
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
