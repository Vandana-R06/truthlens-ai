"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ScanSearch, Sparkles, AlertTriangle, CheckCircle2, ArrowRight } from "lucide-react";
import { Card, Badge, Skeleton } from "@/components/ui/primitives";
import { useAuth } from "@/components/layout/AuthProvider";
import { apiFetch } from "@/lib/utils";
import { AreaChart, Area, ResponsiveContainer, XAxis, Tooltip } from "recharts";

interface AnalyticsData {
  total: number;
  fake: number;
  real: number;
  uncertain: number;
  generated: number;
  detected: number;
  trend: { date: string; count: number; avgConfidence: number }[];
}

interface HistoryItem {
  _id: string;
  headline: string;
  type: "generated" | "detected";
  verdict: "fake" | "real" | "uncertain" | null;
  confidence: number;
  category: string;
  createdAt: string;
}

export default function DashboardPage() {
  const { user } = useAuth();
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [recent, setRecent] = useState<HistoryItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const [a, h] = await Promise.all([
          apiFetch<AnalyticsData>("/api/analytics"),
          apiFetch<{ items: HistoryItem[] }>("/api/history?pageSize=5"),
        ]);
        setAnalytics(a);
        setRecent(h.items);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const stats = [
    { label: "Total Analyses", value: analytics?.total ?? 0, icon: ScanSearch, color: "from-indigo-500 to-violet-500" },
    { label: "Flagged Fake", value: analytics?.fake ?? 0, icon: AlertTriangle, color: "from-rose-500 to-orange-500" },
    { label: "Verified Real", value: analytics?.real ?? 0, icon: CheckCircle2, color: "from-emerald-500 to-teal-500" },
    { label: "Articles Generated", value: analytics?.generated ?? 0, icon: Sparkles, color: "from-fuchsia-500 to-purple-500" },
  ];

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
        <Card className="bg-gradient-to-br from-indigo-600 to-violet-600 text-white border-none">
          <h2 className="text-2xl font-bold">Welcome back, {user?.name?.split(" ")[0]} 👋</h2>
          <p className="mt-1 text-indigo-100">Ready to sharpen your misinformation-detection skills today?</p>
          <div className="mt-5 flex flex-wrap gap-3">
            <Link href="/dashboard/detector" className="rounded-xl bg-white/15 backdrop-blur px-4 py-2 text-sm font-semibold hover:bg-white/25 transition">
              Analyze an article →
            </Link>
            <Link href="/dashboard/generator" className="rounded-xl bg-white/15 backdrop-blur px-4 py-2 text-sm font-semibold hover:bg-white/25 transition">
              Generate example →
            </Link>
          </div>
        </Card>
      </motion.div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((s, i) => (
          <motion.div key={s.label} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
            <Card>
              <div className={`inline-flex rounded-xl bg-gradient-to-br ${s.color} p-2.5 text-white shadow-lg`}>
                <s.icon className="h-4 w-4" />
              </div>
              <p className="mt-3 text-2xl font-bold">
                {loading ? <Skeleton className="h-7 w-14" /> : s.value}
              </p>
              <p className="text-sm text-slate-500 dark:text-slate-400">{s.label}</p>
            </Card>
          </motion.div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-semibold">Activity Trend</h3>
            <span className="text-xs text-slate-400">Last 30 days</span>
          </div>
          {loading ? (
            <Skeleton className="h-64 w-full" />
          ) : (
            <ResponsiveContainer width="100%" height={260}>
              <AreaChart data={analytics?.trend || []}>
                <defs>
                  <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.6} />
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="date" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
                <Tooltip contentStyle={{ borderRadius: 12, border: "none", fontSize: 12 }} />
                <Area type="monotone" dataKey="count" stroke="#6366f1" fill="url(#colorCount)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </Card>

        <Card>
          <h3 className="mb-4 font-semibold">Recent Analyses</h3>
          <div className="space-y-3">
            {loading &&
              Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-14 w-full" />)}
            {!loading && recent.length === 0 && (
              <p className="text-sm text-slate-500 dark:text-slate-400">No analyses yet — try the detector!</p>
            )}
            {!loading &&
              recent.map((item) => (
                <div key={item._id} className="flex items-center justify-between gap-2 rounded-xl border border-slate-100 dark:border-white/10 p-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{item.headline}</p>
                    <p className="text-xs text-slate-400">{item.category}</p>
                  </div>
                  {item.verdict && (
                    <Badge variant={item.verdict}>{item.verdict}</Badge>
                  )}
                </div>
              ))}
          </div>
          <Link href="/dashboard/history" className="mt-4 flex items-center gap-1 text-sm font-medium text-indigo-500 hover:underline">
            View all history <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </Card>
      </div>
    </div>
  );
}
