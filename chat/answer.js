import records from "./records.js";
import { fallback } from "./search.js";

import { requestPortfolio } from "../service.js";

export async function portfolioAnswer(question, previous, controller) {
  const timer = setTimeout(() => controller.abort(), 15500);
  try {
    const response = await requestPortfolio("/chat", {
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question, previous }),
      signal: controller.signal,
    });
    const result = await response.json();
    if (response.status === 429) {
      const reason =
        result.error === "visit_limit"
          ? "10 questions used on this IP. Gemini resets after 30 minutes of inactivity."
          : "Gemini is busy. Try again later.";
      return { ...fallback(records, question, previous), local: true, reason };
    }
    if (!response.ok) throw new Error("Unavailable");
    if (!result.answer || !Array.isArray(result.sources)) throw new Error("Invalid reply");
    return { ...result, local: false };
  } catch {
    return { ...fallback(records, question, previous), local: true };
  } finally {
    clearTimeout(timer);
  }
}
