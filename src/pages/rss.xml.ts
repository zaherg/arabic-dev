import rss from "@astrojs/rss";
import type { APIContext } from "astro";

import { arabic_terms } from "@/constants";
import { getCollection } from "astro:content";

export async function GET(context: APIContext) {
    const posts = (await getCollection("posts")).sort(
        (a, b) => b.data.date.valueOf() - a.data.date.valueOf(),
    );
    return rss({
        title: arabic_terms.title,
        description: arabic_terms.description,
        site: context?.site ?? "",
        items: posts.map((p) => ({
            title: p.data.title,
            pubDate: p.data.date,
            description: p.data.description,
            link: `/posts/${p.id}/`,
        })),
    });
}
