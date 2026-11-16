#!/usr/bin/env node
/**
 * Autoindex: notify search engines (IndexNow) about the site's URLs.
 *
 * Reads the freshly built sitemap (dist/sitemap-index.xml, which may be a
 * sitemap index pointing at child sitemaps), extracts every <loc>, and POSTs
 * the full URL list to the IndexNow API in bulk. The API accepts up to 10,000
 * URLs per request, so the list is split into batches of that size.
 *
 * Running after every deploy keeps search engines in sync with the current
 * content inventory in a single bulk submission, which is exactly the "added,
 * updated, or removed" case IndexNow is designed for.
 *
 * Usage:
 *   node scripts/autoindex.mjs
 *
 * Env:
 *   INDEXNOW_KEY   (required) the verified IndexNow API key.
 *   INDEXNOW_HOST  (optional) host to submit for. Defaults to the site host.
 *   SITEMAP_PATH   (optional) path to the sitemap. Defaults to dist/sitemap-index.xml.
 *   DRY_RUN        (optional) "1" to print what would be submitted without sending.
 */

import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";

const INDEXNOW_API = "https://api.indexnow.org/indexnow";
const MAX_BATCH = 10_000;

const key = process.env.INDEXNOW_KEY;
if (!key) {
    console.error("autoindex: INDEXNOW_KEY is required");
    process.exit(1);
}

const unescapeXml = (s) =>
    s
        .replace(/&amp;/g, "&")
        .replace(/&lt;/g, "<")
        .replace(/&gt;/g, ">")
        .replace(/&quot;/g, '"')
        .replace(/&#39;/g, "'");

// Collect every <loc> across a sitemap index and its child sitemaps.
const collectUrls = (path, seen = new Set()) => {
    const abs = resolve(path);
    if (seen.has(abs)) return [];
    seen.add(abs);

    const xml = readFileSync(abs, "utf8");
    const locs = [...xml.matchAll(/<loc>\s*([\s\S]*?)\s*<\/loc>/g)].map((m) => m[1].trim());

    if (xml.includes("<sitemapindex")) {
        // Child sitemaps live next to the index in the build output.
        return locs.flatMap((child) =>
            collectUrls(resolve(dirname(abs), child.split("/").pop()), seen),
        );
    }

    return locs.map(unescapeXml).filter(Boolean);
};

const sitemapPath = resolve(process.env.SITEMAP_PATH ?? "dist/sitemap-index.xml");
const dryRun = process.env.DRY_RUN === "1";

const urls = [...new Set(collectUrls(sitemapPath))];
if (urls.length === 0) {
    console.log("autoindex: no URLs found in sitemap, nothing to submit");
    process.exit(0);
}

const host = process.env.INDEXNOW_HOST ?? new URL(urls[0]).host;

const submit = async (batch) => {
    const res = await fetch(INDEXNOW_API, {
        method: "POST",
        headers: { "Content-Type": "application/json; charset=utf-8" },
        body: JSON.stringify({ host, key, urlList: batch }),
    });
    return res;
};

let submitted = 0;
for (let i = 0; i < urls.length; i += MAX_BATCH) {
    const batch = urls.slice(i, i + MAX_BATCH);
    if (dryRun) {
        batch.forEach((u) => {
            console.log(`  ${u}`);
        });
        submitted += batch.length;
        continue;
    }

    const res = await submit(batch);
    const ok = res.status === 200 || res.status === 202;
    console.log(
        `autoindex: submitted ${batch.length} URLs -> HTTP ${res.status}${ok ? "" : ` ${await res.text()}`}`,
    );
    if (!ok) process.exitCode = 1;
    submitted += batch.length;
}

console.log(`autoindex: done, ${submitted} URL(s) submitted to IndexNow for ${host}`);
