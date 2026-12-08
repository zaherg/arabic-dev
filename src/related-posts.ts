export interface RelatedCandidate {
    id: string;
    title: string;
    description?: string;
    date: Date;
    categories: string[];
    draft?: boolean;
    guest?: boolean;
}

export interface RelatedPostLink {
    title: string;
    description?: string;
    href: string;
    guest: boolean;
}

const KNOWN_SECTIONS = new Set(["glossary", "tutorials", "articles", "tools"] as const);
export type KnownSection = "glossary" | "tutorials" | "articles" | "tools";

export function postSectionOf(id: string): KnownSection | undefined {
    const first = id.split("/")[0];
    return KNOWN_SECTIONS.has(first as KnownSection) ? (first as KnownSection) : undefined;
}

function normalizeCategories(categories: string[]): Set<string> {
    return new Set(
        categories
            .map((category) => category.trim().toLowerCase())
            .filter((category) => category.length > 0),
    );
}

export function pickRelatedPosts(
    current: RelatedCandidate,
    candidates: RelatedCandidate[],
    limit = 3,
): RelatedPostLink[] {
    if (limit <= 0) return [];

    const currentSection = postSectionOf(current.id);
    const currentCategories = normalizeCategories(current.categories);

    return candidates
        .filter((post) => post.id !== current.id && !post.draft)
        .map((post) => {
            const postCategories = normalizeCategories(post.categories);
            let sharedCategories = 0;
            for (const category of postCategories) {
                if (currentCategories.has(category)) sharedCategories += 1;
            }
            const sameSection =
                currentSection !== undefined && postSectionOf(post.id) === currentSection ? 1 : 0;
            return { post, sharedCategories, sameSection };
        })
        .sort(
            (a, b) =>
                b.sharedCategories - a.sharedCategories ||
                b.sameSection - a.sameSection ||
                b.post.date.valueOf() - a.post.date.valueOf() ||
                a.post.id.localeCompare(b.post.id),
        )
        .slice(0, limit)
        .map(({ post }) => {
            const description = post.description?.trim();
            return {
                title: post.title,
                ...(description ? { description } : {}),
                href: `/posts/${post.id}/`,
                guest: Boolean(post.guest),
            };
        });
}
