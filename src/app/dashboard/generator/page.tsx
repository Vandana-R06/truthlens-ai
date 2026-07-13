"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, Copy, Download, Loader2, AlertTriangle } from "lucide-react";
import { toast } from "sonner";
import { Button, Card, Skeleton } from "@/components/ui/primitives";
import { apiFetch } from "@/lib/utils";

const CATEGORIES = ["Politics", "Health", "Technology", "Science", "Finance", "Entertainment", "Sports"];
const TONES = ["Sensational", "Alarmist", "Satirical", "Neutral-sounding", "Clickbait"];
const LENGTHS = [
  { value: "short", label: "Short (~150 words)" },
  { value: "medium", label: "Medium (~350 words)" },
  { value: "long", label: "Long (~600 words)" },
];

interface GenResult {
  id: string;
  headline: string;
  article: string;
  disclaimer: string;
}

export default function GeneratorPage() {
  const [topic, setTopic] = useState("");
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [tone, setTone] = useState(TONES[0]);
  const [length, setLength] = useState<"short" | "medium" | "long">("medium");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<GenResult | null>(null);

  async function handleGenerate(e: React.FormEvent) {
    e.preventDefault();
    if (!topic.trim()) {
      toast.error("Please enter a topic.");
      return;
    }
    setLoading(true);
    setResult(null);
    try {
      const data = await apiFetch<GenResult>("/api/generate", {
        method: "POST",
        body: JSON.stringify({ topic, category, tone, length }),
      });
      setResult(data);
      toast.success("Article generated!");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Generation failed");
    } finally {
      setLoading(false);
    }
  }

  function copyToClipboard() {
    if (!result) return;
    navigator.clipboard.writeText(`${result.headline}\n\n${result.article}\n\n[EDUCATIONAL EXAMPLE — NOT REAL NEWS]\n${result.disclaimer}`);
    toast.success("Copied to clipboard");
  }

  function downloadArticle() {
    if (!result) return;
    const blob = new Blob(
      [`${result.headline}\n\n${result.article}\n\n[EDUCATIONAL EXAMPLE — NOT REAL NEWS]\n${result.disclaimer}`],
      { type: "text/plain" }
    );
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "truthlens-example-article.txt";
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="grid gap-6 lg:grid-cols-5">
      <Card className="lg:col-span-2 h-fit">
        <div className="mb-4 flex items-center gap-2">
          <div className="rounded-lg bg-gradient-to-br from-indigo-500 to-violet-500 p-2 text-white">
            <Sparkles className="h-4 w-4" />
          </div>
          <h2 className="font-semibold">Generate a training example</h2>
        </div>

        <form onSubmit={handleGenerate} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-600 dark:text-slate-300">Topic</label>
            <input
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              className="input-field"
              placeholder="e.g. a new vaccine, a celebrity scandal, a market crash"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-600 dark:text-slate-300">Category</label>
            <select value={category} onChange={(e) => setCategory(e.target.value)} className="input-field">
              {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-600 dark:text-slate-300">Tone</label>
            <select value={tone} onChange={(e) => setTone(e.target.value)} className="input-field">
              {TONES.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-600 dark:text-slate-300">Length</label>
            <div className="grid grid-cols-1 gap-2">
              {LENGTHS.map((l) => (
                <button
                  type="button"
                  key={l.value}
                  onClick={() => setLength(l.value as typeof length)}
                  className={`rounded-xl border px-3 py-2 text-left text-sm transition ${
                    length === l.value
                      ? "border-indigo-500 bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-300"
                      : "border-slate-200 dark:border-white/10 hover:border-indigo-300"
                  }`}
                >
                  {l.label}
                </button>
              ))}
            </div>
          </div>

          <Button type="submit" disabled={loading} className="w-full">
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
            {loading ? "Generating..." : "Generate article"}
          </Button>
        </form>
      </Card>

      <div className="lg:col-span-3">
        <AnimatePresence mode="wait">
          {loading && (
            <motion.div key="loading" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <Card className="space-y-3">
                <Skeleton className="h-7 w-3/4" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-5/6" />
                <Skeleton className="h-4 w-full" />
              </Card>
            </motion.div>
          )}

          {!loading && result && (
            <motion.div key="result" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
              <Card>
                <div className="mb-3 flex items-start justify-between gap-3 rounded-xl border border-amber-300/50 bg-amber-50 dark:bg-amber-500/10 p-3">
                  <AlertTriangle className="mt-0.5 h-4 w-4 flex-shrink-0 text-amber-600 dark:text-amber-300" />
                  <p className="text-xs text-amber-800 dark:text-amber-200">{result.disclaimer}</p>
                </div>

                <h2 className="text-xl font-bold leading-snug">{result.headline}</h2>
                <div className="mt-4 whitespace-pre-line text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                  {result.article}
                </div>

                <div className="mt-6 flex flex-wrap gap-2">
                  <Button variant="secondary" onClick={copyToClipboard}><Copy className="h-4 w-4" /> Copy</Button>
                  <Button variant="secondary" onClick={downloadArticle}><Download className="h-4 w-4" /> Download</Button>
                  <span className="ml-auto self-center text-xs text-emerald-600 dark:text-emerald-400">✓ Saved to your history</span>
                </div>
              </Card>
            </motion.div>
          )}

          {!loading && !result && (
            <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <Card className="flex h-full min-h-[320px] flex-col items-center justify-center text-center">
                <Sparkles className="h-8 w-8 text-indigo-400" />
                <p className="mt-3 font-medium">Your generated article will appear here</p>
                <p className="mt-1 max-w-sm text-sm text-slate-500 dark:text-slate-400">
                  Fill out the form to create a labeled, fictional example for studying misinformation techniques.
                </p>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
