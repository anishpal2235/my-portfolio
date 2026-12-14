// Shared by the Worker and the in-browser fallback. No visitor data is saved.
const words = (text) =>
  text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/\b(\w)\.(tech|sc)\b/g, "$1$2")
    .replace(/\bml\b/g, "machine learning")
    .match(/[a-z0-9]+(?:\+\+)?/g) || [];

const stop = new Set(
  words(
    "a an and the of on at for in about me from he him his her she who how does do can could you your to it with what is did has have are was were tell give please show where which there any when get go do use that this by as some more i want know would like anish pal kumar currently",
  ),
);
const intents = [
  [
    "contact",
    /\b(contact|connect|collaborat\w*|hire|email|reach|availability|available|get in touch)\b/,
  ],
  ["phone", /\b(phone|mobile|telephone|call)\b/],
  ["resume", /\b(resume|cv|curriculum vitae)\b/],
  [
    "education",
    /\b(school|educational|education|degree\w*|diploma|stud(y|ied|ying)|college|qualifications?|graduat\w*|mtech|btech)\b/,
  ],
  ["skills", /\b(skills?|tech stack|programming languages?|tools|frameworks?|technologies)\b/],
  ["papers", /\b(publications?|papers?|preprints?|published|publish)\b/],
  ["internships", /\bintern\w*\b/],
  ["experience", /\b(employment|experience|career|job|work|worked|working|company|roles?)\b/],
  ["research", /\b(research|interests?|focus)\b/],
  ["projects", /\b(projects?|built|portfolio)\b/],
  ["bio", /\b(introduce|introduction|background|based|location|live|city|bio)\b/],
];
const generic = new Set(
  words(
    "projects project research work papers paper preprint preprints publications published publication recent latest best main top list many all most done current",
  ),
);
export function search(records, question, previous = "") {
  const normalized = words(question).join(" ");
  const terms = [...new Set(words(question).filter((t) => !stop.has(t)))];
  const focus = terms.filter((t) => !generic.has(t));
  const intent = intents.find(([, pattern]) => pattern.test(normalized))?.[0];
  const past =
    previous && /\b(that|it|those|these|more|there|this|one|them|its)\b/.test(normalized)
      ? search(records, previous)[0]
      : null;
  const person = !terms.length && /\b(anish|who|yourself|him)\b/.test(normalized);
  return records
    .map((record) => {
      const title = words(record.title);
      const keys = words(record.keywords);
      const body = words(record.answer);
      let score = 0;
      for (const t of terms) {
        const points = title.includes(t) ? 6 : keys.includes(t) ? 4 : body.includes(t) ? 1 : 0;
        score += points * (generic.has(t) ? 0.25 : 1);
      }
      if (record.id === intent) score += focus.length ? 4 : 14;
      if (record.id === "bio" && person) score += 30;
      if (record.id === past?.id) score += 7;
      if (intent === "papers" && record.category === "paper" && score > 1) score += 5;
      if (intent === "projects" && record.category === "project" && score > 1) score += 4;
      if (title.length && (" " + normalized + " ").includes(" " + title.join(" ") + " ")) score += 12;
      return { score, record };
    })
    .filter((item) => item.score >= 2)
    .sort((a, b) => b.score - a.score)
    .map((item) => item.record);
}
export function fallback(records, question, previous) {
  if (/^(hi|hello|hey|namaste|thanks|thank you)[!?. ]*$/i.test(question)) {
    return {
      answer: "Hi! Ask me about Anish’s research, education, experience or projects.",
      sources: [],
    };
  }
  const matches = search(records, question, previous);
  const [match] = matches;
  if (/\bprojects\b/i.test(question)) {
    const examples = matches.filter((r) => r.category === "project").slice(0, 3);
    if (examples.length > 1)
      return {
        answer: examples.map((r) => r.title + " — " + r.answer.split(". ")[0] + ".").join("\n\n"),
        sources: examples.map((r) => r.id),
      };
  }
  if (
    !match ||
    /\b(salary|married|age|birthday|birthdate|home address|password|secret)\b/i.test(question)
  )
    return {
      answer: "I couldn’t find that in the public portfolio. You can ask Anish directly.",
      sources: ["contact"],
    };
  return { answer: match.answer, sources: [match.id] };
}
