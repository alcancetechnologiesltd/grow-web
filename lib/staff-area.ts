"use client";

import { usePathname } from "next/navigation";

/** "/su-area" or "/admin-area": where the course editor is mounted. */
export function useCourseEditorBase(): string {
  const pathname = usePathname() ?? "";
  return pathname.startsWith("/su-area") ? "/su-area/courses" : "/admin-area/courses";
}
