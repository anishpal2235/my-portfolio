import assert from "node:assert/strict";
import { test } from "node:test";
import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";
import records from "../chat/records.js";
import { fallback } from "../chat/search.js";
import worker from "./worker.mjs";

const db = new DatabaseSync(":memory:");
const seed = readFileSync(new URL("./seed.sql", import.meta.url), "utf8");
db.exec(seed);
db.exec(readFileSync(new URL("./usage.sql", import.meta.url), "utf8"));
test("D1 seed is idempotent and matches public browser records", () => {
  db.exec(seed);
  const rows = db.prepare("SELECT * FROM portfolio ORDER BY id").all();
  assert.deepEqual(
    rows.map((row) => ({ ...row })),
    records,
  );
  assert.equal(records.filter((r) => r.category === "paper").length, 4);
  assert(records.filter((r) => r.category === "project").length >= 21);
  for (const r of records) assert.match(r.url, /^(#|https:\/\/|\/Anish-)/);
});
test("offline answers use corrected dates and public sources", () => {
  assert.match(fallback(records, "When did he start his diploma?").answer, /2022/);
  assert.equal(fallback(records, "Tell me about AstroGrid").sources[0], "project-astrogrid");
  assert.equal(fallback(records, "What papers has he written?").sources[0], "papers");
  assert.match(fallback(records, "What is his salary?").answer, /couldn’t find/);
});
const allowed = "https://anishresearch.tech";
test("IITB chat accepts the portfolio pages and rejects unrelated referrals", async () => {
  const origin = "https://homepages.iitb.ac.in";
  const options = await worker.fetch(
    new Request("https://example.test/chat", {
      method: "OPTIONS",
      headers: { origin },
    }),
    {},
  );
  assert.equal(options.status, 204);
  assert.equal(options.headers.get("Access-Control-Allow-Origin"), origin);
  for (const path of ["", "/~other/", "/~25m1087/other.html", "/~25m10870/"]) {
    const request = ask("hi", origin);
    if (path) request.headers.set("Referer", origin + path);
    assert.equal((await worker.fetch(request, {})).status, 403);
  }
  for (const page of ["", "index.html", "terminal.html"]) {
    const request = ask("hi", origin);
    request.headers.set("Referer", origin + "/~25m1087/" + page);
    // No configured key in this test. A permitted request reaches the key check.
    assert.equal((await worker.fetch(request, {})).status, 503);
  }
});
function ask(question, origin = allowed) {
  const body = JSON.stringify({ question });
  return new Request("https://example.test/chat", {
    method: "POST",
    body,
    headers: {
      origin,
      "CF-Connecting-IP": "192.0.2.1",
      "Content-Type": "application/json",
      "Content-Length": String(Buffer.byteLength(body)),
    },
  });
}
const limit = { limit: async () => ({ success: true }) };
const env = {
  VISIT_SECRET: "unit-test-secret",
  HIT_LIMIT: limit,
  GEMINI_API_KEY: "test-only",
  GEMINI_MODEL: "test",
  VISITOR_LIMIT: limit,
  SITE_LIMIT: limit,
  DB: {
    prepare(sql) {
      const stmt = db.prepare(sql);
      return {
        all: async () => ({ results: stmt.all() }),
        first: async () => stmt.get(),
        run: async () => stmt.run(),
        bind: (...args) => ({ first: async () => stmt.get(...args) }),
      };
    },
  },
};
test("concurrent questions share ten reservations across both sites, expiry restores access", async (t) => {
  const call = t.mock.method(globalThis, "fetch", async () =>
    Response.json({ candidates: [{ content: { parts: [{ text: '{"answer":"Hi","sources":[]}' }] } }] }),
  );
  function visit(n, ip = "192.0.2.2") {
    const origin = n % 2 ? allowed : "https://homepages.iitb.ac.in";
    const req = ask("hello", origin);
    req.headers.set("CF-Connecting-IP", ip);
    if (origin !== allowed) req.headers.set("Referer", origin + "/~25m1087/terminal.html");
    return worker.fetch(req, env);
  }
  const replies = await Promise.all(Array.from({ length: 14 }, (_, n) => visit(n)));
  assert.equal(call.mock.callCount(), 10);
  assert.equal(replies.filter((r) => r.status === 429).length, 4);
  assert.equal((await (await visit(1)).json()).error, "visit_limit");
  assert.equal((await (await visit(1, "192.0.2.3")).json()).remaining, 9);
  assert.equal(
    db.prepare("SELECT count(*) AS n FROM chat_visits WHERE visitor LIKE '192.%'").get().n,
    0,
  );
  db.exec("UPDATE chat_visits SET expires=0");
  assert.equal((await (await visit(0)).json()).remaining, 9);
  await worker.scheduled({}, env);
  assert.equal(db.prepare("SELECT count(*) AS n FROM chat_visits").get().n, 1);
});
test("page loads increment independently of Gemini and ignore excess reloads", async () => {
  const req = () =>
    new Request("https://example.test/hits", {
      method: "POST",
      headers: { origin: allowed, "CF-Connecting-IP": "192.0.2.5" },
    });
  for (const total of [1, 2]) assert.equal((await (await worker.fetch(req(), env)).json()).total, total);
  const throttled = { ...env, HIT_LIMIT: { limit: async () => ({ success: false }) } };
  assert.equal((await (await worker.fetch(req(), throttled)).json()).total, 2);
  const bad = req();
  bad.headers.set("Origin", "https://example.org");
  assert.equal((await worker.fetch(bad, env)).status, 403);
});
test("rejects unsupported origins, oversized requests and exhausted limits before querying", async () => {
  assert.equal((await worker.fetch(ask("hi", "https://example.org"), env)).status, 403);
  assert.equal((await worker.fetch(ask("x".repeat(501)), env)).status, 400);
  assert.equal(
    (await worker.fetch(ask("hi"), { ...env, SITE_LIMIT: { limit: async () => ({ success: false }) } }))
      .status,
    429,
  );
});
test("uses trusted records, ignores unrecognized citations and hides provider errors", async (t) => {
  const call = t.mock.method(globalThis, "fetch", async () =>
    Response.json({
      candidates: [
        {
          content: {
            parts: [
              {
                text: JSON.stringify({
                  answer: "Anish has four preprints.",
                  sources: ["papers", "https://example.org", "papers"],
                }),
              },
            ],
          },
        },
      ],
    }),
  );
  const res = await worker.fetch(ask("What are his papers?"), env);
  assert.equal(res.status, 200);
  const options = call.mock.calls[0].arguments[1];
  assert.equal(options.headers["x-goog-api-key"], "test-only");
  assert(!options.body.includes("test-only"));
  assert(options.body.includes("paper-Vegetation"));
  assert.deepEqual((await res.json()).sources, ["papers"]);
  call.mock.mockImplementation(async () => new Response("private provider error", { status: 500 }));
  const err = await worker.fetch(ask("Who is Anish?"), env);
  assert.equal(err.status, 502);
  assert(!(await err.text()).includes("private provider error"));
});
