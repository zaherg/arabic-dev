import { defineCollection } from "astro/content/config";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

const posts = defineCollection({
    loader: glob({ pattern: "*.{md,mdx}", base: "./src/content/posts" }),
    schema: z.object({
        title: z.string(),
        date: z.coerce.date(),
        description: z.string().optional(),
        categories: z.array(z.string()).default([]),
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
