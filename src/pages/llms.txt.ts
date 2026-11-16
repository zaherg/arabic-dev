import type { APIContext } from "astro";

import { arabic_terms } from "@/constants";
import { sortedPosts } from "@/utils";
import { getCollection } from "astro:content";

export async function GET(context: APIContext) {
    const posts = sortedPosts(await getCollection("posts"));
    const base = context.site?.toString().replace(/\/$/, "") ?? "";
    const list = posts
        .map((p) => `- [${p.data.title}](${base}/posts/${p.id}/): ${p.data.description ?? ""}`)
        .join("\n");
    const body = `# ${arabic_terms.title}\n\n> ${arabic_terms.description}\n\n## المقالات\n\n${list}\n`;
    return new Response(body, {
        headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
}
