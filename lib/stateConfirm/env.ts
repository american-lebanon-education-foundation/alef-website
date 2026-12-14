// Read at request time. A direct process.env.NAME lookup can be frozen at build time.

export type EnvSource = Record<string, string | undefined>;

export function readEnv(env: EnvSource, name: string): string | undefined {
  const value = env[name];
  if (typeof value !== "string") return undefined;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}
