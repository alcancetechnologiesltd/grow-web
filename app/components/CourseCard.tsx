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
    <div className="group cursor-pointer overflow-hidden rounded-lg border border-gray-200 bg-white transition-shadow hover:shadow-lg">
      {/* Course Image */}
      <div className="relative aspect-video w-full overflow-hidden bg-gray-200">
        <div
          className="flex h-full items-center justify-center"
          style={{
            background: "linear-gradient(to bottom right, #FFB700, #F57C00)",
          }}
        >
          <span className="text-lg font-semibold text-white">{image}</span>
        </div>
        {badge && (
          <div
            className="absolute left-2 top-2 rounded px-2 py-1 text-xs font-bold text-gray-900"
            style={{ backgroundColor: "#FFB700" }}
          >
            {badge}
          </div>
        )}
      </div>

      {/* Course Details */}
      <div className="p-4">
        <h3 className="mb-2 line-clamp-2 text-base font-bold text-gray-900 group-hover:text-[#F57C00]">
          {title}
        </h3>
        <p className="mb-2 text-sm text-gray-600">{instructor}</p>

        {/* Rating */}
        <div className="mb-2 flex items-center gap-2">
          <span className="text-sm font-bold text-gray-900">
            {rating.toFixed(1)}
          </span>
          <div className="flex items-center gap-0.5">
            {[...Array(5)].map((_, i) => (
              <Star
                key={i}
                className={`h-3.5 w-3.5 ${
                  i < Math.floor(rating)
                    ? "text-[#FFB700]"
                    : "fill-gray-200 text-gray-200"
                }`}
                style={i < Math.floor(rating) ? { fill: "#FFB700" } : {}}
              />
            ))}
          </div>
          <span className="text-xs text-gray-500">
            ({reviewCount.toLocaleString()})
          </span>
        </div>

        {/* Price */}
        <div className="flex items-center gap-2">
          <span className="text-lg font-bold text-gray-900">{price}</span>
          {originalPrice && (
            <span className="text-sm text-gray-500 line-through">
              {originalPrice}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
