import assert from "node:assert/strict";
import test from "node:test";

import { pickRelatedPosts, postSectionOf } from "../src/related-posts.ts";

const makePost = (overrides) => ({
    id: "glossary/default",
    title: "Default",
    date: new Date("2026-08-01"),
    categories: [],
    draft: false,
    guest: false,
    ...overrides,
});

test("postSectionOf extracts known content folders and ignores unknown prefixes", () => {
    assert.equal(postSectionOf("glossary/what-is-api"), "glossary");
    assert.equal(postSectionOf("tutorials/coding-agent-harness-in-practice"), "tutorials");
    assert.equal(postSectionOf("articles/example"), "articles");
    assert.equal(postSectionOf("tools/cli"), "tools");
    assert.equal(postSectionOf("unknown/page"), undefined);
});

test("pickRelatedPosts ranks by shared categories across sections and preserves guest flags", () => {
    const current = makePost({
        id: "tutorials/coding-agent-harness-in-practice",
        title: "Harness Tutorial",
        date: new Date("2026-11-18"),
        categories: ["البرمجة", "الذكاء الصنعي"],
        guest: true,
    });
    const candidates = [
        current,
        makePost({
            id: "glossary/what-is-kubernetes",
            title: "Kubernetes",
            date: new Date("2026-12-07"),
            categories: ["مصطلحات", "DevOps"],
        }),
        makePost({
            id: "glossary/what-is-an-agent-harness",
            title: "Agent Harness",
            description: "  بيئة تشغيل الوكيل  ",
            date: new Date("2026-12-06"),
            categories: ["مصطلحات", "الذكاء الصنعي"],
            guest: false,
        }),
        makePost({
            id: "tutorials/building-wp-plugin-for-ai-consumption",
            title: "WP AI Plugin",
            description: "   ",
            date: new Date("2026-07-24"),
            categories: ["وردبريس", "الذكاء الصنعي"],
            guest: false,
        }),
        makePost({
            id: "articles/ai-coding",
            title: "AI Coding",
            description: "مقال عملي حول البرمجة بمساعدة النماذج.",
            date: new Date("2026-09-01"),
            categories: ["البرمجة", "الذكاء الصنعي"],
            guest: true,
        }),
        makePost({
            id: "glossary/draft-ai",
            title: "Draft AI",
            date: new Date("2026-12-07"),
            categories: ["البرمجة", "الذكاء الصنعي"],
            draft: true,
        }),
    ];

    const related = pickRelatedPosts(current, candidates, 3);
    assert.deepEqual(related, [
        {
            title: "AI Coding",
            description: "مقال عملي حول البرمجة بمساعدة النماذج.",
            href: "/posts/articles/ai-coding/",
            guest: true,
        },
        {
            title: "WP AI Plugin",
            href: "/posts/tutorials/building-wp-plugin-for-ai-consumption/",
            guest: false,
        },
        {
            title: "Agent Harness",
            description: "بيئة تشغيل الوكيل",
            href: "/posts/glossary/what-is-an-agent-harness/",
            guest: false,
        },
    ]);
});

test("pickRelatedPosts excludes self and drafts and respects limit", () => {
    const current = makePost({
        id: "glossary/what-is-api",
        categories: ["API"],
    });
    const candidates = [
        current,
        makePost({ id: "glossary/draft-post", draft: true, categories: ["API"] }),
        makePost({ id: "glossary/what-is-jwt", title: "JWT", date: new Date("2026-08-02") }),
    ];

    assert.deepEqual(pickRelatedPosts(current, candidates, 3), [
        { title: "JWT", href: "/posts/glossary/what-is-jwt/", guest: false },
    ]);
    assert.deepEqual(pickRelatedPosts(current, candidates, 0), []);
});
