import { describe, expect, it } from "vitest";
import { rateLimit } from "./ratelimit";

describe("rateLimit", () => {
  it("allows up to the limit, then blocks with a retry time, then recovers", () => {
    const t = 1_000_000;
    for (let i = 0; i < 3; i++) expect(rateLimit("ip-a", 3, 60_000, t + i).ok).toBe(true);
    const blocked = rateLimit("ip-a", 3, 60_000, t + 10_000);
    expect(blocked.ok).toBe(false);
    expect(blocked.retryAfter).toBe(50);
    expect(rateLimit("ip-b", 3, 60_000, t).ok).toBe(true); // other callers are unaffected
    expect(rateLimit("ip-a", 3, 60_000, t + 61_000).ok).toBe(true);
  });
});
