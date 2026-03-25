import { getSession } from "./auth";

export interface LessonLogEntry {
  id: string;
  userId: string;
  lessonId: string;
  lessonTitle: string;
  usedAt: string;
  starRating: number;
  reviewText: string | null;
  recommended: boolean;
}

function getApiBase(): string {
  return import.meta.env.BASE_URL.replace(/\/$/, "");
}

export async function fetchMyLogs(): Promise<LessonLogEntry[]> {
  const session = getSession();
  if (!session) return [];

  const res = await fetch(`${getApiBase()}/api/lesson-logs/my`, {
    headers: { Authorization: `Bearer ${session.token}` },
  });

  if (!res.ok) throw new Error("Failed to fetch lesson history");
  return res.json();
}

export const STAR_LABELS: Record<number, string> = {
  1: "Waste of time",
  2: "Not completely useless",
  3: "This one worked",
  4: "Surprisingly successful",
  5: "Secret Weapon",
};
