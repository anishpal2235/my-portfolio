const $ = (selector) => document.querySelector(selector);
const svg = (name) => `<svg aria-hidden="true"><use href="#${name}"/></svg>`;

function themeButton() {
  const dark = document.documentElement.dataset.theme === "dark";
  $("#theme").innerHTML = svg(dark ? "sun" : "moon");
  $("#theme").setAttribute("aria-label", dark ? "Switch to light mode" : "Switch to dark mode");
}
themeButton();
if (document.documentElement.dataset.themeMode === "auto") {
  const syncTheme = () => {
    if (document.documentElement.dataset.themeMode !== "auto") return;
    const hour = new Date().getHours();
    const theme = hour >= 16 || hour < 8 ? "dark" : "light";
    if (document.documentElement.dataset.theme !== theme) {
      document.documentElement.dataset.theme = theme;
      themeButton();
    }
  };
  setInterval(syncTheme, 30000);
  window.addEventListener("focus", syncTheme);
  document.addEventListener("visibilitychange", syncTheme);
}
$("#theme").onclick = () => {
  document.documentElement.dataset.themeMode = "manual";
  const theme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  document.documentElement.dataset.theme = theme;
  try {
    localStorage.theme = theme;
  } catch {}
  themeButton();
};

function menu(open) {
  $("#toggle").setAttribute("aria-expanded", open);
  $("#toggle").innerHTML = svg(open ? "close" : "menu");
  $("#nav").classList.toggle("open", open);
}
$("#toggle").onclick = () => menu(!$("#nav").classList.contains("open"));
document.addEventListener("click", (e) => {
  if (!e.composedPath().includes($("#toggle")) && $("#nav").classList.contains("open")) menu(false);
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && $("#nav").classList.contains("open")) {
    menu(false);
    $("#toggle").focus();
  }
});
const navigation = [...document.querySelectorAll('nav a, .actions a[href="#contact"]')];
document.addEventListener("keydown", (event) => {
  if (
    event.defaultPrevented ||
    event.repeat ||
    event.ctrlKey ||
    event.altKey ||
    event.metaKey ||
    event.target.closest("input,textarea,select,[contenteditable]") ||
    $("dialog[open]")
  )
    return;
  if (event.key === "`" || (event.key === "Escape" && event.target === document.body)) {
    location.assign("terminal.html");
  }
});
function activeSection() {
  const atEnd = scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
  const current = atEnd
    ? navigation.at(-1)
    : navigation.findLast(
        (a) => $(a.hash).getBoundingClientRect().top <= Math.max(90, innerHeight * 0.25),
      );
  for (const link of navigation) {
    if (current === link) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  }
}
window.addEventListener("scroll", activeSection, { passive: true });
window.addEventListener("resize", activeSection);

const dialog = $("dialog");
const tags = (project) =>
  `<div class="tags">${project.tags.map((tag) => `<span>${tag}</span>`).join("")}</div>`;
const cover = (project) =>
  project.cover ? `<img class="cover" src="images/${project.cover}.webp" alt="">` : "";
function showProject(project) {
  const paper = project.paper && document.getElementById(project.paper);
  $("#detail").innerHTML = `
    ${cover(project)}
    <div class="description">
      <small>${project.category}</small>
      <h2 id="project-title">${project.title}</h2>
      <p>${project.summary}</p><p>${project.detail}</p>
      ${paper ? `<a href="#${paper.id}" class="link related-paper">Related preprint ${svg("arrow")}</a>` : ""}
      ${project.figure ? `<a href="images/${project.figure}" target="_blank" rel="noopener" class="link">View project figure ${svg("up-right")}</a>` : ""}
      ${project.source ? `<a href="${project.source[1]}" target="_blank" rel="noopener" class="link">${project.source[0]} ${svg("up-right")}</a>` : ""}
      ${tags(project)}
      ${project.repo ? `<a class="btn primary" href="https://github.com/anishpal2235/${project.repo}" target="_blank" rel="noopener">${svg("github")} View on GitHub ${svg("up-right")}</a>` : ""}
    </div>`;
  $("#detail .related-paper")?.addEventListener("click", () => dialog.close());
  dialog.showModal();
  dialog.scrollTop = 0;
}
$("#dismiss").onclick = () => dialog.close();
dialog.onclick = (event) => {
  if (event.target === dialog) dialog.close();
};

function projectButton(project, featured) {
  const button = document.createElement("button");
  button.setAttribute("aria-haspopup", "dialog");
  button.setAttribute("aria-label", "Read about " + project.title);
  button.className = featured ? "card" : "row";
  button.innerHTML = featured
    ? `
    ${cover(project)}
    <div class="card-copy">
      <h3>${project.title}${svg("up-right")}</h3>
      <p>${project.summary}</p>
      ${tags(project)}
    </div>`
    : `
    <div><small>${project.category}</small><h3>${project.title}</h3></div>
    ${tags(project)}${svg("up-right")}`;
  button.onclick = () => showProject(project);
  return button;
}
for (const project of projects.filter((p) => p.cover)) $("#cards").append(projectButton(project, true));

