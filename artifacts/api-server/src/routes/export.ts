import { Router, type IRouter, type Request, type Response } from "express";
import { db, lessons } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import { getGoogleClients } from "../lib/google-sheets";
import { authMiddleware } from "../middleware/auth";

const router: IRouter = Router();

const SHEET_TITLE = "My PrepMergency Lessons";
const HEADERS = ["Date", "Title", "Category", "Time Available", "Learning Outcome", "Lesson Steps", "Rating"];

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

    const existing = await drive.files.list({
      q: `name='${SHEET_TITLE}' and mimeType='application/vnd.google-apps.spreadsheet' and trashed=false`,
      fields: "files(id,webViewLink)",
      spaces: "drive",
    });

    let spreadsheetId: string;
    let spreadsheetUrl: string;

    if (existing.data.files && existing.data.files.length > 0) {
      const file = existing.data.files[0];
      spreadsheetId = file.id!;
      spreadsheetUrl = file.webViewLink!;

      await sheets.spreadsheets.values.clear({
        spreadsheetId,
        range: "Sheet1!A:G",
      });
    } else {
      const created = await sheets.spreadsheets.create({
        requestBody: {
          properties: { title: SHEET_TITLE },
        },
      });
      spreadsheetId = created.data.spreadsheetId!;
      spreadsheetUrl = created.data.spreadsheetUrl!;
    }

    const rows: string[][] = [HEADERS];

    for (const lesson of userLessons) {
      const plan = lesson.fullLessonJson as Record<string, any>;
      const steps = Array.isArray(plan.teacherInstructions)
        ? (plan.teacherInstructions as string[]).join(" | ")
        : "";
      rows.push([
        lesson.generatedAt ? new Date(lesson.generatedAt).toLocaleDateString("en-ZA") : "",
        lesson.title ?? "",
        lesson.category ?? "",
        lesson.timeAvailable ?? "",
        plan.learningOutcome ?? "",
        steps,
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
  } catch (err: any) {
    console.error("Google Sheets export error:", err?.message ?? err);
    if (err?.message?.includes("not connected")) {
      res.status(503).json({ error: "Google Sheets not connected. Please reconnect in Replit settings." });
    } else {
      res.status(500).json({ error: "Export failed. Please try again." });
    }
  }
});

export default router;
