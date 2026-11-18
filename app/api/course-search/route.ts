import { NextResponse } from "next/server";
import { apiKeyHeaders } from "@/lib/backend";

/**
 * Everything the header search needs to suggest courses as visitors type:
 * the published courses (card fields only) with their category and outline
 * titles. Public and the same for everyone, so cached for five minutes.
 */
const API_BASE = (
  process.env.API_BASE_URL ||
  process.env.NEXT_PUBLIC_API_BASE_URL ||
  "https://grow-api.alcance.ng"
).replace(/\/$/, "");

export const revalidate = 300;

async function get(path: string) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: apiKeyHeaders(),
    next: { revalidate: 300 },
  });
  if (!res.ok) throw new Error(`${path}: ${res.status}`);
  return res.json();
}

export async function GET() {
  try {
    const [courses, categories, index] = await Promise.all([
      get("/api/v1/courses?skip=0&take=100"),
      get("/api/v1/categories?skip=0&take=50").catch(() => ({ items: [] })),
      get("/api/v1/courses/search-index").catch(() => ({ items: [] })),
    ]);
    const categoryName = new Map<string, string>(
      (categories.items ?? []).map((c: any) => [c.id, c.name]),
    );
    const outline = new Map<string, any>(
      (index.items ?? []).map((i: any) => [i.id, i]),
    );
    const items = (courses.items ?? [])
      .filter((c: any) => c.published !== false)
      .map((c: any) => ({
        id: c.id,
        slug: c.slug,
        title: c.title,
        description: c.description,
        tutorName: c.tutorName ?? null,
        thumbnailUrl: c.thumbnailUrl ?? null,
        priceUsd: c.priceUsd ?? null,
        discountedPriceUsd: c.discountedPriceUsd ?? null,
        isDiscountActive: !!c.isDiscountActive,
        category: {
          name: outline.get(c.id)?.category ?? categoryName.get(c.categoryId) ?? null,
        },
        modules: outline.get(c.id)?.modules ?? [],
      }));
    return NextResponse.json(
      { items },
      { headers: { "Cache-Control": "public, max-age=60, s-maxage=300" } },
    );
  } catch (err) {
    console.error("course-search", err);
    return NextResponse.json({ items: [] }, { status: 502 });
  }
}
