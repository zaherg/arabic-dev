import { defineCollection } from "astro/content/config";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

import { parseGithubHandle } from "./github-handle.ts";

const githubHandle = z
    .string()
    .transform(parseGithubHandle)
    .pipe(
        z.string({
            error: "author.github must be a GitHub username or an HTTPS GitHub profile URL",
        }),
    );

const posts = defineCollection({
    loader: glob({ pattern: "**/*.{md,mdx}", base: "./src/content/posts" }),
    schema: ({ image }) =>
        z.object({
            title: z.string(),
            date: z.coerce.date(),
            description: z.string().optional(),
            author: z.object({
                name: z.string().trim().min(1),
                github: githubHandle,
            }),
            categories: z
                .array(z.string().trim().min(1))
                .max(5, { error: "categories accepts at most 5 items" })
                .default([]),
            guest: z.boolean().default(false),
            draft: z.boolean().default(false),
            imageUrl: image().optional(),
            imageAlt: z.string().optional(),
            updated: z.coerce.date().optional(),
            faq: z.array(z.object({ question: z.string(), answer: z.string() })).optional(),
        }),
});

const pages = defineCollection({
    loader: glob({ pattern: "*.{md,mdx}", base: "./src/content/pages" }),
    schema: z.object({
        title: z.string(),
        date: z.coerce.date(),
        description: z.string().optional(),
    }),
});

export const collections = { posts, pages };
