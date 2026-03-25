import type { LessonPlan } from "./generated/api.schemas";
import { customFetch } from "./custom-fetch";

export interface SearchResponse {
  results: LessonPlan[];
  total: number;
}

export interface SearchParams {
  q: string;
  category?: string;
  time?: string;
}

export const getSearchLessonsUrl = (params: SearchParams): string => {
  const qs = new URLSearchParams({ q: params.q });
  if (params.category) qs.set("category", params.category);
  if (params.time) qs.set("time", params.time);
  return `/api/lessons/search?${qs.toString()}`;
};

export const searchLessons = async (
  params: SearchParams,
  options?: RequestInit,
): Promise<SearchResponse> => {
  return customFetch<SearchResponse>(getSearchLessonsUrl(params), {
    ...options,
    method: "GET",
  });
};
