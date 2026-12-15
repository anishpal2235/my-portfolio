# Anish Kumar Pal · Research portfolio

[anishresearch.tech](https://anishresearch.tech) runs on GitHub Pages. The public site uses HTML, CSS and JavaScript. A separate Cloudflare Worker answers questions using Cloudflare D1 and Gemini. The front end needs no API key.

## Ask about Anish

The chat panel sends the current and previous question to the Worker. It reads public records from D1, selects relevant material and asks Gemini for an answer with source IDs. The page renders plain text and adds links only from the local record list. The application does not store chat history in D1 or browser storage. Google processes the submitted text under the project's Gemini API terms. Visitors should avoid confidential information. Reset clears the conversation on the page.

The browser uses local search on preview hosts, at the question limit, or if the service is unavailable. The two sites and both chat interfaces share a maximum of 10 Gemini attempts per public IP per visit. A visit expires 30 minutes after the last reserved attempt. Denied questions do not extend the window. A shared network can use one allowance. D1 stores a keyed hash, count and expiry for each visit. A scheduled Worker removes expired entries every 30 minutes. Existing burst limits still apply per Cloudflare location. Check the Gemini project's quotas separately.

### Usage and page views

For a new Worker, apply `backend/usage.sql` to the same D1 database and set `VISIT_SECRET` to a separate random secret using Wrangler before deploying. Never include credentials in the static export. Reapplying the schema preserves the total. The footer shows combined page loads on the main and terminal pages across both domains, including refreshes. The counter starts at installation and skips excess refreshes above the configured hit limit. It counts page views, including test loads, rather than unique visitors. Local previews make no requests. The cursor effect uses mouse input and respects reduced motion.

### Update the knowledge base

1. Edit the profile records in `backend/build.mjs` when the résumé, dates or personal information change. Projects, preprints and writing are extracted from `projects.js` and `index.html`. Only include material intended for public release.
2. Run `node backend/build.mjs` with Node 24 from the repository root. This regenerates a local SQLite database, `backend/seed.sql` and the browser snapshot in `chat/records.js`. Run `node --test backend/check.test.mjs` and review changes.
3. After signing into the appropriate Cloudflare account with Wrangler, run `npx wrangler d1 execute anish-portfolio-knowledge --remote --file backend/seed.sql --yes --config backend/wrangler.jsonc`. The script syncs the dedicated portfolio table, including removing records no longer present in the source.
4. Deploy Worker changes with `npx wrangler deploy --config backend/wrangler.jsonc`. Rotate the Gemini secret with `npx wrangler secret put GEMINI_API_KEY --config backend/wrangler.jsonc` using its private input prompt. Never put the key in source files, GitHub Pages or browser code.
5. Publish the updated front end and snapshot to GitHub Pages. Deploy the Worker separately when changing its model, search logic or bindings.

## Local preview

Run `python -m http.server 8000 --bind 127.0.0.1` here and visit [localhost:8000](http://localhost:8000). Test downloads over HTTP since browsers can restrict them on file URLs.

## Terminal mode

Open [Terminal](https://anishresearch.tech/terminal.html) or press the backtick key on the portfolio. Run `help` for the command list. Try `projects satellite`, `man astrogrid`, `theme nord`, `ask What does Anish research?` or `snake`. Press Escape with an empty prompt or run `exit` to return.

The terminal is a browser simulation. Commands read the public records in `chat/records.js`. Only explicit `ask` questions use the same Gemini service as the chat panel. Command history lives in the current page, and only the theme is stored locally. JetBrains Mono is self-hosted under the [SIL Open Font License](fonts/JetBrains-OFL.txt).

## IIT Bombay mirror

Run `node backend/export-iitb.mjs <new-output-directory>` to create a clean `public_html` folder. Upload that folder to BigHome at the top level, keeping `index.html` directly inside it. The export includes public assets only, fixes résumé links for the subdirectory, and keeps the main domain as the canonical site. Repeat the export and sync after site updates.

The Worker accepts browser requests from the shared IITB host for the public paths under `/~25m1087/` listed in `backend/worker.mjs`. The page sends only the public path as referrer. This filter is not authentication. The API stays rate limited, and browsers that suppress the referrer use local portfolio search.

## Updates

- Edit the profile, timeline, links and writing in `index.html`. Replace `Anish-Kumar-Pal-Resume.pdf` to update both résumé links.
- Edit `projects.js` to maintain the searchable archive. Each project has a title, category, tags, summary and detail. Set `repo` to the repository name under [anishpal2235](https://github.com/anishpal2235). Put recent entries first. The first three entries with repositories also appear under Recent on GitHub. The site does not make live GitHub API requests.
- To feature a project, add an illustrative WebP cover to `images/` and give the entry a `cover` field matching its filename without the extension. The optional `figure` field links to an original project image.
- The contact form prepares a draft in the visitor’s mail app. The visitor sends it there. No form data is submitted to Google Sheets. The older example scripts are unused.
- Keep `CNAME` intact for the custom domain. Push tested changes to `main` for publication.

## Credits

The interactive globe uses a local sample of [Natural Earth land polygons](https://www.naturalearthdata.com/downloads/110m-physical-vectors/110m-land/) in the public domain. Orbits and connections are illustrative. Use the left and right arrow keys or drag to rotate. The animation respects reduced motion.

DM Sans is self-hosted under the [SIL Open Font License](fonts/OFL.txt). The three featured project covers are AI-generated illustrations. The case studies link to the original project figures where available.

Project and career details draw on the [résumé](Anish-Kumar-Pal-Resume.pdf), [LinkedIn profile](https://www.linkedin.com/in/anish-pal-079200229/) and public repositories. The Nervous Nineties uses [Cricsheet data](https://cricsheet.org/downloads/) under the [ODC Attribution License](https://cricsheet.org/licensing/).
