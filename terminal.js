import records from "./chat/records.js";
import { search } from "./chat/search.js";
import { portfolioAnswer } from "./chat/answer.js?v=visits";
import { openGame } from "./signal.js";

const $ = (selector) => document.querySelector(selector);
const screen = $("#screen"),
  output = $("#output"),
  input = $("#command");
const palette = $("#palette"),
  banner = $("#banner"),
  quick = $("#quick");
const db = new Map(records.map((r) => [r.id, r]));
const projects = records.filter((r) => r.category === "project");
const themes = [...palette.options].map((o) => o.value);
const history = [];
let pos = 0,
  draft = "",
  previous = "",
  pending,
  audio,
  sound = false;
const started = performance.now();
const commands = {
  about: "Profile and background",
  research: "Focus at Infonet Lab",
  papers: "Preprints and DOI links",
  "projects [term]": "List or filter the project archive",
  "man <project>": "Project details by name or number",
  experience: "Roles and internships",
  education: "Degrees and dates",
  skills: "Tools and languages",
  writing: "Writing and FAQs",
  resume: "Open the résumé PDF",
  contact: "Email, phone and profiles",
  links: "Research and social profiles",
  github: "Code repositories",
  scholar: "Google Scholar",
  orcid: "Researcher ID",
  "find <term>": "Search the portfolio locally",
  "ask <question>": "Ask Gemini about Anish",
  photo: "Enlarge the interactive portrait",
  banner: "Restore the welcome screen",
  neofetch: "Portfolio system summary",
  whoami: "Current session identity",
  pwd: "Virtual home path",
  ls: "List virtual files",
  "cat <file>": "Read a portfolio file",
  "echo <text>": "Print plain text",
  "theme [name]": "List or change colors",
  "sound [on/off]": "Toggle key sounds",
  date: "Local time in Mumbai",
  uptime: "Time in this session",
  history: "Commands in this tab",
  clear: "Clear screen (Ctrl+L)",
  snake: "Play Signal Snake",
  sudo: "Request a little more power",
  help: "Command guide",
  exit: "Return to the portfolio",
};
const names = Object.keys(commands).map((k) => k.split(" ")[0]);
const files = [
  "about",
  "research",
  "projects",
  "skills",
  "experience",
  "education",
  "papers",
  "contact",
  "writing",
];
const aliases = {
  classic: "exit",
  quit: "exit",
  cv: "resume",
  publications: "papers",
  academics: "education",
  work: "experience",
  bio: "about",
  social: "links",
  themes: "theme",
  game: "snake",
  cls: "clear",
  "?": "help",
};
const node = (tag, text, cls) => {
  const el = document.createElement(tag);
  el.textContent = text;
  if (cls) el.className = cls;
  return el;
};
function line(parent, text, cls) {
  parent.append(node("p", text, cls));
}
function chip(parent, label, command, cls = "inline") {
  const button = node("button", label, cls);
  button.dataset.cmd = command;
  parent.append(button);
  return button;
}
function link(parent, label, url) {
  const a = node("a", label + " ↗");
  a.href = url.startsWith("#") ? "./" + url : url;
  if (!url.startsWith("#") && !url.startsWith("mailto:") && !url.startsWith("tel:")) {
    a.target = "_blank";
    a.rel = "noopener noreferrer";
  }
  parent.append(a);
}
function display(parent, r) {
  const item = node("div", "", "item");
  item.append(node("strong", r.title));
  line(item, r.answer);
  if (r.category === "project") line(item, r.keywords, "hint");
  link(
    item,
    r.category === "paper"
      ? "Read preprint"
      : r.url.startsWith("https://github.com/")
        ? "GitHub"
        : r.url.endsWith(".pdf")
          ? "Résumé PDF"
          : "View on site",
    r.url,
  );
  parent.append(item);
}
function setTheme(name) {
  if (!themes.includes(name)) return false;
  document.documentElement.dataset.theme = name;
  palette.value = name;
  try {
    localStorage.setItem("terminal-theme", name);
  } catch {}
  return true;
}
try {
  setTheme(localStorage.getItem("terminal-theme"));
} catch {}
palette.onchange = () => setTheme(palette.value);
function tone(high = false) {
  if (!sound || !window.AudioContext) return;
  audio ??= new AudioContext();
  const osc = audio.createOscillator(),
    gain = audio.createGain();
  osc.type = "sine";
  osc.frequency.value = high ? 920 : 480;
  gain.gain.value = 0.045;
  gain.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + 0.056);
  osc.connect(gain).connect(audio.destination);
  osc.start();
  osc.stop(audio.currentTime + 0.06);
}
function setSound(enabled) {
  sound = enabled;
  const button = $("#sound");
  button.title = enabled ? "Mute sound" : "Enable sound";
  button.setAttribute("aria-label", button.title);
  button.setAttribute("aria-pressed", String(enabled));
  button.querySelector("use").setAttribute("href", enabled ? "#volume" : "#muted");
  tone(true);
}
$("#sound").onclick = () => setSound(!sound);
if (!document.fullscreenEnabled) $("#fullscreen").hidden = true;
$("#fullscreen").onclick = async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  } catch {
    $("#fullscreen").hidden = true;
  }
};
const clock = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Kolkata",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
});
function tick() {
  const seconds = Math.floor((performance.now() - started) / 1000);
  $("#clock").textContent = clock.format(new Date()) + " IST";
  $("#uptime").textContent = [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60]
    .map((x) => String(x).padStart(2, "0"))
    .join(":");
  $("#network").textContent = navigator.onLine ? "online" : "offline";
}
tick();
setInterval(tick, 1000);

