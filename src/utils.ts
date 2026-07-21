import { arabic_terms } from "@/constants";
import type { CollectionEntry } from "astro:content";

export const readingTimeLabel = (readingTime: number) => {
    return readingTime
        ? readingTime === 1
            ? arabic_terms.one_min
            : readingTime === 2
              ? arabic_terms.two_min
              : `${readingTime} ${arabic_terms.min}`
        : null;
};

export const formattedDate = (date: number | Date | undefined) => {
    return new Intl.DateTimeFormat("ar-sy", {
        year: "numeric",
        month: "long",
        day: "numeric",
    }).format(date);
};

export const sortedPosts = (posts: CollectionEntry<"posts">[]) =>
    posts.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
