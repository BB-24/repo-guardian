import http from "node:http";
import { createNodeMiddleware, createProbot } from "probot";
import appFn from "./index.js";
import { loadEnv, logEnvSummary, validateEnvOrThrow } from "./env.js";

async function main() {
  const { dotenvLoaded, envPath } = loadEnv();
  console.log(`[startup] dotenv ${dotenvLoaded ? "loaded" : "not loaded"} (${envPath})`);

  logEnvSummary(console.log);
  validateEnvOrThrow();

  const configuredLogLevel = (process.env.LOG_LEVEL ?? "info").toLowerCase();
  const logLevel = (["fatal", "error", "warn", "info", "debug", "trace"] as const).includes(
    configuredLogLevel as any,
  )
    ? (configuredLogLevel as "fatal" | "error" | "warn" | "info" | "debug" | "trace")
    : "info";

  const probot = createProbot({
    overrides: {
      logLevel,
    },
  });

  // Useful for confirming we are actually receiving and parsing events.
  probot.onAny(async (context) => {
    probot.log.info(
      { name: context.name, action: (context.payload as any)?.action },
      "Webhook received",
    );
  });

  // Useful when signature verification fails (most common cause of HTTP 400).
  probot.onError((error) => {
    probot.log.error(error, "Webhook error");
  });

  const middleware = await createNodeMiddleware(appFn, {
    probot,
    webhooksPath: "/api/github/webhooks",
  });

  const server = http.createServer(async (req, res) => {
    // Minimal request debug before Probot touches it
    const event = req.headers["x-github-event"];
    const delivery = req.headers["x-github-delivery"];
    const sig256 = req.headers["x-hub-signature-256"];
    probot.log.debug(
      {
        method: req.method,
        url: req.url,
        event,
        delivery,
        hasSignature256: Boolean(sig256),
      },
      "Incoming request",
    );

    try {
      const handled = await middleware(req, res);
      if (handled === false) {
        res.statusCode = 404;
        res.end("Not Found");
      }
    } catch (err) {
      probot.log.error(err, "Unhandled server error");
      res.statusCode = 500;
      res.end("Internal Server Error");
    }
  });

  const port = Number(process.env.PORT ?? "3000");
  server.listen(port, () => {
    console.log(`[startup] listening on http://localhost:${port}/api/github/webhooks`);
  });
}

main().catch((err) => {
  console.error("[startup] failed to start", err);
  process.exitCode = 1;
});

