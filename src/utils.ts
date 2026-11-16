import { markdownToHtml } from "satteri";

import { arabic_terms } from "@/constants";
import { untrustedMarkdown } from "@/markdown-safety.mjs";
import { type CollectionEntry, getCollection } from "astro:content";

export const readingTime = (body?: string) => {
    const words = body?.split(/\s+/).filter(Boolean).length ?? 0;
    return Math.max(1, Math.round(words / 150));
};

export const readingTimeLabel = (mins: number) => {
    if (!mins) return null;
    if (mins === 1) return arabic_terms.one_min;
    if (mins === 2) return arabic_terms.two_min;
    if (mins <= 10) return `${new Intl.NumberFormat("ar-sy").format(mins)} ${arabic_terms.min}`;
    return `${new Intl.NumberFormat("ar-sy").format(mins)} ${arabic_terms.minutes}`;
};

export const formattedDate = (date: number | Date | undefined) =>
    new Intl.DateTimeFormat("ar-sy", {
        year: "numeric",
        month: "long",
        day: "numeric",
    }).format(date);

// JSON-LD is written into a <script> element, where a literal "</script>" in
// contributor frontmatter would end the element. Escaping "<" keeps the JSON
// identical for parsers while making that impossible.
export const jsonLd = (value: unknown) => JSON.stringify(value).replace(/</g, "\\u003c");

export const escapeXml = (s: string) =>
    s.replace(
        /[&<>"']/g,
        (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c] ?? c,
    );

export const sortedPosts = (posts: CollectionEntry<"posts">[]) =>
    posts
        .filter((post) => process.env.NODE_ENV !== "production" || !post.data.draft)
        .sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());

// Convert MDX-only syntax so the body renders as plain markdown for feeds.
// <Image src={x} alt="..." /> becomes a markdown image placeholder with the alt text.
function stripMdx(body: string): string {
    return body
        .replace(/^(?:import|export)\s[^\n]*\n?/gm, "")
        .replace(/<Image[^>]*alt="([^"]*)"[^>]*\/>/g, "![$1]")
        .replace(/<[A-Z][^>]*\/>/g, "")
        .replace(/<\/?[A-Z][^>]*>/g, "")
        .replace(/\{[^}\n]*\}/g, "");
}

export async function feedItems() {
    const posts = sortedPosts(await getCollection("posts"));
    return Promise.all(
        posts.map(async (p) => ({
            link: `/posts/${p.id}/`,
            title: p.data.title,
            pubDate: p.data.date,
            updated: p.data.updated,
            description: p.data.description,
            authorName: p.data.author.name,
            content: markdownToHtml(stripMdx(p.body ?? ""), { mdastPlugins: [untrustedMarkdown] })
                .html,
        })),
    );
}
