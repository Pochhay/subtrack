import { describe, expect, it } from "vitest";
import { getSafeRedirectPath } from "../url";

describe("getSafeRedirectPath", () => {
  it("allows valid relative app paths", () => {
    expect(getSafeRedirectPath("/dashboard")).toBe("/dashboard");
    expect(getSafeRedirectPath("/subscriptions?new=1")).toBe("/subscriptions?new=1");
    expect(getSafeRedirectPath("/reset-password")).toBe("/reset-password");
  });

  it("blocks open redirects and falls back safely", () => {
    expect(getSafeRedirectPath("//evil.com")).toBe("/dashboard");
    expect(getSafeRedirectPath("/\\evil.com")).toBe("/dashboard");
    expect(getSafeRedirectPath("https://evil.com")).toBe("/dashboard");
    expect(getSafeRedirectPath("/ok\r\nSet-Cookie: bad=1")).toBe("/dashboard");
    expect(getSafeRedirectPath(null)).toBe("/dashboard");
    expect(getSafeRedirectPath(undefined, "/settings")).toBe("/settings");
  });
});
