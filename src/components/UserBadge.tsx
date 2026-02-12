"use client";

import { useUser } from "./UserProvider";

export default function UserBadge() {
  const { userName, logout } = useUser();

  if (!userName) return null;

  return (
    <button
      onClick={logout}
      className="text-xs bg-white/20 hover:bg-white/30 px-2 py-1 rounded-full transition-colors"
      title="Tap to switch user"
    >
      {userName}
    </button>
  );
}
