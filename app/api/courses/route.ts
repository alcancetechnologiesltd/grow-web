import { NextResponse } from "next/server";

function isIntegerStringish(n: any) {
  if (typeof n === "number") return Number.isInteger(n);
  if (typeof n !== "string") return false;
  const v = Number(n);
  return String(v) === n || Number.isInteger(v);
}

function isUuid(v: string) {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
    v
  );
}

export async function GET(req: Request) {
  const url = new URL(req.url);
  const params = url.searchParams;

  const rawSkip = params.get("skip");
  const rawTake = params.get("take");
  const rawSearch = params.get("search") ?? "";
  const rawCategoryId = params.get("categoryId");

  const errors: string[] = [];

  const skip = rawSkip === null ? 0 : Number(rawSkip);
  const take = rawTake === null ? 20 : Number(rawTake);
  const search = String(rawSearch).trim();

  if (rawSkip !== null && (!Number.isInteger(skip) || skip < 0)) {
    errors.push("skip must be an integer >= 0");
  }
  if (rawTake !== null && (!Number.isInteger(take) || take < 1)) {
    errors.push("take must be an integer >= 1");
  }
  if (search.length > 200) errors.push("search must be at most 200 characters");
  if (rawCategoryId !== null && !isUuid(rawCategoryId))
    errors.push("categoryId must be a valid UUID");

  if (errors.length) {
    return NextResponse.json(
      { message: "Validation error", errors },
      { status: 400 }
    );
  }

  // TODO: replace this with real DB/service call (CoursesService.findAll)
  // For now return an empty resultset with proper pagination meta
  const total = 0;
  const items: any[] = [];

  const pageSize = take;
  const page = Math.floor(skip / take) + 1;
  const totalPages = pageSize > 0 ? Math.ceil(total / pageSize) : 0;

  const response = {
    items,
    total,
    page,
    pageSize,
    totalPages,
  };

  return NextResponse.json(response);
}

export const dynamic = "force-dynamic";
