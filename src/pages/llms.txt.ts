import type { APIContext } from "astro";

import { getCollection } from "astro:content";

export async function GET(context: APIContext) {
    const posts = (await getCollection("posts")).sort(
        (a, b) => b.data.date.valueOf() - a.data.date.valueOf(),
    );
    const base = context.site?.toString().replace(/\/$/, "") ?? "";
    const list = posts
        .map((p) => `- [${p.data.title}](${base}/posts/${p.id}/): ${p.data.description ?? ""}`)
        .join("\n");
    const body = `# مدونة تقنية\n\n> مدونة تقنية بالعربية: شروحات ومقالات في البرمجة والبنية التحتية.\n\n## المقالات\n\n${list}\n`;
    return new Response(body, {
        headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
}
