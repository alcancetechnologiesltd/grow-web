import { Star } from "lucide-react";

interface CourseCardProps {
  title: string;
  instructor: string;
  rating: number;
  reviewCount: number;
  price: string;
  originalPrice?: string;
  image: string;
  badge?: string;
}

export default function CourseCard({
  title,
  instructor,
  rating,
  reviewCount,
  price,
  originalPrice,
  image,
  badge,
}: CourseCardProps) {
  return (
    <article className="group cursor-pointer overflow-hidden rounded-lg border border-gray-200 bg-white transition-shadow hover:shadow-lg focus-within:ring-2 focus-within:ring-[#D84315] focus-within:ring-offset-2">
      <a href="#" className="block focus:outline-none">
        {/* Course Image */}
        <div className="relative aspect-video w-full overflow-hidden bg-gray-200">
          <div
            className="flex h-full items-center justify-center"
            style={{
              background: "linear-gradient(to bottom right, #FFB700, #F57C00)",
            }}
            role="img"
            aria-label={`Course thumbnail: ${image}`}
          >
            <span
              className="text-lg font-semibold text-white"
              aria-hidden="true"
            >
              {image}
            </span>
          </div>
          {badge && (
            <div
              className="absolute left-2 top-2 rounded px-2 py-1 text-xs font-bold"
              style={{ backgroundColor: "#FFB700", color: "#1A1A1A" }}
            >
              {badge}
            </div>
          )}
        </div>

        {/* Course Details */}
        <div className="p-4">
          <h3 className="mb-2 line-clamp-2 text-base font-bold text-gray-900 group-hover:text-[#D84315]">
            {title}
          </h3>
          <p className="mb-2 text-sm" style={{ color: "#666666" }}>
            {instructor}
          </p>

          {/* Rating */}
          <div className="mb-2 flex items-center gap-2">
            <span
              className="text-sm font-bold text-gray-900"
              aria-label={`Rating: ${rating.toFixed(1)} out of 5`}
            >
              {rating.toFixed(1)}
            </span>
            <div
              className="flex items-center gap-0.5"
              role="img"
              aria-label={`${rating.toFixed(1)} star rating`}
            >
              {[...Array(5)].map((_, i) => (
                <Star
                  key={i}
                  className={`h-3.5 w-3.5 ${
                    i < Math.floor(rating)
                      ? "text-[#FFB700]"
                      : "fill-gray-200 text-gray-200"
                  }`}
                  style={i < Math.floor(rating) ? { fill: "#FFB700" } : {}}
                  aria-hidden="true"
                />
              ))}
            </div>
            <span className="text-xs" style={{ color: "#666666" }}>
              ({reviewCount.toLocaleString()})
            </span>
          </div>

          {/* Price */}
          <div className="flex items-center gap-2">
            <span className="text-lg font-bold text-gray-900">{price}</span>
            {originalPrice && (
              <span
                className="text-sm line-through"
                style={{ color: "#666666" }}
              >
                {originalPrice}
              </span>
            )}
          </div>
        </div>
      </a>
    </article>
  );
}