function focusPrompt(force = false) {
  if ($("dialog[open]")) return;
  if (force || matchMedia("(pointer:fine)").matches) input.focus({ preventScroll: true });
}
function scrollToResult(item) {
  const offset = item.getBoundingClientRect().top - screen.getBoundingClientRect().top;
  screen.scrollTop += offset - 14;
}
function clearScreen(showBanner = false) {
  pending?.abort();
  pending = null;
  banner.hidden = quick.hidden = !showBanner;
  output.replaceChildren();
  $("#completions").replaceChildren();
  input.value = "";
  previous = "";
  screen.scrollTop = 0;
}
function listProjects(parent, filter) {
  const matches = projects.filter((r) =>
    [r.title, r.keywords, r.answer].join(" ").toLowerCase().includes(filter),
  );
  if (!matches.length)
    return line(parent, "No projects found. Try projects satellite or projects python.");
  line(parent, matches.length + " projects · Select one or type man <number>.", "hint");
  const list = node("div", "", "list");
  for (const record of matches) {
    const n = projects.indexOf(record) + 1;
    chip(list, String(n).padStart(2, "0") + "  " + record.title, "man " + n, "project-command");
  }
  parent.append(list);
}
function manual(parent, term) {
  const matches = projects.filter(
    (r) => r.title.toLowerCase().includes(term) || r.id.slice(8).includes(term),
  );
  const record = projects[Number(term) - 1] || (matches.length === 1 && matches[0]);
  if (record) display(parent, record);
  else if (!term) line(parent, "Try man astrogrid or man 1. Use projects to see the full index.");
  else if (matches.length) listProjects(parent, term);
  else line(parent, "Unknown project. Type projects for the index.");
}
async function ask(parent, question) {
  if (!question) {
    line(
      parent,
      "Ask about Anish’s work, skills or education. Gemini receives this question and the previous one. Avoid private information. Verify important answers against the sources.",
    );
    input.value = "ask ";
    focusPrompt(true);
    return;
  }
  if (question.length > 500) return line(parent, "Please limit your question to 500 characters.");
  if (pending) return line(parent, "A question is running. Use Ctrl+C to cancel it.");
  const controller = new AbortController();
  pending = controller;
  line(parent, "Searching Anish’s portfolio…", "hint");
  const result = await portfolioAnswer(question, previous, controller);
  if (pending !== controller) return;
  pending = null;
  previous = question;
  parent.replaceChildren();
  line(
    parent,
    result.local
      ? "Local portfolio search · " + (result.reason || "Gemini unavailable")
      : "Gemini · Portfolio assistant",
    "hint",
  );
  line(parent, result.answer);
  for (const id of result.sources) {
    const record = db.get(id);
    if (record) link(parent, record.title, record.url);
  }
  if (output.lastElementChild === parent.parentNode) scrollToResult(parent.parentNode);
}
function run(raw) {
  raw = raw.trim();
  if (!raw) return;
  tone(true);
  $("#completions").replaceChildren();
  input.value = "";
  const first = raw.split(/\s+/)[0].toLowerCase();
  const command = Object.hasOwn(aliases, first) ? aliases[first] : first;
  const argument = raw.slice(first.length).trim(),
    arg = argument.toLowerCase();
  if (history.at(-1) !== raw) history.push(raw);
  if (history.length > 100) history.shift();
  pos = history.length;
  draft = "";
  if (command === "exit") {
    location.assign("./");
    return;
  }
  if (command === "clear" || command === "banner") {
    clearScreen(command === "banner");
    focusPrompt();
    return;
  }
  const entry = node("div", "", "entry");
  entry.append(node("span", "anish@iitb:~$ ", "prompt"), node("span", raw));
  const out = node("div", "", "result");
  entry.append(out);
  output.append(entry);
  if (output.childElementCount > 80) output.firstElementChild.remove();

  function execute(cmd, term) {
    switch (cmd) {
      case "help": {
        line(out, "COMMANDS  /  Click any entry to try it.", "hint");
        const list = node("div", "", "list");
        for (const [usage, description] of Object.entries(commands)) {
          const keyword = usage.split(" ")[0];
          const button = chip(list, usage, keyword, "command");
          button.append(node("span", " · " + description));
        }
        out.append(list);
        line(
          out,
          "Tab completes commands. ↑ / ↓ recall history. Esc or backtick returns to the site. This is a simulated terminal.",
          "hint",
        );
        break;
      }
      case "about":
      case "research":
      case "education":
      case "skills":
      case "experience":
        display(out, db.get(cmd === "about" ? "bio" : cmd));
        if (cmd === "experience") display(out, db.get("internships"));
        if (cmd === "research") chip(out, "Explore preprints", "papers");
        break;
      case "projects":
        listProjects(out, term);
        break;
      case "man":
        manual(out, term);
        break;
      case "papers":
      case "writing":
        for (const record of records.filter(
          (r) => r.category === (cmd === "papers" ? "paper" : "writing"),
        ))
          display(out, record);
        break;
      case "resume":
        link(out, "View Anish’s résumé (PDF)", db.get("resume").url);
        break;
      case "contact":
      case "links":
      case "github":
      case "scholar":
      case "orcid":
      case "linkedin":
        if (cmd === "contact") {
          line(out, db.get("contact").answer);
          link(out, "Email Anish", "mailto:palanish12@gmail.com");
          link(out, "+91 99815 13582", "tel:+919981513582");
        }
        for (const id of ["github", "linkedin", "scholar", "orcid"]) {
          if (cmd === id || cmd === "links" || cmd === "contact")
            link(out, db.get(id).title, db.get(id).url);
        }
        break;
      case "find":
        if (!term) return line(out, "Try find satellite or find python.");
        {
          const hits = search(records, term).slice(0, 5);
          if (!hits.length) line(out, "No matching records.");
          hits.forEach((r) => display(out, r));
        }
        break;
      case "ask":
        ask(out, argument);
        break;
      case "photo":
        banner.hidden = false;
        $("#portrait .enlarge, #portrait button:last-child").click();
        line(out, "Move the pointer over the ASCII portrait to shift the characters.");
        break;
      case "neofetch": {
        const stats = [
          "anish@iitb",
          "──────────────",
          "Lab       Infonet Lab",
          "Location  Mumbai, IN",
          "Projects  " + projects.length,
          "Preprints " + records.filter((r) => r.category === "paper").length,
          "Theme     " + palette.value,
          "Uptime    " + $("#uptime").textContent,
        ];
        const logo = [
          "     /\\    ____ ",
          "    /  \\  |  _ \\",
          "   / /\\ \\ | |_) |",
          "  / ____ \\|  __/",
          " /_/    \\_\\_|",
        ];
        out.append(
          node(
            "pre",
            stats.map((s, i) => (innerWidth > 600 ? (logo[i] || "").padEnd(22) : "") + s).join("\n"),
          ),
        );
        for (const color of ["#53e19a", "#92ddea", "#9382ff", "#ff87c6", "#ffbe5c", "#ef6c6c"]) {
          const block = node("span", "███");
          block.style.color = color;
          out.append(block);
        }
        break;
      }
      case "whoami":
        line(out, "visitor · read-only guest on Anish Kumar Pal’s portfolio");
        break;
      case "pwd":
        line(out, "/home/anish/portfolio");
        break;
      case "ls":
        for (const f of files) {
          chip(out, f + ".txt", "cat " + f + ".txt");
          out.append("  ");
        }
        link(out, "resume.pdf", db.get("resume").url);
        break;
      case "cat": {
        const name = term.replace(/^(~|\.)\//, "").replace(/\.txt$/, "");
        if (files.includes(name)) execute(name, "");
        else if (name === "resume.pdf") execute("resume", "");
        else line(out, "No such file. Use ls to see the portfolio files.");
        break;
      }
      case "echo":
        line(out, argument);
        break;
      case "theme": {
        if (term && setTheme(term)) {
          line(out, "Theme set to " + term);
          break;
        }
        line(out, term ? "Unknown theme. Choose one below." : "Choose a theme.");
        const list = node("div", "", "chips");
        themes.forEach((t) => chip(list, t, "theme " + t, ""));
        out.append(list);
        break;
      }
      case "sound":
        setSound(term ? term === "on" : !sound);
        line(out, "Sound " + (sound ? "on" : "off"));
        break;
      case "date":
        line(out, new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata" }) + " IST");
        break;
      case "uptime":
        line(out, $("#uptime").textContent);
        break;
      case "history":
        line(out, history.map((h, i) => i + 1 + "  " + h).join("\n"));
        break;
      case "snake":
        line(out, "Signal Snake · Collect signals to grow your trail.");
        openGame();
        break;
      case "sudo":
        line(out, "Permission denied. Even a 6G network has its limits.");
        break;
      case "vim":
        line(out, "You escaped Vim before it even started. Try cat about.txt.");
        break;
      default:
        line(out, "Command not found. Type help for commands or ask <question> to use Gemini.");
    }
  }
  execute(command, arg);
  focusPrompt();
  scrollToResult(entry);
}
document.addEventListener("click", (e) => {
  const command = e.target.closest("[data-cmd]");
  if (command) run(command.dataset.cmd);
  else if (e.target === screen && !getSelection().toString()) focusPrompt(true);
});
$("#prompt").onsubmit = (e) => {
  e.preventDefault();
  run(input.value);
};
input.oninput = () => {
  $("#completions").replaceChildren();
  tone();
};
function complete() {
  const term = input.value.trimStart().toLowerCase();
  const choices = term.startsWith("man ")
    ? projects.map((p) => "man " + p.title.toLowerCase())
    : term.startsWith("theme ")
      ? themes.map((t) => "theme " + t)
      : term.startsWith("cat ")
        ? files.map((f) => "cat " + f + ".txt")
        : names;
  const matches = choices.filter((c) => c.startsWith(term));
  const list = $("#completions");
  list.replaceChildren();
  if (matches.length === 1) input.value = matches[0] + " ";
  else if (matches.length) {
    for (const m of matches) chip(list, m, m, "");
    screen.scrollTop = screen.scrollHeight;
  }
}
document.addEventListener("keydown", (e) => {
  if ($("dialog[open]") || e.isComposing || e.altKey || e.metaKey) return;
  if (e.key === "Escape" || e.key === "`") {
    if (document.fullscreenElement) return;
    if (e.key === "Escape" && input.value) {
      input.value = "";
      $("#completions").replaceChildren();
      return;
    }
    e.preventDefault();
    location.assign("./");
    return;
  }
  if (e.ctrlKey && e.key.toLowerCase() === "l") {
    e.preventDefault();
    clearScreen();
    focusPrompt();
    return;
  }
  if (e.ctrlKey && e.key.toLowerCase() === "c" && !getSelection().toString()) {
    if (pending) {
      pending.abort();
      pending = null;
      const running = [...output.querySelectorAll(".hint")].find(
        (el) => el.textContent === "Searching Anish’s portfolio…",
      );
      if (running) running.textContent = "Cancelled.";
    }
    input.value = "";
    $("#completions").replaceChildren();
    return;
  }
  if (e.ctrlKey || e.target === palette) return;
  if (e.target === input) {
    if (e.key === "Tab" && input.value && !e.shiftKey) {
      e.preventDefault();
      complete();
    }
    if (["ArrowUp", "ArrowDown"].includes(e.key)) {
      e.preventDefault();
      if (pos === history.length) draft = input.value;
      pos = Math.max(0, Math.min(history.length, pos + (e.key === "ArrowUp" ? -1 : 1)));
      input.value = history[pos] ?? draft;
      input.setSelectionRange(input.value.length, input.value.length);
    }
  } else if (e.key.length === 1 && e.key !== " ") {
    e.preventDefault();
    focusPrompt(true);
    input.value += e.key;
  }
});
focusPrompt();
