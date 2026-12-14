import records from "./records.js";
import { fallback } from "./search.js";

const endpoint = "https://anish-portfolio-chat.anishresearch-tech.workers.dev/chat";
const launcher = document.querySelector("#ask");
const panel = document.querySelector("#assistant");
const intro = panel.querySelector("#chat-intro");
const log = panel.querySelector("#chat-log");
const scroll = panel.querySelector("#chat-scroll");
const form = panel.querySelector("form");
const input = form.querySelector("textarea");
const send = form.querySelector("button");
let previous = "";
let request;

// Keep the launcher clear of project and globe controls on small screens.
const compact = matchMedia("(max-width: 900px)");
function placeLauncher() {
  if (compact.matches) document.querySelector("#theme").after(launcher);
  else panel.before(launcher);
}
compact.addEventListener("change", placeLauncher);
placeLauncher();
launcher.hidden = false;
launcher.onclick = () => {
  panel.showModal();
  if (matchMedia("(pointer:fine)").matches) input.focus();
};
panel.querySelector("#chat-close").onclick = () => panel.close();
panel.onclick = (event) => {
  if (event.target === panel) panel.close();
};

function update() {
  input.style.height = "auto";
  input.style.height = (input.scrollHeight || 40) + "px";
  send.disabled = Boolean(request) || !input.value.trim();
}
input.oninput = update;
input.onkeydown = (event) => {
  if (event.key === "Enter" && !event.isComposing && !event.shiftKey) {
    event.preventDefault();
    if (!send.disabled) form.requestSubmit();
  }
};
panel.querySelector("#chat-reset").onclick = () => {
  request?.abort();
  request = undefined;
  previous = input.value = "";
  intro.hidden = false;
  log.replaceChildren();
  update();
  input.focus();
};
function element(tag, className, text) {
  const node = document.createElement(tag);
  node.className = className;
  node.textContent = text;
  return node;
}
function showAnswer(container, result, local) {
  container.replaceChildren(
    element(
      "small",
      "",
      local ? "Portfolio search · Gemini unavailable" : "Gemini · Portfolio assistant",
    ),
    element("p", "answer", result.answer),
  );
  const links = element("div", "references", "");
  for (const id of result.sources) {
    // Only link to curated database destinations, never model-provided URLs.
    const record = records.find((r) => r.id === id);
    if (!record) continue;
    const label =
      record.category === "paper" ? record.title.split(" ").slice(0, 5).join(" ") + "…" : record.title;
    const anchor = element("a", "", label);
    anchor.title = record.title;
    anchor.setAttribute("aria-label", record.title);
    anchor.href = record.url;
    if (record.url.startsWith("#")) anchor.onclick = () => panel.close();
    else {
      anchor.target = "_blank";
      anchor.rel = "noopener noreferrer";
    }
    links.append(anchor);
  }
  if (links.childElementCount) container.append(links);
}
async function ask(question) {
  if (!question || request) return;
  const controller = new AbortController();
  request = controller;
  intro.hidden = true;
  input.value = "";
  update();
  const answer = element("div", "reply", "Searching Anish’s portfolio…");
  log.append(element("p", "visitor", question), answer);
  while (log.childElementCount > 40) log.firstElementChild.remove();
  scroll.scrollTop = scroll.scrollHeight;
  const timer = setTimeout(() => controller.abort(), 15500);
  try {
    if (!["anishresearch.tech", "www.anishresearch.tech"].includes(location.hostname)) {
      throw new Error("Local preview");
    }
    const response = await fetch(endpoint, {
      method: "POST",
      credentials: "omit",
      referrerPolicy: "no-referrer",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question, previous }),
      signal: controller.signal,
    });
    if (!response.ok) throw new Error("Unavailable");
    const result = await response.json();
    if (!result.answer || !Array.isArray(result.sources)) throw new Error("Invalid reply");
    if (request === controller) showAnswer(answer, result, false);
  } catch {
    if (request === controller) showAnswer(answer, fallback(records, question, previous), true);
  } finally {
    clearTimeout(timer);
    if (request === controller) {
      previous = question;
      request = undefined;
      update();
      scroll.scrollTop = Math.min(
        scroll.scrollHeight - scroll.clientHeight,
        answer.offsetTop - scroll.offsetTop - 8,
      );
    }
  }
}
form.onsubmit = (event) => {
  event.preventDefault();
  ask(input.value.trim());
};
for (const button of panel.querySelectorAll("#suggestions button")) {
  button.onclick = () => ask(button.textContent);
}
