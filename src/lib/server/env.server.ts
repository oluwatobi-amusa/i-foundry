import { readFileSync } from "node:fs";
import { join } from "node:path";

let fileEnv: Record<string, string> | null = null;

function readEnvFile(): Record<string, string> {
  const values: Record<string, string> = {};
  try {
    const raw = readFileSync(join(process.cwd(), ".env"), "utf8");
    for (const line of raw.split(/\r?\n/)) {
      const match = /^\s*([A-Za-z0-9_]+)\s*=\s*(.*)\s*$/.exec(line);
      if (!match) continue;
      const [, key, value = ""] = match;
      if (!key) continue;
      values[key] = value.replace(/^["']|["']$/g, "");
    }
  } catch {
    // No .env file (for example on a deployed host). process.env is used instead.
  }
  return values;
}

/** Read a server-only environment variable. Falls back to the local .env file. */
export function serverEnv(name: string): string | undefined {
  const fromProcess = process.env[name];
  if (fromProcess) return fromProcess;
  fileEnv ??= readEnvFile();
  return fileEnv[name];
}

export function requireServerEnv(name: string): string {
  const value = serverEnv(name);
  if (!value) {
    throw new Error(`Missing server environment variable: ${name}`);
  }
  return value;
}

export function appUrl(): string {
  return (serverEnv("APP_URL") ?? "http://localhost:8080").replace(/\/$/, "");
}

export function registrationFeeNgn(): number {
  const fee = Number(serverEnv("REGISTRATION_FEE_NGN") ?? "15000");
  return Number.isFinite(fee) && fee > 0 ? Math.round(fee) : 15000;
}

export function formatNaira(amount: number): string {
  return `₦${amount.toLocaleString("en-NG")}`;
}
