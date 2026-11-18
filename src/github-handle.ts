// Keep one validated login for both GitHub mentions and profile URLs.
const login = /^[a-z0-9](?:[a-z0-9]|-(?=[a-z0-9])){0,38}$/i;

export function parseGithubHandle(value: string): string | null {
    const handle = value.replace(/^https:\/\/github\.com\/([^/]+)\/?$/i, "$1");
    return login.test(handle) ? handle : null;
}
