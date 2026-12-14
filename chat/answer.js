import records from "./records.js";
import { fallback } from "./search.js";

const endpoint = "https://anish-portfolio-chat.anishresearch-tech.workers.dev/chat";

export async function portfolioAnswer(question, previous, controller) {
  const timer = setTimeout(() => controller.abort(), 15500);
  try {
    const iitb =
      location.origin === "https://homepages.iitb.ac.in" &&
      /^\/~25m1087\/(?:index\.html|terminal\.html)?$/.test(location.pathname);
    if (!iitb && !["anishresearch.tech", "www.anishresearch.tech"].includes(location.hostname)) {
      throw new Error("Local preview");
    }
    const response = await fetch(endpoint, {
      method: "POST",
      credentials: "omit",
      // Only send the public page path, never the query string or fragment.
      referrer: iitb ? location.origin + location.pathname : "",
      referrerPolicy: iitb ? "no-referrer-when-downgrade" : "no-referrer",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question, previous }),
      signal: controller.signal,
    });
    if (!response.ok) throw new Error("Unavailable");
    const result = await response.json();
    if (!result.answer || !Array.isArray(result.sources)) throw new Error("Invalid reply");
    return { ...result, local: false };
  } catch {
    return { ...fallback(records, question, previous), local: true };
  } finally {
    clearTimeout(timer);
  }
}
