import { arabic_terms } from "@/constants";
import type { CollectionEntry } from "astro:content";

export const readingTime = (body?: string) => {
    const words = body?.split(/\s+/).filter(Boolean).length ?? 0;
    return Math.max(1, Math.round(words / 150));
};

export const readingTimeLabel = (mins: number) => {
    if (!mins) return null;
    if (mins === 1) return arabic_terms.one_min;
    if (mins === 2) return arabic_terms.two_min;
    return `${mins} ${arabic_terms.min}`;
};

export const formattedDate = (date: number | Date | undefined) =>
    new Intl.DateTimeFormat("ar-sy", {
        year: "numeric",
        month: "long",
        day: "numeric",
    }).format(date);

export const sortedPosts = (posts: CollectionEntry<"posts">[]) =>
    posts.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
