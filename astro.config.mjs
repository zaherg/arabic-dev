import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { satteri } from "@astrojs/markdown-satteri";
import mdx from "@astrojs/mdx";
import sitemap from "@astrojs/sitemap";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "astro/config";

import { codeBlockDirection } from "./src/code-direction.mjs";
import { untrustedMarkdownForPosts } from "./src/markdown-safety.mjs";

const UMAMI_WEBSITE_ID =
    process.env.PUBLIC_UMAMI_WEBSITE_ID || "2b19d504-a7d9-4dd3-9c1f-eae6b66e5d5e";
const UMAMI_ORIGIN = "https://um.nanosite.app";

// Map each post URL to its frontmatter date so the sitemap serializer can
// emit a per-URL <lastmod>. The content layer is not importable from the
// config module, so we read the frontmatter dates directly from disk.
// Articles live at src/content/posts/<category>/<slug>/index.{md,mdx}.
const postsByUrl = new Map();
const postsDir = join(process.cwd(), "src/content/posts");
for (const category of readdirSync(postsDir, { withFileTypes: true })) {
    if (!category.isDirectory()) continue;
    for (const article of readdirSync(join(postsDir, category.name), { withFileTypes: true })) {
        if (!article.isDirectory()) continue;
        const file = ["index.md", "index.mdx"]
            .map((name) => join(postsDir, category.name, article.name, name))
            .find((path) => existsSync(path));
        if (!file) continue;
        const raw = readFileSync(file, "utf8");
        const match = raw.match(/^---\n([\s\S]*?)\n---/);
        const dateMatch = match?.[1].match(/^date:\s*(.+)$/m);
        if (!dateMatch) continue;
        postsByUrl.set(
            `https://arabic.dev/posts/${category.name}/${article.name}`,
            dateMatch[1].trim(),
        );
    }
}

const mermaidBlocks = {
    name: "mermaid-blocks",
    element: {
        filter: ["pre"],
        visit(node, ctx) {
            const code = node.children?.[0];
            const classNames = code?.properties?.className ?? [];
            if (
                !(
                    code?.tagName === "code" &&
                    (classNames.includes("language-mermaid") ||
                        node.properties?.dataLanguage === "mermaid")
                )
            ) {
                return;
            }

            return {
                type: "element",
                tagName: "pre",
                properties: { className: ["mermaid"] },
                children: [{ type: "text", value: ctx.textContent(node) }],
            };
        },
    },
};

const callouts = {
    name: "callouts",
    containerDirective(node, ctx) {
        if (!["note", "tip", "warning", "important"].includes(node.name)) return;

        ctx.setProperty(node, "data", {
            hName: "aside",
            hProperties: { class: `callout callout-${node.name}` },
        });
    },
};

const externalLinks = {
    name: "external-links",
    element: {
        filter: ["a"],
        visit(node, ctx) {
            const href = node.properties.href;
            if (typeof href !== "string") return;
            const offsite = /^https?:\/\//.test(href) && !href.startsWith("https://arabic.dev");
            if (!offsite) return;

            ctx.setProperty(node, "target", "_blank");
            ctx.setProperty(node, "rel", "noopener noreferrer");

            const prev = node.properties.className;
            const classes = new Set([].concat(prev ?? []).map(String));
            classes.add("external");
            ctx.setProperty(node, "className", [...classes]);
        },
    },
};

const mermaidRenderer = () => ({
    name: "mermaid-renderer",
    hooks: {
        "astro:config:setup"({ injectScript }) {
            injectScript(
                "page",
                `
                    let mermaidPromise;

                    const renderMermaid = async () => {
                        const nodes = document.querySelectorAll("pre.mermaid");
                        if (nodes.length === 0) return;

                        mermaidPromise ??= import("mermaid").then((m) => {
                            m.default.initialize({ startOnLoad: false });
                            return m.default;
                        });
                        const mermaid = await mermaidPromise;
                        return mermaid.run({ nodes });
                    };

                    document.addEventListener("astro:page-load", renderMermaid);
                    renderMermaid();
                `,
            );
        },
    },
});

const umamiAnalytics = () => {
    return {
        name: "umami-analytics",
        hooks: {
            "astro:config:setup"({ command, injectScript }) {
                injectScript(
                    "head-inline",
                    `
            (function () {
              ${command === "dev" ? 'localStorage.setItem("umami.disabled", "1");' : ""}

              var script = document.createElement("script");
              var viewTransitionsEnabled = document.querySelector("meta[name='astro-view-transitions-enabled']")?.content;

              script.src = "${UMAMI_ORIGIN}/script.js";
              script.defer = true;
              script.setAttribute("data-website-id", "${UMAMI_WEBSITE_ID}");
              script.setAttribute("data-domains", "arabic.dev");
              script.setAttribute("data-host-url", "${UMAMI_ORIGIN}");

              if (viewTransitionsEnabled) {
                script.setAttribute("data-astro-rerun", "true");
              }

              document.head.appendChild(script);
            })();
          `,
                );
            },
        },
    };
};

export default defineConfig({
    build: {
        inlineStylesheets: "always",
    },
    trailingSlash: "ignore",
    site: "https://arabic.dev",
    compressHTML: true,
    vite: {
        plugins: [tailwindcss()],
        build: { chunkSizeWarningLimit: 700 },
    },
    syntaxHighlight: {
        type: "shiki",
        excludeLangs: ["mermaid"],
    },
    markdown: {
        processor: satteri({
            features: { directive: true },
            mdastPlugins: [untrustedMarkdownForPosts, callouts],
            hastPlugins: [externalLinks, mermaidBlocks],
        }),
        shikiConfig: {
            themes: { light: "vitesse-light", dark: "vitesse-dark" },
            transformers: [codeBlockDirection],
        },
    },

    integrations: [
        mermaidRenderer(),
        mdx(),
        sitemap({
            serialize(item) {
                const url = item.url.replace(/\/$/, "");
                const date = postsByUrl.get(url);
                if (date) {
                    return { ...item, lastmod: new Date(date).toISOString() };
                }
                return item;
            },
        }),
        umamiAnalytics(),
    ],
    experimental: {
        incrementalBuild: true,
    },
});
