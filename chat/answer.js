import records from "./records.js";
import { fallback } from "./search.js";

const endpoint = "https://anish-portfolio-chat.anishresearch-tech.workers.dev/chat";

export async function portfolioAnswer(question, previous, controller) {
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
    return { ...result, local: false };
  } catch {
    return { ...fallback(records, question, previous), local: true };
  } finally {
    clearTimeout(timer);
  }
}
