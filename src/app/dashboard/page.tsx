"use client";

import { useSession, signOut } from "next-auth/react";
import { useEffect, useState } from "react";
import { SessionProvider } from "next-auth/react";

function DashboardContent() {
  const { data: session } = useSession();
  const [credits, setCredits] = useState<{
    total: number;
    used: number;
    remaining: number;
  } | null>(null);

  useEffect(() => {
    fetch("/api/credits")
      .then((r) => r.json())
      .then((d) => d.success && setCredits(d.data))
      .catch(() => {});
  }, []);

  if (!session) return null;

  return (
    <div>
      <div>
        <span>{session.user?.name}</span>
        <span>{session.user?.email}</span>
        <span>Role: {session.user?.role}</span>
        <button onClick={() => signOut({ callbackUrl: "/" })}>Sign Out</button>
      </div>

      <h1>Dashboard</h1>

      <div>
        <div>
          <h3>Credits Remaining</h3>
          <p>{credits?.remaining ?? "-"}</p>
        </div>
        <div>
          <h3>Credits Used</h3>
          <p>{credits?.used ?? "-"}</p>
        </div>
        <div>
          <h3>Total Credits</h3>
          <p>{credits?.total ?? "-"}</p>
        </div>
      </div>

      {(session.user?.role === "admin" || session.user?.role === "manager") && (
        <nav>
          <a href="/management">Management Panel</a>
        </nav>
      )}
    </div>
  );
}

export default function DashboardPage() {
  return (
    <SessionProvider>
      <DashboardContent />
    </SessionProvider>
  );
}
