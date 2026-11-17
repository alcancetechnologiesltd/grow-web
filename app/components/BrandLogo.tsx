import Image from "next/image";

/**
 * The Grow with AlcanceNG mark: the Alcance logo, "Grow" and "with AlcanceNG".
 * Every header and sidebar uses this so the brand looks the same everywhere.
 * `label` adds a section name after the mark (e.g. "Learning" on the LMS).
 */
export default function BrandLogo({
  size = "md",
  label,
}: {
  size?: "sm" | "md";
  label?: string;
}) {
  const sm = size === "sm";
  return (
    <span className="flex items-center gap-2 sm:gap-3">
      <Image
        src="/images/icons/alcance-in.png"
        alt="Alcance Technologies logo"
        width={120}
        height={40}
        priority
        className={sm ? "h-6 w-auto" : "h-7 w-auto sm:h-9 lg:h-10"}
      />
      <span className="flex flex-col leading-none">
        <span
          className={`font-bold leading-none text-[#D84315] ${
            sm ? "text-lg" : "text-lg sm:text-xl lg:text-2xl"
          }`}
        >
          Grow
        </span>
        <span
          className={`leading-none text-[#666666] ${
            sm ? "text-xs" : "text-[11px] sm:text-xs lg:text-sm"
          }`}
        >
          with AlcanceNG
        </span>
      </span>
      {label && (
        <span className="ml-1 rounded-full bg-[#FFF3E0] px-2.5 py-1 text-xs font-semibold text-[#D84315]">
          {label}
        </span>
      )}
    </span>
  );
}
