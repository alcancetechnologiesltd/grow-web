"use client";

import Modal from "./Modal";
import { useRouter } from "next/navigation";
import { useAuth } from "../contexts/AuthContext";

interface LogoutModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function LogoutModal({ isOpen, onClose }: LogoutModalProps) {
  const auth = useAuth();
  const router = useRouter();

  const handleConfirm = async () => {
    try {
      await auth.logout();
      router.push("/");
    } catch (e) {
      console.error("Logout failed", e);
    } finally {
      onClose();
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Confirm Logout">
      <p className="mb-6 text-sm text-gray-700">
        Are you sure you want to log out? You will need to sign in again to
        access your account.
      </p>

      <div className="flex justify-end gap-3">
        <button
          type="button"
          onClick={onClose}
          className="rounded px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-[#D84315] focus:ring-offset-2"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={handleConfirm}
          disabled={auth.isLoggingOut}
          className="rounded bg-[#D84315] px-4 py-2 text-sm font-medium text-white hover:bg-[#BF360C] focus:outline-none focus:ring-2 focus:ring-[#D84315] focus:ring-offset-2 disabled:opacity-50"
        >
          {auth.isLoggingOut ? "Logging out..." : "Log out"}
        </button>
      </div>
    </Modal>
  );
}
