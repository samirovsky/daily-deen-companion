import { describe, expect, it } from "vitest";
import { sanitize } from "@/lib/reporting";

// Crash snapshots leave the device, so redaction is a privacy guarantee and
// is tested as one.
describe("sanitize", () => {
  it("redacts email addresses wherever they appear", () => {
    const out = sanitize("failed for user samir.tbib+test@example.co.uk while syncing")!;
    expect(out).not.toContain("@example.co.uk");
    expect(out).toContain("[email]");
  });

  it("redacts JWTs", () => {
    const jwt = "eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIxMjMifQ.abc-def_123";
    expect(sanitize(`Authorization failed: ${jwt}`)).not.toContain(jwt);
  });

  it("redacts bearer tokens and api keys in query strings or headers", () => {
    const out = sanitize('POST /rest/v1/x apikey: sb_publishable_abc123 bearer=xyz789')!;
    expect(out).not.toContain("sb_publishable_abc123");
    expect(out).not.toContain("xyz789");
  });

  it("keeps ordinary error text readable", () => {
    expect(sanitize("Cannot read properties of undefined (reading 'prayers')")).toBe(
      "Cannot read properties of undefined (reading 'prayers')",
    );
  });

  it("truncates to the given limit", () => {
    expect(sanitize("x".repeat(5000), 100)).toHaveLength(100);
  });

  it("passes undefined through", () => {
    expect(sanitize(undefined)).toBeUndefined();
  });
});
