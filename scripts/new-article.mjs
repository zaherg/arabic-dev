import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import { CATEGORIES, SLUG_RE } from "./validate-content.mjs";

const postsDir = join(process.cwd(), "src/content/posts");
const [category, slug, ...extra] = process.argv.slice(2);
const usage = `Usage: npm run new-article -- <category> <slug>\n  category: ${CATEGORIES.join(", ")}\n  slug: lowercase English letters and digits separated by single hyphens, for example how-to-configure-git`;

if (!category || !slug || extra.length > 0) {
    console.error(usage);
    process.exit(1);
}
if (!CATEGORIES.includes(category)) {
    console.error(`Unknown category "${category}".\n${usage}`);
    process.exit(1);
}
if (!SLUG_RE.test(slug)) {
    console.error(`Invalid slug "${slug}".\n${usage}`);
    process.exit(1);
}

// The template's image lines and their comment are dropped: the new folder has
// no cover.png yet, and a dangling imageUrl would fail the build.
const today = new Date().toISOString().slice(0, 10);
const content = readFileSync(join(postsDir, "template.txt"), "utf8")
    .split("\n")
    .filter((line) => !/^(imageUrl:|imageAlt:|# )/.test(line))
    .join("\n")
    .replace(/^date:.*$/m, `date: ${today}`);

const folder = join(postsDir, category, slug);
const file = join(folder, "index.md");
mkdirSync(folder, { recursive: true });
try {
    // "wx" refuses to overwrite an existing article.
    writeFileSync(file, content, { flag: "wx" });
} catch (error) {
    if (error.code === "EEXIST") {
        console.error(`Article already exists: ${file}`);
        process.exit(1);
    }
    throw error;
}

console.log(`Created ${file}`);
console.log(
    "Next: set title, description, author.name, and author.github, then write the article.",
);
console.log(
    "Add a main image as cover.png in the same folder and set imageUrl and imageAlt if needed.",
);
