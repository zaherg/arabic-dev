import type { APIContext } from "astro";

import { arabic_terms } from "@/constants";
import { escapeXml, feedItems } from "@/utils";

const iso = (date: Date) => date.toISOString();

export async function GET(context: APIContext) {
    const site = context.site?.toString().replace(/\/$/, "") ?? "https://arabic.dev";
    const items = await feedItems();
    const updated = items.reduce(
        (latest, item) =>
            (item.updated ?? item.pubDate) > latest ? (item.updated ?? item.pubDate) : latest,
        items[0]?.pubDate ?? new Date(),
    );

    const entries = items
        .map((item) => {
            const link = `${site}${item.link}`;
            const updatedAt = item.updated ?? item.pubDate;
            return `  <entry>
    <title>${escapeXml(item.title)}</title>
    <link href="${escapeXml(link)}"/>
    <id>${escapeXml(link)}</id>
    <published>${iso(item.pubDate)}</published>
    <updated>${iso(updatedAt)}</updated>
    <author><name>${escapeXml(item.authorName)}</name></author>
    ${item.description ? `<summary>${escapeXml(item.description)}</summary>` : ""}
    <content type="html"><![CDATA[${item.content}]]></content>
  </entry>`;
        })
        .join("\n");

    const xml = `<?xml version="1.0" encoding="utf-8"?>
<feed xmlns="http://www.w3.org/2005/Atom">
  <title>${escapeXml(arabic_terms.title)}</title>
  <subtitle>${escapeXml(arabic_terms.description)}</subtitle>
  <link href="${escapeXml(site)}/"/>
  <link rel="self" href="${escapeXml(site)}/atom.xml"/>
  <id>${escapeXml(site)}/</id>
  <updated>${iso(updated)}</updated>
  <author>
    <name>${escapeXml(arabic_terms.title)}</name>
  </author>
${entries}
</feed>`;

    return new Response(xml, {
        headers: { "Content-Type": "application/atom+xml; charset=utf-8" },
    });
}
