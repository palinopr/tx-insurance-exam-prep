"use client";

import { createContext, useContext, useState, useEffect, ReactNode } from "react";

interface UserContextValue {
  userName: string | null;
  setUserName: (name: string) => void;
  logout: () => void;
}

const UserContext = createContext<UserContextValue>({
  userName: null,
  setUserName: () => {},
  logout: () => {},
});

export function useUser() {
  return useContext(UserContext);
}

export default function UserProvider({ children }: { children: ReactNode }) {
  const [userName, setUserNameState] = useState<string | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("quiz-user");
      if (saved) setUserNameState(saved);
    } catch {}
    setLoaded(true);
  }, []);

  function setUserName(name: string) {
    const trimmed = name.trim().toLowerCase();
    setUserNameState(trimmed);
    localStorage.setItem("quiz-user", trimmed);
  }

  function logout() {
    setUserNameState(null);
    localStorage.removeItem("quiz-user");
  }

  if (!loaded) return null;

  return (
    <UserContext.Provider value={{ userName, setUserName, logout }}>
      {children}
    </UserContext.Provider>
  );
}
