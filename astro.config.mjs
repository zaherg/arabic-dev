import cloudflare from "@astrojs/cloudflare";
import { satteri } from "@astrojs/markdown-satteri";
import mdx from "@astrojs/mdx";
import sitemap from "@astrojs/sitemap";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "astro/config";

const callouts = {
    name: "callouts",
    containerDirective(node, ctx) {
        if (!["note", "tip", "warning"].includes(node.name)) return;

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
            const classes = Array.isArray(prev) ? prev : prev ? [String(prev)] : [];
            if (!classes.includes("external")) classes.push("external");
            ctx.setProperty(node, "className", classes);
        },
    },
};

export default defineConfig({
    trailingSlash: "ignore",
    output: "static",
    adapter: cloudflare(),
    site: "https://arabic.dev",
    compressHTML: true,
    vite: { plugins: [tailwindcss()] },

    markdown: {
        processor: satteri({
            features: { directive: true },
            mdastPlugins: [callouts],
            hastPlugins: [externalLinks],
        }),
        shikiConfig: { themes: { light: "vitesse-light", dark: "vitesse-dark" } },
    },

    integrations: [mdx(), sitemap()],
});
