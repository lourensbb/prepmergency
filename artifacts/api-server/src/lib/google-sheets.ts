import { google } from "googleapis";

interface ConnectionSettings {
  settings: {
    access_token?: string;
    oauth?: {
      credentials?: {
        access_token?: string;
      };
    };
    expires_at?: string;
  };
}

async function fetchConnectionSettings(): Promise<ConnectionSettings> {
  const hostname = process.env.REPLIT_CONNECTORS_HOSTNAME;
  const xReplitToken = process.env.REPL_IDENTITY
    ? "repl " + process.env.REPL_IDENTITY
    : process.env.WEB_REPL_RENEWAL
    ? "depl " + process.env.WEB_REPL_RENEWAL
    : null;

  if (!hostname || !xReplitToken) {
    throw new Error("Google Sheet not connected");
  }

  const res = await fetch(
    "https://" + hostname + "/api/v2/connection?include_secrets=true&connector_names=google-sheet",
    {
      headers: {
        Accept: "application/json",
        "X-Replit-Token": xReplitToken,
      },
    }
  );

  const data = await res.json();
  const item = data.items?.[0] as ConnectionSettings | undefined;
  if (!item) {
    throw new Error("Google Sheet not connected");
  }
  return item;
}

async function getAccessToken(): Promise<string> {
  const conn = await fetchConnectionSettings();
  const token =
    conn.settings?.access_token ||
    conn.settings?.oauth?.credentials?.access_token;
  if (!token) {
    throw new Error("Google Sheet not connected");
  }
  return token;
}

export async function getGoogleClients() {
  const accessToken = await getAccessToken();
  const oauth2Client = new google.auth.OAuth2();
  oauth2Client.setCredentials({ access_token: accessToken });
  const sheets = google.sheets({ version: "v4", auth: oauth2Client });
  const drive = google.drive({ version: "v3", auth: oauth2Client });
  return { sheets, drive };
}
