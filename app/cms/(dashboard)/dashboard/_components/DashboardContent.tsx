"use client";

import { useEffect, useState } from "react";
import { CalendarDays } from "lucide-react";

import { apiRequest, ApiError } from "@/lib/api";
import { DashboardMetricCard } from "@/app/cms/(dashboard)/_components/DashboardMetricCard";
import { DashboardTrendCard } from "./DashboardTrendCard";
import { RecentMessages } from "./RecentMessages";
import { QuickActions } from "./QuickActions";

interface DashboardMessage {
  id: number;
  name: string;
  email: string;
  message: string;
  received_at: string;
  is_read: boolean;
}

interface DashboardTrend {
  current_period: number;
  previous_period: number;
  change_percent: number | null;
  daily: {
    date: string;
    count: number;
  }[];
}

interface DashboardResponse {
  total_projects: number;
  total_views: number;
  total_messages: number;
  last_updated: string | null;
  recent_messages: DashboardMessage[];
  projects_trend: DashboardTrend;
  views_trend: DashboardTrend;
  messages_trend: DashboardTrend;
}

export function DashboardContent() {
  const [data, setData] = useState<DashboardResponse | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchDashboard() {
      try {
        const result = await apiRequest<DashboardResponse>("/api/dashboard");
        setData(result);
      } catch (err) {
        setError(
          err instanceof ApiError
            ? err.message
            : "Unable to load dashboard data",
        );
      } finally {
        setLoading(false);
      }
    }

    fetchDashboard();
  }, []);

  if (loading) {
    return (
      <div className="px-6 py-5 text-sm text-text-secondary">
        Loading dashboard...
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="px-6 py-5 text-sm text-red-400">
        {error || "Dashboard data is unavailable"}
      </div>
    );
  }

  const lastUpdated = data.last_updated ? new Date(data.last_updated) : null;

  const metrics = [
    {
      label: "Last Updated",
      value: lastUpdated
        ? lastUpdated.toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
          })
        : "—",
      detail: lastUpdated
        ? lastUpdated.toLocaleTimeString("en-US", {
            hour: "numeric",
            minute: "2-digit",
          })
        : undefined,
      icon: CalendarDays,
    },
  ];

  return (
    <div className="space-y-4 px-6 py-5">
      <section
        className="grid grid-cols-1 gap-4 md:grid-cols-3"
        aria-label="Portfolio analytics"
      >
        <DashboardTrendCard
          label="Total Projects"
          total={data.total_projects}
          trend={data.projects_trend}
        />

        <DashboardTrendCard
          label="Total Views"
          total={data.total_views}
          trend={data.views_trend}
        />

        <DashboardTrendCard
          label="Messages"
          total={data.total_messages}
          trend={data.messages_trend}
        />
      </section>

      <section
        className="grid grid-cols-1 gap-4 md:grid-cols-4"
        aria-label="Portfolio summary"
      >
        {metrics.map((metric) => (
          <DashboardMetricCard key={metric.label} {...metric} />
        ))}
      </section>

      <section className="grid grid-cols-1 gap-4 lg:grid-cols-[0.76fr_1.34fr]">
        <RecentMessages messages={data.recent_messages} />
        <QuickActions />
      </section>
    </div>
  );
}
