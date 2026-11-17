/**
 * Courses API utilities for fetching course data from the backend
 */

// Use internal API routes (server-side proxies) so the frontend talks to our
// serverless endpoints instead of directly calling the external API.
const PROXY_BASE = ""; // relative calls to `/api/...`

export type ListCoursesParams = {
  skip?: number;
  take?: number;
  search?: string;
  categoryId?: string;
};

export type CourseContent = {
  id: string;
  title: string;
  type?: string;
  duration?: number;
  order?: number;
};

export type Course = {
  id: string;
  title: string;
  slug: string;
  description: string;
  price: number | string;
  published: boolean;
  tutorId?: string;
  tutorName?: string;
  discountedPrice?: number | string;
  isDiscountActive?: boolean;
  /** One-time price in USD; 0 = free, null = not on sale yet. */
  priceUsd?: number | null;
  /** USD price while isDiscountActive is on. */
  discountedPriceUsd?: number | null;
  categoryId?: string;
  thumbnailUrl?: string | null;
  category?: {
    id: string;
    name: string;
    slug?: string;
  };
  contents?: CourseContent[];
  moduleCount?: number;
  lessonCount?: number;
  createdAt?: string;
  updatedAt?: string;
  // Indicates whether the current authenticated user is enrolled
  isEnrolled?: boolean;
};

export type ListCoursesResponse = {
  items: Course[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
};

/**
 * Fetch courses from the backend API
 * @param params - Query parameters for filtering and pagination
 * @param token - Optional authentication token
 * @returns Promise with the courses response
 */
export async function fetchCourses(
  params: ListCoursesParams = {},
  token?: string
): Promise<ListCoursesResponse> {
  const queryParams = new URLSearchParams();

  if (params.skip !== undefined) queryParams.set("skip", String(params.skip));
  if (params.take !== undefined) queryParams.set("take", String(params.take));
  if (params.search) queryParams.set("search", params.search);
  if (params.categoryId) queryParams.set("categoryId", params.categoryId);

  const url = `${PROXY_BASE}/api/courses${
    queryParams.toString() ? `?${queryParams.toString()}` : ""
  }`;

  const headers: HeadersInit = {
    "Content-Type": "application/json",
  };

  // If token is provided (client-side), forward it via Authorization header
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(url, {
    method: "GET",
    headers,
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch courses: ${response.statusText}`);
  }

  return response.json();
}

/**
 * Fetch a single course by slug
 * @param slug - The course slug
 * @param token - Optional authentication token
 * @returns Promise with the course data
 */
export async function fetchCourseBySlug(
  slug: string,
  token?: string
): Promise<Course> {
  const url = `${PROXY_BASE}/api/courses/${encodeURIComponent(slug)}`;

  const headers: HeadersInit = {
    "Content-Type": "application/json",
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(url, {
    method: "GET",
    headers,
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch course: ${response.statusText}`);
  }

  return response.json();
}

/**
 * Fetch a single course by id
 * @param id - The course id
 * @param token - Optional authentication token
 * @returns Promise with the course data
 */
export async function fetchCourseById(
  id: string,
  token?: string
): Promise<Course> {
  const url = `${PROXY_BASE}/api/courses/${encodeURIComponent(id)}`;

  const headers: HeadersInit = {
    "Content-Type": "application/json",
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(url, {
    method: "GET",
    headers,
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch course: ${response.statusText}`);
  }

  return response.json();
}

/**
 * Format course price for display
 * @param course - The course object
 * @returns Formatted price string
 */
export function formatCoursePrice(course: Course): string {
  const price =
    typeof course.price === "string" ? parseFloat(course.price) : course.price;
  const discountedPrice =
    typeof course.discountedPrice === "string"
      ? parseFloat(course.discountedPrice)
      : course.discountedPrice;

  if (price === 0 || isNaN(price)) return "FREE";

  if (
    course.isDiscountActive &&
    discountedPrice !== undefined &&
    discountedPrice !== null &&
    !isNaN(discountedPrice)
  ) {
    return `₦${discountedPrice.toLocaleString()}`;
  }

  return `₦${price.toLocaleString()}`;
}

/**
 * Get original price if there's an active discount
 * @param course - The course object
 * @returns Original price string or null
 */
export function getOriginalPrice(course: Course): string | null {
  const price =
    typeof course.price === "string" ? parseFloat(course.price) : course.price;
  const discountedPrice =
    typeof course.discountedPrice === "string"
      ? parseFloat(course.discountedPrice)
      : course.discountedPrice;

  if (
    course.isDiscountActive &&
    discountedPrice !== undefined &&
    discountedPrice !== null &&
    !isNaN(discountedPrice) &&
    price > 0 &&
    !isNaN(price)
  ) {
    return `₦${price.toLocaleString()}`;
  }
  return null;
}
