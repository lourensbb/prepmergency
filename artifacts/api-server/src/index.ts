import app from "./app";
import { logger } from "./lib/logger";

const ALWAYS_REQUIRED = ["DATABASE_URL", "SESSION_SECRET"] as const;
const REQUIRED_IN_PROD = ["RESEND_API_KEY", "ADMIN_SECRET"] as const;
const OPTIONAL = ["KIT_API_KEY", "KIT_FORM_ID"] as const;

const isProduction = process.env.NODE_ENV === "production";

const missingAlwaysRequired = ALWAYS_REQUIRED.filter((key) => !process.env[key]);
if (missingAlwaysRequired.length > 0) {
  logger.error({ missing: missingAlwaysRequired }, "Missing critical secrets — refusing to start");
  process.exit(1);
}

const missingProdSecrets = REQUIRED_IN_PROD.filter((key) => !process.env[key]);
if (missingProdSecrets.length > 0) {
  if (isProduction) {
    logger.error({ missing: missingProdSecrets }, "Missing required production secrets — refusing to start");
    process.exit(1);
  } else {
    logger.warn({ missing: missingProdSecrets }, "Missing secrets — some features will be degraded in dev");
  }
}

const missingOptional = OPTIONAL.filter((key) => !process.env[key]);
if (missingOptional.length > 0) {
  logger.warn({ missing: missingOptional }, "Optional secrets not set — some integrations disabled");
}

const rawPort = process.env["PORT"];

if (!rawPort) {
  throw new Error(
    "PORT environment variable is required but was not provided.",
  );
}

const port = Number(rawPort);

if (Number.isNaN(port) || port <= 0) {
  throw new Error(`Invalid PORT value: "${rawPort}"`);
}

app.listen(port, (err) => {
  if (err) {
    logger.error({ err }, "Error listening on port");
    process.exit(1);
  }

  logger.info({ port }, "Server listening");
});
