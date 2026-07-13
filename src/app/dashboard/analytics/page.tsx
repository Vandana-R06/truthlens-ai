"use client";

import { useEffect, useState } from "react";
import { Card, Skeleton } from "@/components/ui/primitives";
import { apiFetch } from "@/lib/utils";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  LineChart,
  Line,
  Legend,
} from "recharts";

interface AnalyticsData {
  total: number;
  fake: number;
  real: number;
  uncertain: number;
  generated: number;
  detected: number;
  trend: { date: string; count: number; avgConfidence: number }[];
}

const VERDICT_COLORS = { Fake: "#f43f5e", Real: "#10b981", Uncertain: "#f59e0b" };

export default function AnalyticsPage() {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch<AnalyticsData>("/api/analytics")
      .then(setData)
      .finally(() => setLoading(false));
  }, []);

  const pieData = data
    ? [
        { name: "Fake", value: data.fake },
        { name: "Real", value: data.real },
        { name: "Uncertain", value: data.uncertain },
      ].filter((d) => d.value > 0)
    : [];

  const typeData = data ? [{ name: "Generated", value: data.generated }, { name: "Detected", value: data.detected }] : [];

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        {["Total Analyses", "Fake vs Real Ratio", "Avg. Confidence"].map((label, i) => (
          <Card key={label}>
            <p className="text-sm text-slate-500 dark:text-slate-400">{label}</p>
            {loading || !data ? (
              <Skeleton className="mt-2 h-8 w-20" />
            ) : (
              <p className="mt-1 text-2xl font-bold">
                {i === 0 && data.total}
                {i === 1 && `${data.fake}:${data.real}`}
                {i === 2 && `${Math.round(data.trend.reduce((a, t) => a + t.avgConfidence, 0) / (data.trend.length || 1))}%`}
              </p>
            )}
          </Card>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <h3 className="mb-4 font-semibold">Fake vs Real vs Uncertain</h3>
          {loading ? (
            <Skeleton className="h-64 w-full" />
          ) : pieData.length === 0 ? (
            <EmptyState />
          ) : (
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie data={pieData} dataKey="value" nameKey="name" innerRadius={60} outerRadius={90} paddingAngle={4}>
                  {pieData.map((entry) => (
                    <Cell key={entry.name} fill={VERDICT_COLORS[entry.name as keyof typeof VERDICT_COLORS]} />
                  ))}
                </Pie>
                <Legend />
                <Tooltip contentStyle={{ borderRadius: 12, border: "none", fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
          )}
        </Card>

        <Card>
          <h3 className="mb-4 font-semibold">Generated vs Detected</h3>
          {loading ? (
            <Skeleton className="h-64 w-full" />
          ) : (
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={typeData}>
                <XAxis dataKey="name" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: 12, border: "none", fontSize: 12 }} />
                <Bar dataKey="value" fill="#6366f1" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </Card>

        <Card className="lg:col-span-2">
          <h3 className="mb-4 font-semibold">Confidence Trend</h3>
          {loading ? (
            <Skeleton className="h-64 w-full" />
          ) : (
            <ResponsiveContainer width="100%" height={260}>
              <LineChart data={data?.trend || []}>
                <XAxis dataKey="date" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11 }} axisLine={false} tickLine={false} domain={[0, 100]} />
                <Tooltip contentStyle={{ borderRadius: 12, border: "none", fontSize: 12 }} />
                <Line type="monotone" dataKey="avgConfidence" stroke="#8b5cf6" strokeWidth={2.5} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          )}
        </Card>
      </div>
    </div>
  );
}

function EmptyState() {
  return (
    <div className="flex h-64 flex-col items-center justify-center text-center text-sm text-slate-500 dark:text-slate-400">
      No data yet — run a few detections to see analytics here.
    </div>
  );
}
