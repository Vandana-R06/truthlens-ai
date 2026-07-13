"use client";

import { useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ScanSearch, Upload, Loader2, CheckCircle2, XCircle, HelpCircle } from "lucide-react";
import { toast } from "sonner";
import { Button, Card, Badge, Skeleton } from "@/components/ui/primitives";
import { apiFetch } from "@/lib/utils";

interface DetectResult {
  id: string;
  verdict: "fake" | "real" | "uncertain";
  confidence: number;
  reasons: string[];
  suspiciousPhrases: string[];
  explanation: string;
}

export default function DetectorPage() {
  const [text, setText] = useState("");
  const [headline, setHeadline] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<DetectResult | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("text/")) {
      toast.error("Please upload a plain text (.txt) file.");
      return;
    }
    const content = await file.text();
    setText(content);
    toast.success("File loaded");
  }

  async function handleAnalyze(e: React.FormEvent) {
    e.preventDefault();
    if (text.trim().length < 30) {
      toast.error("Please paste at least a few sentences.");
      return;
    }
    setLoading(true);
    setResult(null);
    try {
      const data = await apiFetch<DetectResult>("/api/detect", {
        method: "POST",
        body: JSON.stringify({ text, headline }),
      });
      setResult(data);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Analysis failed");
    } finally {
      setLoading(false);
    }
  }

  function highlight(content: string, phrases: string[]) {
    if (phrases.length === 0) return content;
    const escaped = phrases.filter(Boolean).map((p) => p.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
    if (escaped.length === 0) return content;
    const regex = new RegExp(`(${escaped.join("|")})`, "gi");
    const parts = content.split(regex);
    return parts.map((part, i) =>
      escaped.some((p) => new RegExp(`^${p}$`, "i").test(part)) ? (
        <mark key={i} className="rounded bg-rose-200/70 dark:bg-rose-500/30 px-0.5 text-rose-900 dark:text-rose-200">
          {part}
        </mark>
      ) : (
        <span key={i}>{part}</span>
      )
    );
  }

  return (
    <div className="grid gap-6 lg:grid-cols-5">
      <Card className="lg:col-span-2 h-fit">
        <div className="mb-4 flex items-center gap-2">
          <div className="rounded-lg bg-gradient-to-br from-indigo-500 to-violet-500 p-2 text-white">
            <ScanSearch className="h-4 w-4" />
          </div>
          <h2 className="font-semibold">Analyze an article</h2>
        </div>

        <form onSubmit={handleAnalyze} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-600 dark:text-slate-300">Headline (optional)</label>
            <input value={headline} onChange={(e) => setHeadline(e.target.value)} className="input-field" placeholder="Article headline" />
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300">Article text</label>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="flex items-center gap-1 text-xs font-medium text-indigo-500 hover:underline"
              >
                <Upload className="h-3.5 w-3.5" /> Upload .txt
              </button>
              <input ref={fileInputRef} type="file" accept=".txt,text/plain" className="hidden" onChange={handleFileUpload} />
            </div>
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              rows={12}
              className="input-field resize-none"
              placeholder="Paste the full article text here..."
            />
            <p className="mt-1 text-right text-xs text-slate-400">{text.length} characters</p>
          </div>

          <Button type="submit" disabled={loading} className="w-full">
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <ScanSearch className="h-4 w-4" />}
            {loading ? "Analyzing..." : "Analyze article"}
          </Button>
        </form>
      </Card>

      <div className="lg:col-span-3">
        <AnimatePresence mode="wait">
          {loading && (
            <motion.div key="loading" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <Card className="space-y-3">
                <Skeleton className="h-8 w-1/2" />
                <Skeleton className="h-24 w-full" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-5/6" />
              </Card>
            </motion.div>
          )}

          {!loading && result && (
            <motion.div key="result" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-6">
              <Card>
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <VerdictIcon verdict={result.verdict} />
                    <div>
                      <p className="text-sm text-slate-500 dark:text-slate-400">AI Verdict</p>
                      <Badge variant={result.verdict} className="mt-1 text-sm">{result.verdict.toUpperCase()}</Badge>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-slate-500 dark:text-slate-400">Confidence</p>
                    <p className="text-3xl font-bold gradient-text">{result.confidence}%</p>
                  </div>
                </div>

                <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-white/10">
                  <div
                    className={`h-full rounded-full ${
                      result.verdict === "fake" ? "bg-rose-500" : result.verdict === "real" ? "bg-emerald-500" : "bg-amber-500"
                    }`}
                    style={{ width: `${result.confidence}%` }}
                  />
                </div>
              </Card>

              <Card>
                <h3 className="mb-3 font-semibold">Why the AI reached this conclusion</h3>
                <p className="text-sm text-slate-600 dark:text-slate-300">{result.explanation}</p>
                <ul className="mt-4 space-y-2">
                  {result.reasons.map((r, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-slate-600 dark:text-slate-300">
                      <span className="mt-1.5 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-indigo-500" />
                      {r}
                    </li>
                  ))}
                </ul>
              </Card>

              {result.suspiciousPhrases.length > 0 && (
                <Card>
                  <h3 className="mb-3 font-semibold">Flagged text</h3>
                  <div className="rounded-xl bg-slate-50 dark:bg-white/5 p-4 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                    {highlight(text, result.suspiciousPhrases)}
                  </div>
                </Card>
              )}
            </motion.div>
          )}

          {!loading && !result && (
            <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <Card className="flex h-full min-h-[320px] flex-col items-center justify-center text-center">
                <ScanSearch className="h-8 w-8 text-indigo-400" />
                <p className="mt-3 font-medium">Analysis results will appear here</p>
                <p className="mt-1 max-w-sm text-sm text-slate-500 dark:text-slate-400">
                  Paste or upload an article and TruthLens will assess its credibility.
                </p>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

function VerdictIcon({ verdict }: { verdict: "fake" | "real" | "uncertain" }) {
  const cls = "h-9 w-9";
  if (verdict === "fake") return <XCircle className={`${cls} text-rose-500`} />;
  if (verdict === "real") return <CheckCircle2 className={`${cls} text-emerald-500`} />;
  return <HelpCircle className={`${cls} text-amber-500`} />;
}
