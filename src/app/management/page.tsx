"use client";

import { useSession, signOut } from "next-auth/react";
import { useState, useEffect } from "react";
import { SessionProvider } from "next-auth/react";

type User = {
  id: string;
  name: string;
  email: string;
  role: string;
  credits: number;
  creditsUsed: number;
  isActive: boolean;
};

type Resource = {
  _id: string;
  uid: string;
  label?: string;
  owner: { _id: string; name: string; email: string };
  status: string;
  expiresAt?: string;
  createdBy: { _id: string; name: string };
  createdAt: string;
};

type AuditEntry = {
  _id: string;
  action: string;
  actor: { _id: string; name: string; email: string };
  targetType?: string;
  targetId?: string;
  details?: Record<string, unknown>;
  createdAt: string;
};

function ManagementContent() {
  const { data: session } = useSession();
  const [tab, setTab] = useState<"users" | "resources" | "audit">("users");

  const [users, setUsers] = useState<User[]>([]);
  const [resources, setResources] = useState<Resource[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const fetcher =
      tab === "users"
        ? fetch("/api/users").then((r) => r.json())
        : tab === "resources"
          ? fetch("/api/resources").then((r) => r.json())
          : fetch("/api/audit").then((r) => r.json());

    fetcher
      .then((d) => {
        if (d.success) {
          if (tab === "users") setUsers(d.data.users);
          else if (tab === "resources") setResources(d.data.resources);
          else setAuditLogs(d.data.logs);
        }
      })
      .finally(() => setLoading(false));
  }, [tab]);

  if (!session) return null;
  if (session.user?.role !== "admin" && session.user?.role !== "manager") return null;

  return (
    <div>
      <div>
        <span>{session.user?.name}</span>
        <button onClick={() => signOut({ callbackUrl: "/" })}>Sign Out</button>
      </div>

      <h1>Management Panel</h1>

      <nav>
        <button onClick={() => setTab("users")}>Users</button>
        <button onClick={() => setTab("resources")}>Resources</button>
        <button onClick={() => setTab("audit")}>Audit Log</button>
      </nav>

      {loading ? (
        <p>Loading...</p>
      ) : (
        <>
          {tab === "users" && (
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Credits</th>
                  <th>Used</th>
                  <th>Active</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id}>
                    <td>{u.name}</td>
                    <td>{u.email}</td>
                    <td>{u.role}</td>
                    <td>{u.credits}</td>
                    <td>{u.creditsUsed}</td>
                    <td>{u.isActive ? "Yes" : "No"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {tab === "resources" && (
            <table>
              <thead>
                <tr>
                  <th>UID</th>
                  <th>Label</th>
                  <th>Owner</th>
                  <th>Status</th>
                  <th>Expires</th>
                </tr>
              </thead>
              <tbody>
                {resources.map((r) => (
                  <tr key={r._id}>
                    <td>{r.uid}</td>
                    <td>{r.label ?? "-"}</td>
                    <td>{r.owner?.name ?? "N/A"}</td>
                    <td>{r.status}</td>
                    <td>{r.expiresAt ? new Date(r.expiresAt).toLocaleDateString() : "-"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {tab === "audit" && (
            <table>
              <thead>
                <tr>
                  <th>Action</th>
                  <th>Actor</th>
                  <th>Target</th>
                  <th>Details</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {auditLogs.map((l) => (
                  <tr key={l._id}>
                    <td>{l.action}</td>
                    <td>{l.actor?.name ?? "N/A"}</td>
                    <td>{l.targetType ?? "-"}</td>
                    <td>{JSON.stringify(l.details ?? {})}</td>
                    <td>{new Date(l.createdAt).toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </>
      )}
    </div>
  );
}

export default function ManagementPage() {
  return (
    <SessionProvider>
      <ManagementContent />
    </SessionProvider>
  );
}
