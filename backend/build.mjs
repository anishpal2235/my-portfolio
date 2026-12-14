// Run from the repository root with Node 22.13 or newer.
import { DatabaseSync } from "node:sqlite";
import { readFileSync, writeFileSync } from "node:fs";
import { runInNewContext } from "node:vm";

const html = readFileSync("index.html", "utf8");
const projects = runInNewContext(readFileSync("projects.js", "utf8") + "\nprojects;");
const clean = (text) =>
  text
    .replace(/<[^>]*>/g, " ")
    .replaceAll("&amp;", "&")
    .replace(/\s+/g, " ")
    .trim();
const records = [];
function add(id, category, title, answer, url, keywords = "") {
  if (!id || !title || !answer || !url) throw Error("Incomplete record " + id);
  records.push({ id, category, title, answer, url, keywords });
}
const resume = "/Anish-Kumar-Pal-Resume.pdf";
const github = "https://github.com/anishpal2235";
add(
  "bio",
  "profile",
  "About Anish",
  "Anish Kumar Pal is a Research Assistant at Infonet Lab, IIT Bombay, and an M.Tech student in Communication Engineering. Based in Mumbai, India, he studies machine learning for wireless and satellite networks.",
  "#about",
  "who is anish introduction background profile location city lives based currently doing",
);
add(
  "research",
  "profile",
  "Research interests",
  "Anish studies 5G and 6G networks, satellite communications, queueing theory and reinforcement learning. At IIT Bombay he investigates where networks should process traffic and when idle resources can sleep to save energy.",
  "#research",
  "research interests focus wireless communication lab infonet optimization",
);
add(
  "education",
  "education",
  "Education",
  "Anish is pursuing an M.Tech in Communication Engineering at IIT Bombay (2025–2028, expected). He studied Electrical Engineering at IIEST Shibpur (B.Tech, 2020–2024) and Data Science & Applications at IIT Madras (diploma, 2022–2026).",
  "#experience",
  "study studied studying college qualification degree degrees university graduation education diploma madras mtech btech",
);
add(
  "experience",
  "experience",
  "Work experience",
  "Anish has been a Research Assistant at IIT Bombay since July 2025. He was a Data Scientist at Rugged Monitoring in Hyderabad from July 2024 to July 2025, building predictive maintenance models for electrical equipment.",
  "#experience",
  "work experience career employment worked job industry roles former previous company",
);
add(
  "internships",
  "experience",
  "Internships",
  "In May–July 2023, Anish worked on health indices for motors and cables at Rugged Monitoring and modeled motor and propeller performance at IIT Bhubaneswar.",
  "#experience",
  "intern internship internships training",
);
add(
  "skills",
  "skills",
  "Technical skills",
  "Anish works with Python, C, C++, MATLAB, NumPy, SciPy, PyTorch and TensorFlow. He also uses CUDA, CuPy, Git and Docker. His work spans wireless communications, signal processing, machine learning and predictive analytics.",
  resume,
  "skills programming language stack code tools technologies frameworks",
);
add(
  "languages",
  "skills",
  "Languages",
  "Anish speaks English and Bengali fluently and Hindi at an intermediate level.",
  resume,
  "languages speaks spoken",
);
add(
  "grades",
  "education",
  "Academic record",
  "The résumé lists GPAs of 8.4/10 at IIT Bombay, 8.2/10 at IIEST Shibpur and 7.16/10 at IIT Madras.",
  resume,
  "gpa cgpa grades score",
);
add(
  "resume",
  "profile",
  "Résumé",
  "You can download Anish’s résumé as a PDF using the link below.",
  resume,
  "resume cv curriculum vitae download",
);
add(
  "contact",
  "contact",
  "Contact Anish",
  "Anish is open to research collaborations. Email palanish12@gmail.com to discuss a project or opportunity.",
  "#contact",
  "contact email reach hire availability collaborate collaboration opportunities connect",
);
add(
  "phone",
  "contact",
  "Phone",
  "Anish lists +91 99815 13582 as his contact number.",
  "#contact",
  "phone telephone mobile call number",
);
add(
  "github",
  "contact",
  "GitHub",
  "Anish shares code and project documentation on GitHub as anishpal2235.",
  github,
  "github repository repositories profile source code",
);
add(
  "linkedin",
  "contact",
  "LinkedIn",
  "Anish’s professional profile is on LinkedIn.",
  "https://www.linkedin.com/in/anish-pal-079200229/",
  "linkedin professional",
);
add(
  "scholar",
  "research",
  "Google Scholar",
  "Anish’s Google Scholar profile lists his papers and citation information.",
  "https://scholar.google.co.in/citations?user=2qNyTawAAAAJ&hl=en",
  "google scholar citations h-index",
);
add(
  "orcid",
  "research",
  "ORCID",
  "Anish’s ORCID iD is 0000-0001-6167-1383.",
  "https://orcid.org/0000-0001-6167-1383",
  "orcid identifier",
);
add(
  "projects",
  "projects",
  "Project archive",
  `The portfolio covers ${projects.length} projects. They include AstroGrid for satellite tracking, Deep Unlearning for image classification and CognitiveX for checking language model responses. Explore the full archive to search by tool or topic.`,
  "#projects",
  "project projects portfolio built latest",
);
for (const p of projects) {
  const id = "project-" + p.title.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  const answer = (p.summary + " " + p.detail).replace(/\bI\b/g, "Anish").replace(/\bmy\b/gi, "his");
  add(
    id,
    "project",
    p.title,
    answer,
    p.repo ? github + "/" + p.repo : p.paper ? "#" + p.paper : "#projects",
    [p.category, ...p.tags, p.repo].join(" ").trim(),
  );
}
const papers = [
  ...html.matchAll(/<article id="paper-([^"]+)" data-venue="([^"]+)">([\s\S]+?)<\/article>/g),
];
if (papers.length !== 4 || projects.length < 21) throw Error("Check source records before rebuilding");
add(
  "papers",
  "research",
  "Research & preprints",
  `Anish lists ${papers.length} preprints from June 2026, covering speech and image restoration, electrical asset health, vegetation near power lines and neural network batch sizes. The research section has DOI links and BibTeX citations.`,
  "#research",
  "publications papers preprints published articles research publish",
);
for (const [, key, venue, body] of papers) {
  const title = clean(body.match(/<h3>([\s\S]*?)<\/h3>/)[1]);
  const doi = body.match(/href="(https:\/\/doi.org\/[^"]+)"/)[1];
  const date = body.match(/<time[^>]*>(.*?)<\/time>/)[1];
  const summary = clean(body.match(/<p>([\s\S]*?)<\/p>/)[1]).replace(
    /^I (compare|combine|test|examine) /,
    "Anish $1s ",
  );
  add(
    "paper-" + key,
    "paper",
    title,
    `${summary} Preprint by Anish Kumar Pal, posted on ${venue} on ${date}. DOI ${doi.slice(16)}.`,
    doi,
    "paper preprint publication doi " + venue,
  );
}
for (const [i, [, body]] of [...html.matchAll(/<details[^>]*>([\s\S]*?)<\/details>/g)].entries()) {
  const title = clean(body.match(/<summary>([\s\S]*?)<\/summary>/)[1]);
  const answer = clean(body.split("</summary>")[1]);
  add("writing-" + i, "writing", title, answer, "#writing", "writing blog faq");
}
const sql = (value) => "'" + value.replaceAll("'", "''") + "'";
const schema =
  "CREATE TABLE IF NOT EXISTS portfolio (id TEXT PRIMARY KEY, category TEXT NOT NULL, title TEXT NOT NULL, answer TEXT NOT NULL, url TEXT NOT NULL, keywords TEXT NOT NULL);";
const inserts = records.map(
  (record) =>
    "INSERT OR REPLACE INTO portfolio (id,category,title,answer,url,keywords) VALUES (" +
    Object.values(record).map(sql).join(",") +
    ");",
);
const seed =
  [
    schema,
    ...inserts,
    "DELETE FROM portfolio WHERE id NOT IN (" + records.map((r) => sql(r.id)).join(",") + ");",
  ].join("\n") + "\n";
const db = new DatabaseSync("backend/portfolio.sqlite");
db.exec("BEGIN;" + seed + "COMMIT;");
const data = db.prepare("SELECT * FROM portfolio ORDER BY id").all();
db.close();
writeFileSync("backend/seed.sql", seed);
writeFileSync(
  "chat/records.js",
  "// Generated by backend/build.mjs from the public portfolio database.\nexport default " +
    JSON.stringify(data, null, 2) +
    ";\n",
);
console.log("Built " + data.length + " public records.");
