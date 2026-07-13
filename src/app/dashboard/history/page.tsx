"use client";

import { useEffect, useState, useCallback } from "react";
import { motion } from "framer-motion";
import { Search, Trash2, Bookmark, BookmarkCheck, Filter } from "lucide-react";
import { toast } from "sonner";
import { Card, Badge, Skeleton, Button } from "@/components/ui/primitives";
import { apiFetch } from "@/lib/utils";
import { format } from "date-fns";

interface HistoryItem {
  _id: string;
  headline: string;
  type: "generated" | "detected";
  category: string;
  verdict: "fake" | "real" | "uncertain" | null;
  confidence: number;
  bookmarked: boolean;
  createdAt: string;
}

export default function HistoryPage() {
  const [items, setItems] = useState<HistoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");
  const [type, setType] = useState("");
  const [verdict, setVerdict] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (q) params.set("q", q);
      if (type) params.set("type", type);
      if (verdict) params.set("verdict", verdict);
      params.set("pageSize", "50");
      const data = await apiFetch<{ items: HistoryItem[] }>(`/api/history?${params}`);
      setItems(data.items);
    } catch {
      toast.error("Failed to load history");
    } finally {
      setLoading(false);
    }
  }, [q, type, verdict]);

  useEffect(() => {
    const t = setTimeout(load, 300);
    return () => clearTimeout(t);
  }, [load]);

  async function handleDelete(id: string) {
    setItems((prev) => prev.filter((i) => i._id !== id));
    try {
      await apiFetch(`/api/history/${id}`, { method: "DELETE" });
      toast.success("Deleted");
    } catch {
      toast.error("Failed to delete");
      load();
    }
  }

  async function toggleBookmark(item: HistoryItem) {
    setItems((prev) => prev.map((i) => (i._id === item._id ? { ...i, bookmarked: !i.bookmarked } : i)));
    try {
      await apiFetch(`/api/history/${item._id}`, {
        method: "PATCH",
        body: JSON.stringify({ bookmarked: !item.bookmarked }),
      });
    } catch {
      toast.error("Failed to update bookmark");
      load();
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input value={q} onChange={(e) => setQ(e.target.value)} className="input-field pl-9" placeholder="Search by headline or content..." />
          </div>
          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4 text-slate-400" />
            <select value={type} onChange={(e) => setType(e.target.value)} className="input-field w-auto">
              <option value="">All types</option>
              <option value="generated">Generated</option>
              <option value="detected">Detected</option>
            </select>
            <select value={verdict} onChange={(e) => setVerdict(e.target.value)} className="input-field w-auto">
              <option value="">All verdicts</option>
              <option value="fake">Fake</option>
              <option value="real">Real</option>
              <option value="uncertain">Uncertain</option>
            </select>
          </div>
        </div>
      </Card>

      <div className="space-y-3">
        {loading && Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-20 w-full" />)}

        {!loading && items.length === 0 && (
          <Card className="text-center text-sm text-slate-500 dark:text-slate-400">No analyses match your filters.</Card>
        )}

        {!loading &&
          items.map((item, i) => (
            <motion.div key={item._id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}>
              <Card className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <p className="truncate font-medium">{item.headline}</p>
                    {item.verdict && <Badge variant={item.verdict}>{item.verdict}</Badge>}
                    <Badge variant="neutral">{item.type}</Badge>
                  </div>
                  <p className="mt-1 text-xs text-slate-400">
                    {item.category} • {format(new Date(item.createdAt), "MMM d, yyyy 'at' h:mm a")}
                    {item.confidence > 0 && ` • ${item.confidence}% confidence`}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={() => toggleBookmark(item)} className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 dark:hover:bg-white/10 hover:text-indigo-500">
                    {item.bookmarked ? <BookmarkCheck className="h-4 w-4 text-indigo-500" /> : <Bookmark className="h-4 w-4" />}
                  </button>
                  <Button variant="ghost" onClick={() => handleDelete(item._id)} className="text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-500/10">
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </Card>
            </motion.div>
          ))}
      </div>
    </div>
  );
}
