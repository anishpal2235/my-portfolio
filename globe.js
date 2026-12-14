// Orthographic projection. Sample the land once, then rotate the points in 3D.
(() => {
  const canvas = document.querySelector("#globe");
  const ctx = canvas.getContext("2d");
  const control = document.querySelector(".motion");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const { sin, cos, PI } = Math;
  const rad = PI / 180;
  const tilt = 18 * rad;
  const land = [];
  function vector(lat, lon) {
    return [cos(lat * rad) * sin(lon * rad), sin(lat * rad), cos(lat * rad) * cos(lon * rad)];
  }
  for (const [lat, count, ...spans] of landRows) {
    for (let i = 0; i < spans.length; i += 2) {
      for (let j = spans[i]; j < spans[i + 1]; j++) land.push(vector(lat, (j * 360) / count));
    }
  }

  let dark,
    scale,
    angle = 65 * rad,
    time = 0,
    paused = reduced.matches,
    visible = false,
    dragging = null;
  let frame,
    previous = 0,
    ca,
    sa;
  const ct = cos(tilt),
    st = sin(tilt);
  const R = 192;
  function project([x, y, z]) {
    const depth = z * ca + x * sa;
    return [R * (x * ca - z * sa), R * (depth * st - y * ct), depth * ct + y * st];
  }
  function dot(x, y, r, color) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, 2 * PI);
    ctx.fillStyle = color;
    ctx.fill();
  }
  function glow(x, y, r, color) {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, color);
    g.addColorStop(1, color.slice(0, 7) + "00");
    dot(x, y, r, g);
  }
  function beacon(x, y, r) {
    glow(x, y, r * 4.5, dark ? "#398cff" : "#528bff99");
    dot(x, y, r + 1.6, "#ffffffd9");
    dot(x, y, r, dark ? "#86d8ff" : "#2460ff");
    dot(x - r * 0.24, y - r * 0.24, r * 0.42, "#ffe");
  }

  function sphere() {
    glow(0, 0, 243, dark ? "#244aeb" : "#739dff90");
    const g = ctx.createRadialGradient(-55, -75, 4, -30, -35, 240);
    const colors = dark
      ? ["#172f69", "#102761", "#102254", "#315890"]
      : ["#ffffff", "#edf6ff", "#d0e3ff", "#9cbfff"];
    [0, 0.54, 0.83, 1].forEach((stop, i) => g.addColorStop(stop, colors[i]));
    dot(0, 0, R, g);
    ctx.save();
    ctx.clip();
    ctx.lineWidth = 0.55;
    ctx.strokeStyle = dark ? "#70baff47" : "#478afe45";
    ctx.beginPath();
    for (let n = -75; n <= 75; n += 15) {
      for (let t = 0; t <= 360; t += 3) {
        const [x, y] = project(vector(n, t));
        if (!t) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
    }
    for (let n = 0; n < 180; n += 15) {
      for (let t = 0; t <= 360; t += 3) {
        const [x, y] = project(vector(t, n));
        if (!t) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
    }
    ctx.stroke();
    // Group points by depth to keep canvas state changes inexpensive.
    const paths = Array.from({ length: 9 }, () => new Path2D());
    for (const pos of land) {
      const [x, y, z] = project(pos);
      if (z < 0) continue;
      const path = paths[Math.floor(8 * z)];
      const size = 0.64 + z * 0.68;
      path.moveTo(x + size, y);
      path.arc(x, y, size, 0, PI * 2);
    }
    paths.forEach((path, i) => {
      ctx.fillStyle = dark
        ? "hsl(209 100% " + (54 + i * 3) + "%)"
        : "hsl(222 97% " + (70 - i * 2.3) + "%)";
      ctx.fill(path);
    });
    ctx.restore();
    ctx.strokeStyle = dark ? "#91ccff" : "#94bcff";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(0, 0, R, 0, 2 * PI);
    ctx.stroke();
  }

  const cities = [
    [19, 73],
    [51, 0],
    [1, 104],
    [35, 140],
    [25, 55],
    [-1, 37],
    [55, 38],
    [40, 116],
    [-33, 151],
    [37, -122],
    [41, -74],
    [-23, -46],
    [30, 31],
    [52, 13],
    [-26, 28],
    [23, 90],
  ];
  const routes = [
    [0, 1],
    [0, 2],
    [0, 3],
    [0, 4],
    [0, 5],
    [0, 6],
    [2, 8],
    [3, 7],
    [3, 9],
    [4, 12],
    [5, 14],
    [6, 7],
    [6, 13],
    [9, 10],
    [10, 1],
    [10, 11],
    [12, 1],
    [12, 5],
    [15, 2],
  ];
  function connections() {
    const points = cities.map((city) => project(vector(...city)));
    routes.forEach(([start, end], i) => {
      const [x, y, z] = points[start],
        [a, b, c] = points[end];
      if (z < 0 || c < 0) return;
      const d = Math.hypot(a - x, b - y);
      const midX = (x + a) / 2 + (b - y) * 0.12,
        midY = (y + b) / 2 - d * 0.45;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(midX, midY, a, b);
      ctx.strokeStyle = dark ? "#b5dfffbd" : "#1853fdac";
      ctx.lineWidth = 1.15;
      ctx.stroke();
      const t = (time * 0.16 + i * 0.38) % 1,
        u = 1 - t;
      dot(
        u * u * x + 2 * t * u * midX + t * t * a,
        u * u * y + 2 * t * u * midY + t * t * b,
        1.85,
        "#fff",
      );
    });
    points.forEach(([x, y, z], i) => {
      if (z > 0.04) beacon(x, y, i === 0 ? 6 : 3.6);
    });
  }

  function satellite(x, y, rotation, size) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rotation);
    ctx.scale(size, size);
    ctx.fillStyle = "#6b89b8";
    ctx.fillRect(-25, -2, 50, 4);
    for (const side of [-1, 1]) {
      ctx.save();
      ctx.scale(side, 1);
      const blue = ctx.createLinearGradient(14, -12, 45, 12);
      blue.addColorStop(0, "#0b2e80");
      blue.addColorStop(0.53, "#286af8");
      blue.addColorStop(1, "#091f61");
      ctx.fillStyle = blue;
      ctx.fillRect(15, -11, 35, 22);
      ctx.strokeStyle = "#bfdfff";
      ctx.lineWidth = 0.85;
      ctx.strokeRect(15, -11, 35, 22);
      ctx.beginPath();
      for (let i = 1; i <= 5; i++) {
        ctx.moveTo(15 + (35 * i) / 6, -11);
        ctx.lineTo(15 + (35 * i) / 6, 11);
      }
      for (let i of [-4, 4]) {
        ctx.moveTo(15, i);
        ctx.lineTo(50, i);
      }
      ctx.stroke();
      ctx.fillStyle = "#0b2661";
      ctx.fillRect(15, 11, 35, 1.8);
      ctx.restore();
    }
    ctx.fillStyle = "#243f79";
    ctx.fillRect(-9, -12, 18, 25);
    ctx.fillStyle = "#fff";
    ctx.fillRect(-9, -12, 14, 22);
    ctx.fillStyle = "#bfd4f6";
    ctx.fillRect(-9, -8, 14, 14);
    ctx.fillStyle = "#ebaf40";
    ctx.fillRect(-9, -5, 14, 8);
    ctx.fillStyle = "#193367";
    ctx.fillRect(-4, 12, 8, 5);
    ctx.fillStyle = "#688eca";
    ctx.beginPath();
    ctx.arc(0, 23, 10, PI, 2 * PI);
    ctx.fill();
    ctx.fillStyle = "#fff";
    ctx.beginPath();
    ctx.ellipse(0, 23, 10, 3, 0, 0, PI * 2);
    ctx.fill();
    dot(0, 25, 2, "#ffc556");
    ctx.restore();
  }
  function orbit(a, b, rotation, phase, front, craft) {
    ctx.save();
    ctx.rotate(rotation);
    ctx.beginPath();
    const from = front ? 0 : PI;
    ctx.ellipse(0, 0, a, b, 0, from, from + PI);
    ctx.lineWidth = front ? 1.35 : 1.1;
    ctx.strokeStyle = dark ? "#72b4ffad" : front ? "#3167ffc9" : "#5587ff94";
    ctx.stroke();
    const t = phase + time * 0.043;
    if (sin(t) >= 0 === front) {
      if (craft) satellite(a * cos(t), b * sin(t), 0.92, 0.88);
      else beacon(a * cos(t), b * sin(t), 5.4);
    }
    if (sin(t) < 0 === front) beacon(-a * cos(t), -b * sin(t), 4.1);
    ctx.restore();
  }
  function draw() {
    dark = document.documentElement.dataset.theme === "dark";
    ca = cos(angle);
    sa = sin(angle);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(scale, 0, 0, scale, canvas.width / 2, canvas.height / 2);
    ctx.save();
    ctx.translate(0, 228);
    ctx.scale(1, 0.087);
    glow(0, 0, 184, "#236aff3b");
    ctx.restore();
    for (let i = 1; i <= 95; i++) {
      const t = i * 2.4,
        distance = 210 + (105 * (sin(i * 742) + 1)) / 2;
      const x = distance * cos(t),
        y = distance * sin(t) * 0.85;
      if (i % 11 === 0) {
        ctx.fillStyle = "#578efe95";
        ctx.fillRect(x - 4, y, 9, 1);
        ctx.fillRect(x, y - 4, 1, 9);
      } else dot(x, y, 0.7 + (i % 5) * 0.34, "#407fff85");
    }
    for (const front of [false, true]) {
      if (front) {
        sphere();
        connections();
      }
      orbit(305, 84, -0.49, -0.46, front, true);
      orbit(279, 107, 0.51, 2.95, front, false);
      orbit(241, 92, -1.09, 1.88, front, false);
    }
  }

  function animate(now) {
    if (previous && now - previous < 32) {
      frame = requestAnimationFrame(animate);
      return;
    }
    const step = previous ? Math.min(0.1, (now - previous) / 1000) : 0;
    previous = now;
    time += step;
    if (!dragging) angle += step * 0.016;
    draw();
    frame = requestAnimationFrame(animate);
  }
  function update() {
    cancelAnimationFrame(frame);
    previous = 0;
    control.setAttribute("aria-label", paused ? "Play animation" : "Pause animation");
    control.querySelector("use").setAttribute("href", paused ? "#play" : "#pause");
    draw();
    if (!paused && visible && !document.hidden) frame = requestAnimationFrame(animate);
  }
  function resize() {
    const dpi = Math.min(2.5, Math.max(1.5, devicePixelRatio));
    canvas.width = Math.round(canvas.clientWidth * dpi);
    canvas.height = Math.round(canvas.clientHeight * dpi);
    scale = Math.min(canvas.width / 626, canvas.height / 540);
    draw();
  }
  resize();
  new ResizeObserver(resize).observe(canvas);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    update();
  }).observe(canvas);
  new MutationObserver(draw).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme"],
  });
  document.addEventListener("visibilitychange", update);
  reduced.addEventListener("change", () => {
    paused = reduced.matches;
    update();
  });
  control.onclick = () => {
    paused = !paused;
    update();
  };
  canvas.onpointerdown = (e) => {
    canvas.setPointerCapture(e.pointerId);
    dragging = { x: e.clientX, angle };
  };
  canvas.onpointermove = (e) => {
    if (!dragging) return;
    angle = dragging.angle - ((e.clientX - dragging.x) * 5) / canvas.clientWidth;
    draw();
  };
  canvas.onlostpointercapture = () => {
    dragging = null;
  };
  canvas.onkeydown = (e) => {
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
      e.preventDefault();
      angle += e.key === "ArrowLeft" ? 0.16 : -0.16;
      draw();
    }
  };
})();
