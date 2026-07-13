import Link from "next/link";
import { ShieldCheck, Sparkles, ScanSearch, Scale } from "lucide-react";
import { Card, Button } from "@/components/ui/primitives";

export default function AboutPage() {
  return (
    <main className="relative min-h-screen bg-white dark:bg-[#05060f] text-slate-900 dark:text-white">
      <div className="absolute inset-0 bg-aurora pointer-events-none" />
      <header className="relative mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
        <Link href="/" className="flex items-center gap-2 font-bold text-lg">
          <div className="rounded-lg bg-gradient-to-br from-indigo-500 to-violet-500 p-1.5 text-white">
            <ShieldCheck className="h-5 w-5" />
          </div>
          TruthLens <span className="gradient-text">AI</span>
        </Link>
        <Link href="/login"><Button variant="secondary">Sign in</Button></Link>
      </header>

      <section className="relative mx-auto max-w-3xl px-6 py-16">
        <h1 className="text-4xl font-bold">About TruthLens AI</h1>
        <p className="mt-4 text-slate-600 dark:text-slate-300">
          TruthLens AI is a media-literacy education platform. It teaches people
          to recognize the techniques behind misinformation by pairing two AI
          tools: a labeled example generator and a credibility detector.
        </p>

        <div className="mt-10 grid gap-6 sm:grid-cols-2">
          <Card>
            <Sparkles className="h-6 w-6 text-indigo-500" />
            <h3 className="mt-3 font-semibold">Why we generate examples</h3>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
              Seeing exactly how sensational headlines, vague sourcing, and emotional
              language are constructed helps people recognize those patterns "in the wild."
              Every generated piece is clearly labeled fictional and carries an educational disclaimer.
            </p>
          </Card>
          <Card>
            <ScanSearch className="h-6 w-6 text-indigo-500" />
            <h3 className="mt-3 font-semibold">How detection works</h3>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
              The detector analyzes language patterns, sourcing signals, and
              structural cues associated with misinformation, then explains its
              reasoning in plain English so you build the skill yourself — the AI
              is a tutor, not an oracle.
            </p>
          </Card>
        </div>

        <Card className="mt-10 border-amber-300/40 bg-amber-50/60 dark:bg-amber-500/10">
          <div className="flex items-start gap-3">
            <Scale className="mt-1 h-5 w-5 flex-shrink-0 text-amber-600 dark:text-amber-300" />
            <div>
              <h3 className="font-semibold text-amber-800 dark:text-amber-200">Responsible use policy</h3>
              <p className="mt-2 text-sm text-amber-800 dark:text-amber-200">
                Generated articles are fictional training material only. They must
                never be published, shared as real news, or used to deceive anyone.
                Detection results are AI estimates, not a substitute for professional
                fact-checking — always verify important claims with trusted, primary sources.
              </p>
            </div>
          </div>
        </Card>

        <div className="mt-10 text-center">
          <Link href="/register"><Button className="px-6 py-3">Start learning for free</Button></Link>
        </div>
      </section>
    </main>
  );
}
