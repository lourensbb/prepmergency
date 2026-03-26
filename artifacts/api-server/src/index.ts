import app from "./app";
import { logger } from "./lib/logger";

const REQUIRED_SECRETS = ["DATABASE_URL", "SESSION_SECRET"] as const;
const OPTIONAL_SECRETS = ["RESEND_API_KEY", "ADMIN_SECRET", "KIT_API_KEY", "KIT_FORM_ID"] as const;

const missingRequired = REQUIRED_SECRETS.filter((key) => !process.env[key]);
if (missingRequired.length > 0) {
  logger.error({ missingRequired }, "Missing required environment secrets — refusing to start");
  process.exit(1);
}

const missingOptional = OPTIONAL_SECRETS.filter((key) => !process.env[key]);
if (missingOptional.length > 0) {
  logger.warn({ missingOptional }, "Optional secrets not set — some features will be degraded");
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
