import React from "react";

interface Props {
  title: string;
  progress?: number;
}

export function CourseItem({ title, progress = 0 }: Props) {
  return (
    <div className="p-4 bg-white rounded-lg shadow-sm">
      <div className="flex items-center justify-between">
        <div>
          <h4 className="font-semibold text-gray-900">{title}</h4>
          <p className="text-sm text-gray-500">Progress: {progress}%</p>
        </div>
        <div>
          <button className="px-3 py-1 bg-[#0d9488] text-white rounded">
            Continue
          </button>
        </div>
      </div>
    </div>
  );
}

export default CourseItem;
