import app from "./app";
import { logger } from "./lib/logger";

const REQUIRED_SECRETS = [
  "DATABASE_URL",
  "SESSION_SECRET",
  "RESEND_API_KEY",
  "ADMIN_SECRET",
] as const;

const OPTIONAL_SECRETS = ["KIT_API_KEY", "KIT_FORM_ID"] as const;

const missingRequired = REQUIRED_SECRETS.filter((key) => !process.env[key]);
if (missingRequired.length > 0) {
  logger.error({ missing: missingRequired }, "Missing required secrets — server will not start");
  process.exit(1);
}

const missingOptional = OPTIONAL_SECRETS.filter((key) => !process.env[key]);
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
