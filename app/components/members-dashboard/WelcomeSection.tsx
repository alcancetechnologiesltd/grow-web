interface WelcomeSectionProps {
  userName: string;
  message: string;
}

export function WelcomeSection({ userName, message }: WelcomeSectionProps) {
  return (
    <div className="bg-white rounded-lg shadow-sm p-6">
      <h1 className="text-2xl font-bold text-gray-900 mb-2">
        Welcome back, {userName}!
      </h1>
      <p className="text-gray-600">{message}</p>
    </div>
  );
}
