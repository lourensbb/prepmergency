import type { LessonPlan } from "@workspace/api-client-react";

export function lessonSlug(lesson: LessonPlan): string {
  return lesson.title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}
