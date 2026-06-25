"use client";

import { useSession } from "next-auth/react";
import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { CreditCard, Activity, Sparkles, Users } from "lucide-react";

type CreditsData = {
  total: number;
  used: number;
  remaining: number;
};

type ResourcesData = {
  resources: { _id: string; status: string }[];
};

export default function DashboardPage() {
  const { data: session } = useSession();
  const [credits, setCredits] = useState<CreditsData | null>(null);
  const [resources, setResources] = useState<ResourcesData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch("/api/credits").then((r) => r.json()),
      fetch("/api/resources?limit=1000").then((r) => r.json()),
    ])
      .then(([c, r]) => {
        if (c.success) setCredits(c.data);
        if (r.success) setResources(r.data);
      })
      .finally(() => setLoading(false));
  }, []);

  const activeResources =
    resources?.resources?.filter((r) => r.status === "active").length ?? 0;
  const totalResources = resources?.resources?.length ?? 0;

  const stats = [
    {
      title: "Credits Remaining",
      value: credits?.remaining ?? 0,
      icon: Sparkles,
      color: "text-emerald-400",
      bg: "bg-emerald-500/10",
    },
    {
      title: "Credits Used",
      value: credits?.used ?? 0,
      icon: Activity,
      color: "text-amber-400",
      bg: "bg-amber-500/10",
    },
    {
      title: "Total Credits",
      value: credits?.total ?? 0,
      icon: CreditCard,
      color: "text-blue-400",
      bg: "bg-blue-500/10",
    },
    {
      title: "Active UIDs",
      value: activeResources,
      icon: Users,
      color: "text-violet-400",
      bg: "bg-violet-500/10",
      subtitle: `${totalResources} total`,
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
        <p className="text-sm text-muted-foreground">
          Welcome back, {session?.user?.name}
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {loading
          ? Array.from({ length: 4 }).map((_, i) => (
              <Card key={i}>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-4 w-4" />
                </CardHeader>
                <CardContent>
                  <Skeleton className="h-8 w-16" />
                </CardContent>
              </Card>
            ))
          : stats.map((stat) => (
              <Card key={stat.title} className="border-border/50">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">
                    {stat.title}
                  </CardTitle>
                  <div className={`rounded-lg p-2 ${stat.bg}`}>
                    <stat.icon className={`h-4 w-4 ${stat.color}`} />
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stat.value}</div>
                  {"subtitle" in stat && (
                    <p className="text-xs text-muted-foreground mt-1">{stat.subtitle}</p>
                  )}
                </CardContent>
              </Card>
            ))}
      </div>

      <Card className="border-border/50">
        <CardHeader>
          <CardTitle className="text-sm font-medium">Account Overview</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Role</span>
            <Badge variant="secondary" className="capitalize">
              {session?.user?.role}
            </Badge>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Email</span>
            <span>{session?.user?.email}</span>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Credit Usage</span>
            <span>
              {credits?.used ?? 0} / {credits?.total ?? 0}
            </span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