for (const project of projects.filter((p) => p.repo).slice(0, 3))
  $("#recent").append(projectButton(project, false));

const search = $("#archive input");
let category = "All";
function renderArchive() {
  const query = search.value.trim().toLowerCase();
  const filtered = projects.filter((p) => {
    const text = [p.title, p.category, p.summary, p.detail, ...p.tags, p.repo].join(" ").toLowerCase();
    return (category === "All" || category === p.category) && text.includes(query);
  });
  $("#more").replaceChildren(...filtered.map((project) => projectButton(project, false)));
  $("#results").textContent = filtered.length
    ? filtered.length + (filtered.length === 1 ? " project" : " projects")
    : "No projects found. Try a different keyword or category.";
  for (const button of $("#filters").children)
    button.setAttribute("aria-pressed", button.textContent === category);
}
for (const name of new Set(["All", ...projects.map((p) => p.category)])) {
  const button = document.createElement("button");
  button.textContent = name;
  button.onclick = () => {
    category = name;
    renderArchive();
  };
  $("#filters").append(button);
}
search.oninput = renderArchive;
$("#all").onclick = () => {
  const expanded = $("#archive").hidden;
  $("#archive").hidden = !expanded;
  $("#cards").hidden = expanded;
  $("#recent").hidden = expanded;
  $("#more").hidden = !expanded;
  $("#results").hidden = !expanded;
  $("#all").setAttribute("aria-expanded", expanded);
  $("#project-heading").textContent = expanded ? "All projects" : "Featured projects";
  $("#all").innerHTML = expanded ? "Show featured " + svg("close") : "View all projects " + svg("arrow");
  category = "All";
  search.value = "";
  if (expanded) renderArchive();
  $("#projects").scrollIntoView();
};

const email = $(".email a").textContent;
let timer;
$("#copy").onclick = async () => {
  try {
    await navigator.clipboard.writeText(email);
    $("#feedback").textContent = "Email copied";
  } catch {
    const range = document.createRange();
    range.selectNodeContents($(".email a"));
    getSelection().removeAllRanges();
    getSelection().addRange(range);
    $("#feedback").textContent = "Email selected. Use your device’s Copy command.";
  }
  clearTimeout(timer);
  timer = setTimeout(() => ($("#feedback").textContent = ""), 3500);
};
const form = $("form");
const message = form.elements.message;
message.oninput = () => message.setCustomValidity(message.value.trim() ? "" : "Please enter a message.");
form.onsubmit = (event) => {
  event.preventDefault();
  const name = form.elements.name.value.trim();
  const subject = encodeURIComponent("Portfolio inquiry from " + name);
  const body = encodeURIComponent(message.value.trim() + "\n\n" + name);
  location.href = `mailto:${email}?subject=${subject}&body=${body}`;
};

// Preserve links to sections from the previous site.
const aliases = {
  portfolio: "projects",
  "case-studies": "projects",
  blog: "writing",
  cta: "contact",
  recruiter: "contact",
};
function oldLink() {
  const id = aliases[location.hash.slice(1)];
  if (id) document.getElementById(id)?.scrollIntoView();
}
window.addEventListener("hashchange", oldLink);
oldLink();
activeSection();

// Build citations from the visible records so each title and DOI stays in sync.
for (const article of document.querySelectorAll("#research article")) {
  const link = article.querySelector("h3 a");
  const year = article.querySelector("time").dateTime.slice(0, 4);
  const citation = `@misc{Pal${year}${article.id.slice(6)},
  author = {Pal, Anish Kumar},
  title = {{${link.textContent.trim().replace(/\s+/g, " ").replaceAll("–", "--")}}},
  year = {${year}},
  howpublished = {${article.dataset.venue}},
  note = {Preprint},
  doi = {${link.pathname.slice(1)}},
  url = {${link.href}}
}`;
  const button = document.createElement("button");
  button.innerHTML = svg("copy-icon") + "Copy BibTeX";
  const status = document.createElement("span");
  status.setAttribute("role", "status");
  article.querySelector(".paper-actions").append(button, status);
  let timer;
  button.onclick = async () => {
    clearTimeout(timer);
    try {
      await navigator.clipboard.writeText(citation);
      status.textContent = "Copied";
      timer = setTimeout(() => (status.textContent = ""), 2500);
    } catch {
      let field = article.querySelector("textarea");
      if (!field) {
        field = document.createElement("textarea");
        field.readOnly = true;
        field.rows = 9;
        field.setAttribute("aria-label", "BibTeX citation");
        field.value = citation;
        article.querySelector(".paper-info").append(field);
      }
      field.focus();
      field.select();
      status.textContent = "Citation selected for copying";
    }
  };
}
