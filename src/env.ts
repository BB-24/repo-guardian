import fs from "node:fs";
import path from "node:path";
import dotenv from "dotenv";

function maskSecret(value: string, visibleTail = 4) {
  if (!value) return "<empty>";
  if (value.length <= visibleTail) return "*".repeat(value.length);
  return `${"*".repeat(Math.max(0, value.length - visibleTail))}${value.slice(-visibleTail)}`;
}

export type EnvInfo = {
  dotenvLoaded: boolean;
  envPath?: string;
};

export function loadEnv(): EnvInfo {
  const envPath = path.resolve(process.cwd(), ".env");
  const hasEnvFile = fs.existsSync(envPath);

  if (!hasEnvFile) {
    return { dotenvLoaded: false, envPath };
  }

  const result = dotenv.config({ path: envPath });
  return { dotenvLoaded: !result.error, envPath };
}

export function validateEnvOrThrow() {
  const missing: string[] = [];

  if (!process.env.APP_ID) missing.push("APP_ID");
  if (!process.env.WEBHOOK_SECRET) missing.push("WEBHOOK_SECRET");

  const hasPrivateKey = Boolean(process.env.PRIVATE_KEY?.trim());
  const hasPrivateKeyPath = Boolean(process.env.PRIVATE_KEY_PATH?.trim());
  if (!hasPrivateKey && !hasPrivateKeyPath) missing.push("PRIVATE_KEY (or PRIVATE_KEY_PATH)");

  if (missing.length) {
    throw new Error(
      `Missing required environment variables: ${missing.join(
        ", ",
      )}. Create a .env from .env.example and set them before starting the server.`,
    );
  }

  const appId = Number(process.env.APP_ID);
  if (!Number.isFinite(appId) || appId <= 0) {
    throw new Error(`APP_ID must be a positive number, got: ${process.env.APP_ID}`);
  }
}

export function logEnvSummary(log: (msg: string) => void) {
  const webhookSecret = process.env.WEBHOOK_SECRET ?? "";
  const privateKeyPath = process.env.PRIVATE_KEY_PATH ?? "";
  const hasPrivateKeyInline = Boolean(process.env.PRIVATE_KEY?.trim());

  log(`[env] APP_ID=${process.env.APP_ID ?? "<unset>"}`);
  log(`[env] WEBHOOK_SECRET=${maskSecret(webhookSecret)}`);
  log(
    `[env] PRIVATE_KEY=${hasPrivateKeyInline ? "<inline pem>" : "<unset>"}; PRIVATE_KEY_PATH=${
      privateKeyPath || "<unset>"
    }`,
  );
}

