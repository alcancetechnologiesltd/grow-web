"use client";

export default function PrintButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="rounded-lg bg-[#D84315] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#BF360C] focus:outline-none focus:ring-2 focus:ring-[#D84315] focus:ring-offset-2"
    >
      Print or save as PDF
    </button>
  );
}
