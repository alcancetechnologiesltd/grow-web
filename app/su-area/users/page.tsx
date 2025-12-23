import React from "react";
import { Users } from "lucide-react";

export default function SuUsersPage() {
  const users = [
    {
      id: "u1",
      name: "Alice Kim",
      email: "alice@example.com",
      role: "USER",
      status: "active",
    },
    {
      id: "u2",
      name: "Mike Chen",
      email: "mike@example.com",
      role: "TUTOR",
      status: "active",
    },
    {
      id: "u3",
      name: "Sarah Johnson",
      email: "sarah@example.com",
      role: "ADMIN",
      status: "suspended",
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Users className="h-6 w-6 text-gray-700" />
        <h1 className="text-xl font-bold">Users</h1>
      </div>

      <div className="bg-white rounded-lg shadow p-4">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-gray-600">
              <th className="py-2">Name</th>
              <th className="py-2">Email</th>
              <th className="py-2">Role</th>
              <th className="py-2">Status</th>
              <th className="py-2">Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id} className="border-t">
                <td className="py-3">{u.name}</td>
                <td className="py-3 text-gray-500">{u.email}</td>
                <td className="py-3">{u.role}</td>
                <td className="py-3 text-sm text-gray-600">{u.status}</td>
                <td className="py-3">
                  <button className="px-3 py-1 text-sm border rounded">
                    View
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
