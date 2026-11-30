"use client";

export default function PrintButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="rounded-lg bg-[#BF360C] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#A62F0A] focus:outline-none focus:ring-2 focus:ring-[#D84315] focus:ring-offset-2"
    >
      Print or save as PDF
    </button>
  );
}
