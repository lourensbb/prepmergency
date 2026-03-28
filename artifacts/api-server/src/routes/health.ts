import { Router, type IRouter, type Request, type Response } from "express";
import { HealthCheckResponse } from "@workspace/api-zod";
import { Resend } from "resend";

const router: IRouter = Router();

router.get("/healthz", (_req, res) => {
  const data = HealthCheckResponse.parse({ status: "ok" });
  res.json(data);
});

router.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

router.get("/health/email", async (req: Request, res: Response): Promise<void> => {
  const adminSecret = process.env.ADMIN_SECRET;
  if (!adminSecret || req.headers["x-admin-secret"] !== adminSecret) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  const report: Record<string, unknown> = {};

  // --- Resend ---
  const RESEND_API_KEY = process.env.RESEND_API_KEY;
  report.resend = { key: RESEND_API_KEY ? "SET" : "MISSING" };
  if (RESEND_API_KEY) {
    try {
      const domainRes = await fetch("https://api.resend.com/domains", {
        headers: { Authorization: `Bearer ${RESEND_API_KEY}` },
      });
      const domainData = (await domainRes.json()) as { data?: { name: string; status: string }[] };
      report.resend = {
        key: "SET",
        domains: domainData.data ?? [],
        domainStatus: domainRes.status,
        warning:
          !domainData.data?.length
            ? "No domains verified — emails from hello@prepmergency.com will fail. Add prepmergency.com at resend.com/domains"
            : null,
      };

      // Test send to a throwaway address
      const fromAddress = process.env.RESEND_FROM_EMAIL ?? "PrepMergency <onboarding@resend.dev>";
      const resendClient = new Resend(RESEND_API_KEY);
      const { data, error } = await resendClient.emails.send({
        from: fromAddress,
        to: "delivered@resend.dev",
        subject: "PrepMergency — Resend diagnostic",
        html: "<p>Resend is working.</p>",
      });
      (report.resend as Record<string, unknown>).testSend = error
        ? { ok: false, error: error.message }
        : { ok: true, id: data?.id };
    } catch (e: unknown) {
      (report.resend as Record<string, unknown>).error = String(e);
    }
  }

  // --- Kit.com ---
  const KIT_API_KEY = process.env.KIT_API_KEY;
  const KIT_API_SECRET = process.env.KIT_API_SECRET;
  const KIT_FORM_ID = process.env.KIT_FORM_ID;
  const KIT_FREE_TAG_ID = process.env.KIT_FREE_TAG_ID;
  const KIT_PRO_TAG_ID = process.env.KIT_PRO_TAG_ID;

  report.kit = {
    key: KIT_API_KEY ? "SET" : "MISSING",
    secret: KIT_API_SECRET ? "SET" : "MISSING",
    formId: KIT_FORM_ID ?? "MISSING",
    freeTagId: KIT_FREE_TAG_ID ?? "MISSING",
    proTagId: KIT_PRO_TAG_ID ?? "MISSING",
  };

  if (KIT_API_KEY && KIT_API_SECRET) {
    try {
      const accRes = await fetch(
        `https://api.convertkit.com/v3/account?api_secret=${KIT_API_SECRET}`
      );
      const accData = (await accRes.json()) as { name?: string; plan_type?: string };
      (report.kit as Record<string, unknown>).account = {
        name: accData.name,
        plan: accData.plan_type,
        status: accRes.status,
      };

      const tagsRes = await fetch(
        `https://api.convertkit.com/v3/tags?api_key=${KIT_API_KEY}`
      );
      const tagsData = (await tagsRes.json()) as { tags?: { id: number; name: string }[] };
      (report.kit as Record<string, unknown>).tags = tagsData.tags ?? [];

      const seqRes = await fetch(
        `https://api.convertkit.com/v3/sequences?api_secret=${KIT_API_SECRET}`
      );
      const seqData = (await seqRes.json()) as { courses?: { id: number; name: string }[] };
      (report.kit as Record<string, unknown>).sequences = seqData.courses ?? [];
    } catch (e: unknown) {
      (report.kit as Record<string, unknown>).error = String(e);
    }
  }

  res.json(report);
});

export default router;
