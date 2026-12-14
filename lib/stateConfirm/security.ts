export function isSecureRequest(input: { proto: string | null; host: string | null }): boolean {
  const proto = input.proto?.split(",")[0]?.trim().toLowerCase() ?? "";
  if (proto === "https") return true;
  const host = input.host?.split(",")[0]?.trim().toLowerCase() ?? "";
  const hostname = host.replace(/:\d+$/, "");
  return hostname === "localhost" || hostname === "127.0.0.1" || hostname === "[::1]" || hostname === "::1";
}

// The address is used only as a rate limit key. Callers must not write it anywhere.
export function normalizeIp(value: string | null | undefined): string | null {
  if (!value) return null;
  const ip = value.trim();
  if (ip.length === 0 || ip.length > 64) return null;
  if (!/^[A-Za-z0-9.:]+$/.test(ip)) return null;
  return ip;
}
