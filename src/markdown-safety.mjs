// Articles arrive from outside contributors through pull requests, so the
// Markdown pipeline drops every construct that can run script in a reader's
// browser. scripts/validate-content.mjs rejects the same constructs in CI, so
// contributors get an error message instead of silently missing content; this
// plugin is the boundary that holds even if a pull request slips through.

const UNSAFE_SCHEME = /^(?:javascript|vbscript|data):/i;

// Browsers ignore control characters and whitespace inside a URL scheme, so
// "java\tscript:" still runs. Drop them (code points up to U+0020 and
// U+007F-U+009F) before checking the scheme.
function withoutIgnoredUrlChars(url) {
    return [...url]
        .filter((char) => {
            const code = char.codePointAt(0) ?? 0;
            return code > 0x20 && (code < 0x7f || code > 0x9f);
        })
        .join("");
}

export function isUnsafeUrl(url) {
    return typeof url === "string" && UNSAFE_SCHEME.test(withoutIgnoredUrlChars(url));
}

function isUnsafeJsxElement(node) {
    // Lowercase JSX names are plain HTML elements; only imported components are allowed.
    if (node.name && /^[a-z]/.test(node.name)) return true;
    return (node.attributes ?? []).some((attribute) => {
        // Spread attributes can inject anything, including event handlers.
        if (attribute.type !== "mdxJsxAttribute") return true;
        if (/^on/i.test(attribute.name)) return true;
        return typeof attribute.value === "string" && isUnsafeUrl(attribute.value);
    });
}

function dropUnsafeJsx(node, ctx) {
    if (isUnsafeJsxElement(node)) ctx.removeNode(node);
}

export const untrustedMarkdown = {
    name: "untrusted-markdown",
    // Raw HTML is never needed in an article: Markdown syntax and the allowed
    // MDX components cover every supported construct.
    html(node, ctx) {
        ctx.removeNode(node);
    },
    link(node, ctx) {
        if (isUnsafeUrl(node.url)) ctx.setField(node, "url", "#");
    },
    definition(node, ctx) {
        if (isUnsafeUrl(node.url)) ctx.setField(node, "url", "#");
    },
    image(node, ctx) {
        if (isUnsafeUrl(node.url)) ctx.removeNode(node);
    },
    mdxJsxFlowElement: dropUnsafeJsx,
    mdxJsxTextElement: dropUnsafeJsx,
};

const POSTS_PATH = "/src/content/posts/";

// Applies to articles only; site pages are written by the maintainer. When the
// compiler gives no file URL the plugin still applies, so the check fails closed.
export function untrustedMarkdownForPosts(ctx) {
    if (ctx.fileURL && !ctx.fileURL.pathname.includes(POSTS_PATH)) return null;
    return untrustedMarkdown;
}
