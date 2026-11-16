import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

import { isUnsafeUrl } from "../src/markdown-safety.mjs";

export const CATEGORIES = ["articles", "glossary", "tools", "tutorials"];
const ROOT_FILES = [".gitkeep", "template.txt"];
export const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const IMAGE_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*\.(png|jpe?g|webp|avif)$/;
// SVG is excluded: an SVG served from the site origin can run scripts.
const MAX_IMAGE_BYTES = 3 * 1024 * 1024;
const SOURCES_HEADING = "## المصادر";
// Published before the sources rule existed; remove an id once its article gains a sources section.
const LEGACY_WITHOUT_SOURCES = new Set([
    "glossary/what-is-api",
    "glossary/what-is-docker",
    "glossary/what-is-jwt",
    "glossary/what-is-kubernetes",
    "glossary/what-is-llm",
    "glossary/what-is-mcp",
    "glossary/what-is-rag",
    "tutorials/building-wp-plugin-for-ai-consumption",
]);
const ALLOWED_IMPORTS = new Map([
    ["@/components/Callout.astro", { kind: "default", name: "Callout" }],
    ["@/components/TermTable.astro", { kind: "default", name: "TermTable" }],
    ["astro:assets", { kind: "named", name: "Image" }],
]);
// Autolinks such as <https://example.com> are Markdown links, not HTML.
const AUTOLINK = /<(?:https?:\/\/|mailto:)[^\s<>]*>/gi;
const HTML_TAG = /<\/?([A-Za-z][A-Za-z0-9-]*)/g;
const EVENT_HANDLER = /(?:^|\s)on[a-z]+\s*=/i;
const SPREAD_ATTRIBUTE = /\{\s*\.\.\./;
const LINK_DESTINATION = /\]\(\s*<?([^)>\s]+)/g;
const LINK_DEFINITION = /^\s{0,3}\[[^\]]+\]:\s*<?([^>\s]+)/;
const ATTRIBUTE_VALUE = /=\s*(["'])(.*?)\1/g;
const NAMED_ENTITIES = { colon: ":", tab: "\t", newline: "\n", sol: "/" };
const FENCE_OPEN = /^\s*(`{3,}|~{3,})/;
const FENCE_CLOSE = /^\s*(`{3,}|~{3,})\s*$/;
const EM_DASH_MESSAGE =
    "em-dash character found; replace it with a normal hyphen or restructure the sentence";
// A link can point outside the repository and make the build read any file.
const SYMLINK_MESSAGE = "symbolic links are not allowed; add the file itself";
const IMPORT_LINE = /^import\s+(.+?)\s+from\s+(["'])([^"']+)\2;?\s*$/;

/**
 * Masks frontmatter and fenced code so prose rules skip machine content,
 * keeping line numbers stable.
 *
 * Indented code blocks are deliberately treated as prose: four-space
 * indentation also continues list items, so masking it would let raw HTML
 * inside a list escape the checks. The contribution guide asks for fenced code.
 */
export function maskCode(source) {
    const lines = source.split("\n");
    const masked = [];
    let fence = null;
    let fenceStart = 0;
    let inFrontmatter = false;

    lines.forEach((line, index) => {
        if (index === 0 && line.trim() === "---") {
            inFrontmatter = true;
            masked.push("");
            return;
        }
        if (inFrontmatter) {
            if (line.trim() === "---") inFrontmatter = false;
            masked.push("");
            return;
        }
        if (fence) {
            const close = line.match(FENCE_CLOSE);
            if (close && close[1][0] === fence[0] && close[1].length >= fence.length) fence = null;
            masked.push("");
            return;
        }
        const open = line.match(FENCE_OPEN);
        if (open) {
            fence = open[1];
            fenceStart = index + 1;
            masked.push("");
            return;
        }
        masked.push(line.replace(/`[^`\n]*`/g, ""));
    });

    return { masked, unclosedFence: fence ? fenceStart : null };
}

// Markdown decodes character references in link destinations and browsers
// decode them in attributes, so "&#106;avascript:" must be checked as "javascript:".
function decodeEntities(text) {
    return text
        .replace(/&#x([0-9a-f]+);?/gi, (_, hex) => String.fromCodePoint(Number.parseInt(hex, 16)))
        .replace(/&#(\d+);?/g, (_, dec) => String.fromCodePoint(Number(dec)))
        .replace(/&([a-z]+);/gi, (match, name) => NAMED_ENTITIES[name.toLowerCase()] ?? match);
}

function unsafeUrlsIn(line) {
    const urls = [
        ...[...line.matchAll(LINK_DESTINATION)].map((match) => match[1]),
        ...[...line.matchAll(ATTRIBUTE_VALUE)].map((match) => match[2]),
    ];
    const definition = line.match(LINK_DEFINITION);
    if (definition) urls.push(definition[1]);
    return urls.filter((url) => isUnsafeUrl(decodeEntities(url)));
}

function frontmatterText(source) {
    const match = source.match(/^---\n([\s\S]*?)\n---/);
    return match ? match[1] : null;
}

export function validatePosts(postsDir) {
    const errors = [];
    const add = (path, message, line) => errors.push({ path, message, line });

    if (!existsSync(postsDir)) {
        return [{ path: "", message: `posts directory not found: ${postsDir}` }];
    }

    for (const entry of readdirSync(postsDir, { withFileTypes: true })) {
        if (entry.isSymbolicLink()) {
            add(entry.name, SYMLINK_MESSAGE);
            continue;
        }
        if (entry.isFile()) {
            if (!ROOT_FILES.includes(entry.name)) {
                add(
                    entry.name,
                    `unexpected file at the posts root; allowed: ${ROOT_FILES.join(", ")}`,
                );
            }
            continue;
        }
        if (!CATEGORIES.includes(entry.name)) {
            add(
                entry.name,
                `unknown category folder "${entry.name}"; use one of: ${CATEGORIES.join(", ")}`,
            );
            continue;
        }
        validateCategory(postsDir, entry.name, add);
    }

    return errors.sort((a, b) => a.path.localeCompare(b.path) || (a.line ?? 0) - (b.line ?? 0));
}

function validateCategory(postsDir, category, add) {
    const categoryDir = join(postsDir, category);
    for (const entry of readdirSync(categoryDir, { withFileTypes: true })) {
        if (entry.isSymbolicLink()) {
            add(`${category}/${entry.name}`, SYMLINK_MESSAGE);
            continue;
        }
        if (entry.isFile()) {
            if (entry.name === ".gitkeep") continue;
            add(
                `${category}/${entry.name}`,
                "articles must be <category>/<slug>/index.md or index.mdx",
            );
            continue;
        }
        if (!SLUG_RE.test(entry.name)) {
            add(
                `${category}/${entry.name}`,
                `folder name must be lowercase kebab-case (letters, digits, single hyphens): "${entry.name}"`,
            );
            continue;
        }
        validateArticleFolder(postsDir, category, entry.name, add);
    }
}

function validateArticleFolder(postsDir, category, slug, add) {
    const id = `${category}/${slug}`;
    const folder = join(postsDir, category, slug);
    const entries = [];
    for (const entry of readdirSync(folder, { withFileTypes: true })) {
        if (entry.isSymbolicLink()) add(`${id}/${entry.name}`, SYMLINK_MESSAGE);
        else entries.push(entry);
    }
    const indexFiles = entries.filter(
        (entry) => entry.name === "index.md" || entry.name === "index.mdx",
    );

    if (indexFiles.length === 0) {
        add(id, "missing index.md or index.mdx");
        return;
    }
    if (indexFiles.length > 1) {
        add(id, "has both index.md and index.mdx; keep exactly one");
        return;
    }

    for (const entry of entries) {
        const path = `${id}/${entry.name}`;
        if (entry.name === indexFiles[0].name) continue;
        if (entry.isDirectory()) {
            add(path, "subdirectories are not allowed inside an article folder");
            continue;
        }
        if (!IMAGE_RE.test(entry.name)) {
            add(
                path,
                "only article files and images are allowed; image names must be lowercase kebab-case with png, jpg, jpeg, webp, or avif",
            );
            continue;
        }
        if (statSync(join(folder, entry.name)).size > MAX_IMAGE_BYTES) {
            add(path, "image exceeds 3 MB; compress it before submitting");
        }
    }

    validateArticleFile(folder, id, indexFiles[0].name, add);
}

function validateArticleFile(folder, id, fileName, add) {
    const path = `${id}/${fileName}`;
    const source = readFileSync(join(folder, fileName), "utf8");
    validateFrontmatter(frontmatterText(source), path, add);

    const { masked, unclosedFence } = maskCode(source);
    const isMdx = fileName.endsWith(".mdx");
    if (unclosedFence !== null) {
        add(path, `unclosed code fence opened at line ${unclosedFence}`);
    }

    masked.forEach((line, index) => {
        validateBodyLine(line, index + 1, isMdx, path, add);
        if (isMdx) validateMdxImport(line, index + 1, folder, path, add);
    });
    if (isMdx) validateMdxComponents(masked, path, add);
    validateSources(masked, id, path, add);
}

function validateFrontmatter(frontmatter, path, add) {
    if (frontmatter === null) {
        add(path, "missing frontmatter: the file must start with a --- line and close it with ---");
        return;
    }
    if (/^imageUrl:/m.test(frontmatter) && !/^imageUrl:\s*["']?\.\//m.test(frontmatter)) {
        add(
            path,
            'imageUrl must point at a file in the article folder, for example imageUrl: "./cover.png"',
        );
    }
    if (/^slug:/m.test(frontmatter)) {
        add(path, "remove the slug field; the folder name is the article URL");
    }
    // Frontmatter starts on line 2, after the opening --- line.
    frontmatter.split("\n").forEach((line, index) => {
        if (line.includes("\u2014")) add(path, EM_DASH_MESSAGE, index + 2);
    });
}

function validateBodyLine(line, lineNumber, isMdx, path, add) {
    if (line.includes("\u2014")) add(path, EM_DASH_MESSAGE, lineNumber);

    const htmlTags = [...line.replace(AUTOLINK, "").matchAll(HTML_TAG)]
        // In MDX, capitalized tags are components, checked by validateMdxComponents.
        .filter((match) => !isMdx || /^[a-z]/.test(match[1]));
    if (htmlTags.length > 0) {
        add(
            path,
            `raw HTML is not allowed (<${htmlTags[0][1]}>); use Markdown syntax${isMdx ? " or an allowed component" : ""}`,
            lineNumber,
        );
    }
    if (EVENT_HANDLER.test(line)) {
        add(path, "event handler attributes such as onclick are not allowed", lineNumber);
    }
    if (isMdx && SPREAD_ATTRIBUTE.test(line)) {
        add(path, "spread attributes such as {...props} are not allowed", lineNumber);
    }
    if (unsafeUrlsIn(line).length > 0) {
        add(path, "links must not use the javascript, vbscript, or data schemes", lineNumber);
    }
}

function validateSources(masked, id, path, add) {
    const hasSources = masked.some((line) => line.trimEnd() === SOURCES_HEADING);
    if (LEGACY_WITHOUT_SOURCES.has(id)) {
        if (hasSources) {
            add(path, `this article now has sources; remove "${id}" from LEGACY_WITHOUT_SOURCES`);
        }
    } else if (!hasSources) {
        add(path, `missing "${SOURCES_HEADING}" heading at the end of the article`);
    }
}

function validateMdxImport(line, lineNumber, folder, path, add) {
    if (/^\s*export\b/.test(line)) {
        add(path, "export statements are not allowed in contributed MDX", lineNumber);
        return;
    }
    if (!/^\s*import\b/.test(line)) return;

    const match = line.match(IMPORT_LINE);
    if (!match) {
        add(path, 'imports must be a single line of the form import X from "...";', lineNumber);
        return;
    }
    const [, clause, , source] = match;
    const allowed = ALLOWED_IMPORTS.get(source);
    if (allowed) {
        const clauseOk =
            allowed.kind === "default" ? clause === allowed.name : /^\{\s*Image\s*\}$/.test(clause);
        if (!clauseOk) {
            add(
                path,
                `import from "${source}" must be ${allowed.kind === "default" ? allowed.name : "{ Image }"}`,
                lineNumber,
            );
        }
        return;
    }
    if (source.startsWith("./")) {
        const file = source.slice(2);
        if (!IMAGE_RE.test(file) || !existsSync(join(folder, file))) {
            add(
                path,
                `relative import "${source}" must reference an existing image in this article folder`,
                lineNumber,
            );
        } else if (!/^[A-Za-z_$][\w$]*$/.test(clause)) {
            add(path, `image import must be a single identifier, got "${clause}"`, lineNumber);
        }
        return;
    }
    add(
        path,
        `importing "${source}" is not allowed; use Callout, TermTable, Image, or an image from this folder`,
        lineNumber,
    );
}

function validateMdxComponents(masked, path, add) {
    const imported = new Set();
    for (const line of masked) {
        const match = line.match(IMPORT_LINE);
        if (!match) continue;
        const allowed = ALLOWED_IMPORTS.get(match[3]);
        if (allowed) imported.add(allowed.name);
        else if (match[3].startsWith("./")) imported.add(match[1].trim());
    }
    masked.forEach((line, index) => {
        for (const tag of line.matchAll(/<([A-Z][A-Za-z0-9]*)/g)) {
            if (!imported.has(tag[1])) {
                add(
                    path,
                    `component <${tag[1]}> is not imported from an allowed module`,
                    index + 1,
                );
            }
        }
    });
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
    const postsDir = join(process.cwd(), "src/content/posts");
    const errors = validatePosts(postsDir);
    if (errors.length > 0) {
        for (const error of errors) {
            const location = error.line ? `${error.path}:${error.line}` : error.path;
            console.error(`src/content/posts/${location}: ${error.message}`);
        }
        console.error(`\nContent check failed with ${errors.length} problem(s).`);
        process.exit(1);
    }
    const count = readdirSync(postsDir, { withFileTypes: true })
        .filter((entry) => entry.isDirectory())
        .flatMap((entry) =>
            readdirSync(join(postsDir, entry.name), { withFileTypes: true }).filter((article) =>
                article.isDirectory(),
            ),
        ).length;
    console.log(`Content OK: ${count} articles`);
}
