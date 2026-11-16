import { defineCollection } from "astro/content/config";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

// GitHub login rules: letters, digits, and single hyphens; no leading or
// trailing hyphen; at most 39 characters.
const githubHandle = z
    .string()
    .regex(
        /^[A-Za-z0-9](?:[A-Za-z0-9]|-(?=[A-Za-z0-9])){0,38}$/,
        "author.github must be a GitHub username, without @ or a URL",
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
            categories: z.array(z.string()).default([]),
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
