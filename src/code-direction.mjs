const PLAIN_TEXT_LANGS = new Set(["", "text", "txt", "plain", "plaintext"]);
const ARABIC_LETTER = /\p{Script=Arabic}/gu;
const LATIN_LETTER = /\p{Script=Latin}/gu;
const FIRST_STRONG_LETTER = /\p{Script=Arabic}|\p{Script=Latin}/u;

/**
 * Resolves explicit or inferred text direction for a fenced code block.
 * Explicit fence metadata tokens (`rtl`, `ltr`, `dir=rtl`, `dir=ltr`) take
 * precedence for any language. Plain-text blocks without an explicit token
 * switch to RTL when the first strong letter is Arabic or when Arabic letters
 * match or outnumber Latin letters.
 */
export function resolveCodeDirection({ code = "", lang = "", meta = "" } = {}) {
    if (typeof meta === "string" && meta.trim()) {
        let explicit = null;
        for (const rawToken of meta.trim().split(/\s+/)) {
            const token = rawToken.toLowerCase();
            if (
                token === "rtl" ||
                token === "dir=rtl" ||
                token === 'dir="rtl"' ||
                token === "dir='rtl'"
            ) {
                explicit = "rtl";
            } else if (
                token === "ltr" ||
                token === "dir=ltr" ||
                token === 'dir="ltr"' ||
                token === "dir='ltr'"
            ) {
                explicit = "ltr";
            }
        }
        if (explicit) return explicit;
    }

    const normalizedLang = typeof lang === "string" ? lang.trim().toLowerCase() : "";
    if (!PLAIN_TEXT_LANGS.has(normalizedLang)) return null;

    const arabicCount = code.match(ARABIC_LETTER)?.length ?? 0;
    if (arabicCount === 0) return null;

    const firstStrong = code.match(FIRST_STRONG_LETTER)?.[0] ?? "";
    if (firstStrong && /\p{Script=Arabic}/u.test(firstStrong)) return "rtl";

    const latinCount = code.match(LATIN_LETTER)?.length ?? 0;
    return arabicCount >= latinCount ? "rtl" : null;
}

export const codeBlockDirection = {
    name: "code-block-direction",
    pre(node) {
        const direction = resolveCodeDirection({
            code: this.source,
            lang: this.options.lang,
            meta: this.options.meta?.__raw,
        });
        if (direction) {
            node.properties.dir = direction;
        }
    },
};
