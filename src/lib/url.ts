/**
 * Return a safe relative redirect path to prevent open-redirect vulnerabilities.
 * Rejects protocol-relative URLs (`//evil.com`), backslashes, and control chars.
 */
export function getSafeRedirectPath(
  raw: string | null | undefined,
  fallback = "/dashboard",
): string {
  if (!raw) return fallback;
  if (
    !raw.startsWith("/") ||
    raw.startsWith("//") ||
    raw.startsWith("/\\") ||
    /[\r\n]/.test(raw)
  ) {
    return fallback;
  }
  return raw;
}
