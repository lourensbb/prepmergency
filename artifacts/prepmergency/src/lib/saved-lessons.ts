import type { LessonPlan } from "@workspace/api-client-react";

const STORAGE_KEY = "prepmergency_saved_lessons";

function lessonId(lesson: LessonPlan): string {
  return lesson.title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export function getSavedLessons(): LessonPlan[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as LessonPlan[];
  } catch {
    return [];
  }
}

export function saveLesson(lesson: LessonPlan): void {
  const existing = getSavedLessons();
  const id = lessonId(lesson);
  const alreadySaved = existing.some((l) => lessonId(l) === id);
  if (alreadySaved) return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify([lesson, ...existing]));
}

export function removeSavedLesson(lesson: LessonPlan): void {
  const existing = getSavedLessons();
  const id = lessonId(lesson);
  const filtered = existing.filter((l) => lessonId(l) !== id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
}

export function isSavedLesson(lesson: LessonPlan): boolean {
  return getSavedLessons().some((l) => lessonId(l) === lessonId(lesson));
}

export function clearSavedLessons(): void {
  localStorage.removeItem(STORAGE_KEY);
}
