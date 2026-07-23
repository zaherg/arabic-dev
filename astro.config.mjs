import cloudflare from "@astrojs/cloudflare";
import { satteri } from "@astrojs/markdown-satteri";
import mdx from "@astrojs/mdx";
import sitemap from "@astrojs/sitemap";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "astro/config";

const UMAMI_WEBSITE_ID =
    process.env.PUBLIC_UMAMI_WEBSITE_ID || "2b19d504-a7d9-4dd3-9c1f-eae6b66e5d5e";
const UMAMI_ORIGIN = "https://um.nanosite.app";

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
            const classes = new Set([].concat(prev ?? []).map(String));
            classes.add("external");
            ctx.setProperty(node, "className", [...classes]);
        },
    },
};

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
    trailingSlash: "ignore",
    // output: "static",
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

    integrations: [mdx(), sitemap(), umamiAnalytics()],
});
