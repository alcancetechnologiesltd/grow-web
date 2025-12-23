import React from "react";

interface WelcomeSectionProps {
  userName?: string;
  message?: string;
}

export function WelcomeSection({ userName, message }: WelcomeSectionProps) {
  return (
    <div className="bg-white rounded-lg shadow p-6">
      <h3 className="text-xl font-bold">
        Welcome back{userName ? `, ${userName}` : "!"}
      </h3>
      <p className="text-sm text-gray-600">
        {message ?? "Here’s what’s happening with your account today."}
      </p>
    </div>
  );
}

export default WelcomeSection;
