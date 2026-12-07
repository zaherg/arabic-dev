import assert from "node:assert/strict";
import test from "node:test";

import { codeBlockDirection, resolveCodeDirection } from "../src/code-direction.mjs";

test("auto-detects rtl for Arabic plain text blocks including mixed identifiers", () => {
    assert.equal(
        resolveCodeDirection({
            lang: "text",
            code: "اقرأ app.json وREADME.md",
        }),
        "rtl",
    );
    assert.equal(
        resolveCodeDirection({
            lang: "text",
            code: "[ops-1] يشغل كوبرنيتس الحاويات على عدة مخدمات.",
        }),
        "rtl",
    );
    assert.equal(
        resolveCodeDirection({
            lang: "plaintext",
            code: "مرحبا من داخل Docker",
        }),
        "rtl",
    );
});

test("keeps English plain text and non-text code blocks ltr by default", () => {
    assert.equal(
        resolveCodeDirection({
            lang: "text",
            code: "node_modules\n.git\n.env",
        }),
        null,
    );
    assert.equal(
        resolveCodeDirection({
            lang: "text",
            code: "Reading report تقرير.pdf from disk",
        }),
        null,
    );
    assert.equal(
        resolveCodeDirection({
            lang: "bash",
            code: "prompt='اقرأ الملفات وصحح المنفذ'",
        }),
        null,
    );
});

test("honors explicit rtl and ltr fence metadata for any language", () => {
    assert.equal(
        resolveCodeDirection({
            lang: "text",
            meta: "ltr",
            code: "مرحبا من داخل Docker",
        }),
        "ltr",
    );
    assert.equal(
        resolveCodeDirection({
            lang: "markdown",
            meta: "dir=rtl",
            code: "# Title",
        }),
        "rtl",
    );
    assert.equal(
        resolveCodeDirection({
            lang: "text",
            meta: "rtl ltr",
            code: "نص عربي",
        }),
        "ltr",
    );
});

test("shiki transformer sets dir attribute on pre node", () => {
    const node = { properties: {} };
    codeBlockDirection.pre.call(
        {
            source: "اقرأ الملف",
            options: { lang: "text", meta: undefined },
        },
        node,
    );
    assert.equal(node.properties.dir, "rtl");

    const overridden = { properties: {} };
    codeBlockDirection.pre.call(
        {
            source: "اقرأ الملف",
            options: { lang: "text", meta: { __raw: "ltr" } },
        },
        overridden,
    );
    assert.equal(overridden.properties.dir, "ltr");
});
