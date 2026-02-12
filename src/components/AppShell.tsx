"use client";

import { ReactNode } from "react";
import { useUser } from "./UserProvider";
import NameEntry from "./NameEntry";

export default function AppShell({ children }: { children: ReactNode }) {
  const { userName } = useUser();

  if (!userName) {
    return <NameEntry />;
  }

  return <>{children}</>;
}
