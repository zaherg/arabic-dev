import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

export const MARKER = "<!-- article-author-notify -->";
const CATEGORIES = ["articles", "glossary", "tools", "tutorials"];
const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
// Same rule as src/content.config.ts.
const HANDLE_RE = /^[A-Za-z0-9](?:[A-Za-z0-9]|-(?=[A-Za-z0-9])){0,38}$/;
const POSTS_PREFIX = "src/content/posts/";

// Returns "<category>/<slug>" for any path inside an article folder, else null.
export function articleIdOf(path) {
    if (typeof path !== "string" || !path.startsWith(POSTS_PREFIX)) return null;
    const segments = path.slice(POSTS_PREFIX.length).split("/");
    if (segments.length < 2) return null;
    const [category, slug] = segments;
    if (!CATEGORIES.includes(category) || !SLUG_RE.test(slug)) return null;
    return `${category}/${slug}`;
}

// Returns the author.github handle from a markdown file's frontmatter, or null.
export function parseAuthorHandle(markdown) {
    const frontmatter = markdown.match(/^---\n([\s\S]*?)\n---/)?.[1];
    if (!frontmatter) return null;

    const lines = frontmatter.split("\n");
    const authorIndex = lines.findIndex((line) => /^author:\s*$/.test(line));
    if (authorIndex === -1) return null;

    for (let index = authorIndex + 1; index < lines.length; index += 1) {
        const line = lines[index];
        if (!/^\s/.test(line)) return null;
        const match = line.match(/^\s+github:\s*["']?([^"'\s]+)["']?\s*$/);
        if (match) return HANDLE_RE.test(match[1]) ? match[1] : null;
    }
    return null;
}

// Returns sorted, de-duplicated handles to mention.
export function selectHandles({ changedPaths, readArticle, prAuthor }) {
    const ids = new Set();
    for (const path of changedPaths) {
        const id = articleIdOf(path);
        if (id) ids.add(id);
    }

    const handles = new Set();
    for (const id of ids) {
        const markdown = readArticle(id);
        if (!markdown) continue;
        const handle = parseAuthorHandle(markdown);
        if (!handle) continue;
        if (prAuthor && handle.toLowerCase() === prAuthor.toLowerCase()) continue;
        handles.add(handle);
    }
    return [...handles].sort();
}

export function buildComment(handles) {
    if (handles.length === 0) return null;
    const mentions = handles.map((handle) => `@${handle}`).join(" ");
    return [
        MARKER,
        `يعدّل طلب السحب هذا مقالاً كتبه: ${mentions}`,
        "يمكنك مراجعة التعديل وإبداء رأيك هنا، ويبقى قرار القبول للمشرف على المشروع.",
    ].join("\n");
}

function gh(args, options = {}) {
    return execFileSync("gh", args, { encoding: "utf8", ...options });
}

function readArticle(id) {
    for (const name of ["index.md", "index.mdx"]) {
        const file = join(process.cwd(), "src/content/posts", id, name);
        if (existsSync(file)) return readFileSync(file, "utf8");
    }
    return null;
}

// Decides what to do with the marker comment. A PR that stops editing other
// people's articles after a later push must not keep a stale mention.
export function commentAction({ body, existingBody }) {
    if (body === null) return existingBody === null ? "none" : "delete";
    if (existingBody === null) return "create";
    return existingBody === body ? "none" : "update";
}

function findMarkerComment(repo, prNumber) {
    const id = gh([
        "api",
        "--paginate",
        `repos/${repo}/issues/${prNumber}/comments`,
        "--jq",
        `.[] | select(.body | startswith("${MARKER}")) | .id`,
    ])
        .split("\n")[0]
        .trim();
    if (!id) return null;
    if (!/^\d+$/.test(id)) throw new Error(`unexpected comment id: ${id}`);
    const body = gh(["api", `repos/${repo}/issues/comments/${id}`, "--jq", ".body"]).trim();
    return { id, body };
}

function main() {
    const repo = process.env.REPO ?? "";
    const prNumber = process.env.PR_NUMBER ?? "";
    const prAuthor = process.env.PR_AUTHOR ?? "";

    if (!/^[\w.-]+\/[\w.-]+$/.test(repo)) {
        console.error(`invalid REPO: ${JSON.stringify(repo)}`);
        process.exit(1);
    }
    if (!/^\d+$/.test(prNumber)) {
        console.error(`invalid PR_NUMBER: ${JSON.stringify(prNumber)}`);
        process.exit(1);
    }

    const changedPaths = gh([
        "api",
        "--paginate",
        `repos/${repo}/pulls/${prNumber}/files`,
        "--jq",
        ".[] | .filename, (.previous_filename // empty)",
    ])
        .split("\n")
        .filter(Boolean);

    const body = buildComment(selectHandles({ changedPaths, readArticle, prAuthor }));
    const existing = findMarkerComment(repo, prNumber);
    const action = commentAction({ body, existingBody: existing?.body ?? null });

    if (action === "create") {
        gh([
            "api",
            "-X",
            "POST",
            `repos/${repo}/issues/${prNumber}/comments`,
            "-f",
            `body=${body}`,
        ]);
    } else if (action === "update") {
        gh([
            "api",
            "-X",
            "PATCH",
            `repos/${repo}/issues/comments/${existing.id}`,
            "-f",
            `body=${body}`,
        ]);
    } else if (action === "delete") {
        gh(["api", "-X", "DELETE", `repos/${repo}/issues/comments/${existing.id}`]);
    }
    console.log(`Author notification: ${action}`);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
    main();
}
