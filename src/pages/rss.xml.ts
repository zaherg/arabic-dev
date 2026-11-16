import rss from "@astrojs/rss";
import type { APIContext } from "astro";

import { arabic_terms } from "@/constants";
import { escapeXml, feedItems } from "@/utils";

export async function GET(context: APIContext) {
    const items = await feedItems();
    return rss({
        title: arabic_terms.title,
        description: arabic_terms.description,
        site: context?.site ?? "",
        xmlns: { dc: "http://purl.org/dc/elements/1.1/" },
        items: items.map(({ authorName, ...item }) => ({
            ...item,
            customData: `<dc:creator>${escapeXml(authorName)}</dc:creator>`,
        })),
    });
}
