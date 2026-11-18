import assert from "node:assert/strict";
import test from "node:test";

import { parseAuthorHandle } from "../scripts/notify-article-authors.mjs";
import { parseGithubHandle } from "../src/github-handle.ts";

test("handles and HTTPS profile URLs resolve to the same GitHub login", () => {
    for (const value of ["Ab-12", "https://github.com/Ab-12", "https://github.com/Ab-12/"]) {
        assert.equal(parseGithubHandle(value), "Ab-12");
        assert.equal(parseAuthorHandle(`---\nauthor:\n  github: '${value}'\n---`), "Ab-12");
    }
    assert.equal(parseGithubHandle("a".repeat(39)), "a".repeat(39));
});

test("only valid logins on GitHub are accepted", () => {
    for (const value of [
        "",
        "-abc",
        "a--b",
        "a".repeat(40),
        "abc/",
        "https://example.com/abc",
        "https://github.com/abc/repo",
    ]) {
        assert.equal(parseGithubHandle(value), null, value);
    }
});
