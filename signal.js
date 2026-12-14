// Signal Snake. One grid step per tick and one buffered turn per step.
const game = document.querySelector("#arcade");
const board = document.querySelector("#board");
const ctx = board.getContext("2d");
const pause = document.querySelector("#pause");
const info = document.querySelector("#game-info");
const points = document.querySelector("#points");
const w = 20,
  h = 14,
  unit = 24;
const directions = { left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1] };
let trail, target, dir, queued, timer, ended, swipe;
const same = (a, b) => a[0] === b[0] && a[1] === b[1];
function place() {
  const free = [];
  for (let x = 0; x < w; x++)
    for (let y = 0; y < h; y++) {
      if (!trail.some((p) => same(p, [x, y]))) free.push([x, y]);
    }
  target = free[Math.floor(Math.random() * free.length)];
}
function draw() {
  const theme = getComputedStyle(game);
  const color = (key) => theme.getPropertyValue("--" + key).trim();
  ctx.fillStyle = color("bg");
  ctx.fillRect(0, 0, board.width, board.height);
  ctx.fillStyle = color("muted");
  ctx.globalAlpha = 0.3;
  for (let i = 0; i < w; i++)
    for (let j = 0; j < h; j++) ctx.fillRect(i * unit + 11, j * unit + 11, 2, 2);
  ctx.globalAlpha = 1;
  if (target) {
    ctx.strokeStyle = color("secondary");
    ctx.lineWidth = 2;
    for (const r of [3, 9]) {
      ctx.beginPath();
      ctx.arc(target[0] * unit + 12, target[1] * unit + 12, r, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
  ctx.fillStyle = color("accent");
  trail.forEach(([x, y], i) => {
    ctx.globalAlpha = i === 0 ? 1 : 0.8 - (0.42 * i) / trail.length;
    ctx.beginPath();
    ctx.roundRect(x * unit + 2, y * unit + 2, 20, 20, 5);
    ctx.fill();
  });
  ctx.globalAlpha = 1;
  ctx.fillStyle = color("bg");
  const [x, y] = trail[0],
    [a, b] = dir;
  for (const side of [-4, 4])
    ctx.fillRect(x * unit + 10 + a * 5 + b * side, y * unit + 10 + b * 5 + a * side, 4, 4);
  points.textContent = "Score " + (trail.length - 3);
}
function stop() {
  clearTimeout(timer);
  timer = null;
  pause.textContent = ended ? "Replay" : "Resume";
  info.textContent = ended
    ? target
      ? "Signal lost. Try again!"
      : "All signals collected!"
    : "Paused. Press Space to resume.";
}
function tick() {
  dir = queued;
  const head = [trail[0][0] + dir[0], trail[0][1] + dir[1]];
  const found = same(head, target);
  if (
    head[0] < 0 ||
    head[0] >= w ||
    head[1] < 0 ||
    head[1] >= h ||
    trail.slice(0, found ? trail.length : -1).some((p) => same(head, p))
  ) {
    ended = true;
    stop();
    return;
  }
  if (!found) trail.pop();
  trail.unshift(head);
  if (found) place();
  draw();
  if (!target) {
    ended = true;
    stop();
    return;
  }
  timer = setTimeout(tick, Math.max(85, 205 - 5 * trail.length));
}
function initialize() {
  clearTimeout(timer);
  timer = null;
  ended = false;
  trail = [
    [8, 7],
    [7, 7],
    [6, 7],
  ];
  target = [14, 7];
  dir = queued = directions.right;
  draw();
  info.textContent = "Use arrows, WASD or swipe to collect the signals.";
  pause.textContent = "Start";
}
function play() {
  if (timer) {
    stop();
    return;
  }
  if (ended) initialize();
  pause.textContent = "Pause";
  info.textContent = "Avoid the walls and your trail. Space pauses.";
  timer = setTimeout(tick, 190);
}
function turn(name) {
  const d = directions[name];
  if (ended || (d[0] === -dir[0] && d[1] === -dir[1])) return;
  queued = d;
  if (!timer) play();
}
export function openGame() {
  game.showModal();
  initialize();
  pause.focus();
}
pause.onclick = play;
document.querySelector("#game-close").onclick = () => game.close();
game.onclose = () => {
  stop();
  document.querySelector("#command").focus({ preventScroll: true });
};
game.onclick = (e) => {
  if (e.target.dataset.dir) turn(e.target.dataset.dir);
  if (e.target === game) game.close();
};
game.addEventListener("keydown", (e) => {
  const key = e.key.toLowerCase();
  const d = {
    a: "left",
    w: "up",
    d: "right",
    s: "down",
    arrowleft: "left",
    arrowright: "right",
    arrowup: "up",
    arrowdown: "down",
  }[key];
  if (d) {
    e.preventDefault();
    turn(d);
  }
  if (key === " ") {
    e.preventDefault();
    if (!e.repeat) play();
  }
});
board.onpointerdown = (e) => {
  swipe = [e.clientX, e.clientY];
  board.setPointerCapture(e.pointerId);
};
board.onpointerup = (e) => {
  if (!swipe) return;
  const x = e.clientX - swipe[0],
    y = e.clientY - swipe[1];
  swipe = null;
  if (Math.max(Math.abs(x), Math.abs(y)) > 12)
    turn(Math.abs(x) > Math.abs(y) ? (x > 0 ? "right" : "left") : y > 0 ? "down" : "up");
};
document.addEventListener("visibilitychange", () => {
  if (document.hidden && timer) stop();
});
