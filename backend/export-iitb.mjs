// Export an explicit list of public assets. Never copy environment files or Worker state.
import { copyFile, mkdir, readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname, join, resolve } from "node:path";

const source = fileURLToPath(new URL("../", import.meta.url));
const output = resolve(
  process.argv[2] || join(source, "../portfolio-review/IITB-25m1087"),
  "public_html",
);
await mkdir(dirname(output), { recursive: true });
await mkdir(output); // refuse to mix files with an existing export
const files = [
  "index.html",
  "terminal.html",
  "styles.css",
  "terminal.css",
  "script.js",
  "terminal.js",
  "portrait.js",
  "projects.js",
  "land.js",
  "globe.js",
  "signal.js",
  "service.js",
  "activity.js",
  "favicon.png",
  "mark.svg",
  "Anish-Kumar-Pal-Resume.pdf",
  "fonts/dm-sans.woff2",
  "fonts/jetbrains-mono.woff2",
  "fonts/OFL.txt",
  "fonts/JetBrains-OFL.txt",
  "images/anish.webp",
  "images/astrogrid.webp",
  "images/solar.webp",
  "images/unlearning.webp",
  "images/RLA.jpeg",
  "images/Solar.png",
  "images/Veg_Encroachment.png",
  "images/unlearning.png",
  "chat/chat.css",
  "chat/chat.js",
  "chat/answer.js",
  "chat/search.js",
  "chat/records.js",
];
for (const file of files) {
  const input = join(source, file);
  const target = join(output, file);
  await mkdir(dirname(target), { recursive: true });
  if (file === "chat/records.js") {
    const data = await readFile(input, "utf8");
    await writeFile(
      target,
      data.replaceAll('"/Anish-Kumar-Pal-Resume.pdf"', '"./Anish-Kumar-Pal-Resume.pdf"'),
    );
  } else if (["index.html", "script.js", "terminal.js"].includes(file)) {
    // Other IITB sites share this origin. Keep our theme preferences distinct.
    const text = await readFile(input, "utf8");
    await writeFile(
      target,
      text
        .replaceAll("localStorage.theme", 'localStorage["25m1087-theme"]')
        .replaceAll('"terminal-theme"', '"25m1087-terminal-theme"'),
    );
  } else {
    await copyFile(input, target);
  }
}
console.log(files.length, "files exported to", output);
