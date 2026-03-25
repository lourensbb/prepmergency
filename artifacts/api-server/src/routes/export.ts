import { Router, type IRouter, type Request, type Response } from "express";
import { db, lessons } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import { getGoogleClients } from "../lib/google-sheets";
import { authMiddleware } from "../middleware/auth";

const router: IRouter = Router();

const HEADERS = ["Date", "Subject", "Grade", "Duration", "Objective", "Lesson Plan", "Rating"];

function sheetTitleForUser(userId: string): string {
  const shortId = userId.replace(/[^a-zA-Z0-9]/g, "").slice(0, 8);
  return `PrepMergency Lessons (${shortId})`;
}

router.post("/export/google-sheets", authMiddleware, async (req: Request, res: Response): Promise<void> => {
  const userId = req.user?.sub;
  if (!userId) {
    res.status(401).json({ error: "Authentication required" });
    return;
  }

  try {
    const userLessons = await db
      .select()
      .from(lessons)
      .where(eq(lessons.authorUserId, userId))
      .orderBy(desc(lessons.generatedAt))
      .limit(500);

    const { sheets, drive } = await getGoogleClients();

    const sheetTitle = sheetTitleForUser(userId);

    const existing = await drive.files.list({
      q: `name='${sheetTitle}' and mimeType='application/vnd.google-apps.spreadsheet' and trashed=false`,
      fields: "files(id,webViewLink)",
      spaces: "drive",
    });

    let spreadsheetId: string;
    let spreadsheetUrl: string;

    if (existing.data.files && existing.data.files.length > 0) {
      const file = existing.data.files[0];
      spreadsheetId = file.id as string;
      spreadsheetUrl = file.webViewLink as string;

      await sheets.spreadsheets.values.clear({
        spreadsheetId,
        range: "Sheet1!A:G",
      });
    } else {
      const created = await sheets.spreadsheets.create({
        requestBody: {
          properties: { title: sheetTitle },
        },
      });
      spreadsheetId = created.data.spreadsheetId as string;
      spreadsheetUrl = created.data.spreadsheetUrl as string;
    }

    const rows: string[][] = [HEADERS];

    for (const lesson of userLessons) {
      const plan = lesson.fullLessonJson as {
        teacherInstructions?: string[];
        learningOutcome?: string;
      };
      const lessonPlan = Array.isArray(plan?.teacherInstructions)
        ? plan.teacherInstructions.join(" | ")
        : "";
      rows.push([
        lesson.generatedAt ? new Date(lesson.generatedAt).toLocaleDateString("en-ZA") : "",
        lesson.category ?? "",
        "N/A",
        lesson.timeAvailable ?? "",
        (plan?.learningOutcome as string | undefined) ?? "",
        lessonPlan,
        "",
      ]);
    }

    await sheets.spreadsheets.values.update({
      spreadsheetId,
      range: "Sheet1!A1",
      valueInputOption: "RAW",
      requestBody: { values: rows },
    });

    await sheets.spreadsheets.batchUpdate({
      spreadsheetId,
      requestBody: {
        requests: [
          {
            repeatCell: {
              range: { sheetId: 0, startRowIndex: 0, endRowIndex: 1 },
              cell: {
                userEnteredFormat: {
                  textFormat: { bold: true, foregroundColor: { red: 1, green: 1, blue: 1 } },
                  backgroundColor: { red: 1, green: 0.42, blue: 0.21 },
                },
              },
              fields: "userEnteredFormat(textFormat,backgroundColor)",
            },
          },
        ],
      },
    });

    res.json({ success: true, url: spreadsheetUrl, rowCount: userLessons.length });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    console.error("Google Sheets export error:", message);
    if (message.includes("not connected")) {
      res.status(503).json({ error: "Google Sheets not connected. Please reconnect in Replit settings." });
    } else {
      res.status(500).json({ error: "Export failed. Please try again." });
    }
  }
});

export default router;
