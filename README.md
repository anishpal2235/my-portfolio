# Anish Kumar Pal · Research portfolio

[anishresearch.tech](https://anishresearch.tech) runs on GitHub Pages. The site is plain HTML, CSS and JavaScript. No build, API credentials or runtime package installation are required.

## Local preview

Run `python -m http.server 8000 --bind 127.0.0.1` here and visit [localhost:8000](http://localhost:8000). Test downloads over HTTP since browsers can restrict them on file URLs.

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
