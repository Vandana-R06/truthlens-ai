"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  ShieldCheck,
  Sparkles,
  ScanSearch,
  BarChart3,
  BookOpenCheck,
  ArrowRight,
  Github,
} from "lucide-react";
import { Button, Card } from "@/components/ui/primitives";

const FEATURES = [
  {
    icon: Sparkles,
    title: "AI Article Generator",
    desc: "Generate clearly-labeled example misinformation to study the techniques real fake news uses — headlines, emotional hooks, and vague sourcing.",
  },
  {
    icon: ScanSearch,
    title: "Fake News Detector",
    desc: "Paste any article and get an AI verdict with a confidence score, flagged phrases, and a plain-English explanation of the reasoning.",
  },
  {
    icon: BarChart3,
    title: "Analytics Dashboard",
    desc: "Track your analysis history, fake-vs-real ratios, and confidence trends over time with beautiful live charts.",
  },
  {
    icon: BookOpenCheck,
    title: "Media Literacy Focus",
    desc: "Every generated article carries educational disclaimers so the tool builds critical thinking, never misinformation.",
  },
];

const STEPS = [
  { n: "01", title: "Create an account", desc: "Sign up in seconds with email or Google." },
  { n: "02", title: "Generate or paste an article", desc: "Try the generator, or drop in a real article to test." },
  { n: "03", title: "Get an instant AI verdict", desc: "See confidence scores, red flags, and a clear explanation." },
];

export default function LandingPage() {
  return (
    <main className="relative min-h-screen overflow-hidden bg-white dark:bg-[#05060f] text-slate-900 dark:text-white">
      <div className="absolute inset-0 bg-aurora pointer-events-none" />
      <div className="absolute inset-0 bg-grid-slate bg-[size:48px_48px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_60%,transparent_100%)] pointer-events-none opacity-40" />

      <Nav />

      {/* Hero */}
      <section className="relative mx-auto max-w-6xl px-6 pt-24 pb-20 text-center">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mx-auto mb-6 inline-flex items-center gap-2 rounded-full glass px-4 py-1.5 text-xs font-medium text-indigo-600 dark:text-indigo-300"
        >
          <ShieldCheck className="h-3.5 w-3.5" />
          Built for education & media literacy — not for spreading misinformation
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.1 }}
          className="mx-auto max-w-3xl text-4xl font-bold leading-tight tracking-tight sm:text-6xl"
        >
          See through misinformation with{" "}
          <span className="gradient-text">TruthLens AI</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.2 }}
          className="mx-auto mt-6 max-w-2xl text-lg text-slate-600 dark:text-slate-300"
        >
          An AI-powered training ground for spotting fake news: generate labeled
          educational examples, detect misinformation patterns in real articles,
          and understand exactly why the AI reached its conclusion.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.3 }}
          className="mt-10 flex flex-wrap items-center justify-center gap-4"
        >
          <Link href="/register">
            <Button className="text-base px-6 py-3">
              Get started free <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
          <Link href="/about">
            <Button variant="secondary" className="text-base px-6 py-3">
              Learn how it works
            </Button>
          </Link>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.4 }}
          className="mt-16 animate-float"
        >
          <Card className="mx-auto max-w-3xl text-left">
            <div className="flex items-center justify-between mb-4">
              <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">Live Detector Preview</p>
              <span className="rounded-full bg-rose-100 dark:bg-rose-500/15 px-3 py-1 text-xs font-semibold text-rose-600 dark:text-rose-300">
                87% likely FAKE
              </span>
            </div>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              &ldquo;Scientists say this one weird trick changes everything — and
              officials don&rsquo;t want you to know...&rdquo;
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <span className="rounded-lg bg-rose-50 dark:bg-rose-500/10 px-2.5 py-1 text-xs text-rose-600 dark:text-rose-300">unnamed sources</span>
              <span className="rounded-lg bg-rose-50 dark:bg-rose-500/10 px-2.5 py-1 text-xs text-rose-600 dark:text-rose-300">emotional language</span>
              <span className="rounded-lg bg-rose-50 dark:bg-rose-500/10 px-2.5 py-1 text-xs text-rose-600 dark:text-rose-300">no verifiable data</span>
            </div>
          </Card>
        </motion.div>
      </section>

      {/* Features */}
      <section className="relative mx-auto max-w-6xl px-6 py-20">
        <div className="text-center mb-14">
          <h2 className="text-3xl font-bold sm:text-4xl">Everything you need to fight misinformation</h2>
          <p className="mt-3 text-slate-600 dark:text-slate-300">A complete AI-powered learning toolkit, wrapped in a premium interface.</p>
        </div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.08 }}
            >
              <Card className="h-full hover:-translate-y-1 transition-transform">
                <div className="mb-4 inline-flex rounded-xl bg-gradient-to-br from-indigo-500 to-violet-500 p-3 text-white shadow-lg shadow-indigo-500/30">
                  <f.icon className="h-5 w-5" />
                </div>
                <h3 className="font-semibold text-lg">{f.title}</h3>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{f.desc}</p>
              </Card>
            </motion.div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="relative mx-auto max-w-5xl px-6 py-20">
        <div className="text-center mb-14">
          <h2 className="text-3xl font-bold sm:text-4xl">How it works</h2>
        </div>
        <div className="grid gap-8 sm:grid-cols-3">
          {STEPS.map((s, i) => (
            <motion.div
              key={s.n}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
              className="relative"
            >
              <div className="text-5xl font-black gradient-text opacity-40">{s.n}</div>
              <h3 className="mt-2 font-semibold text-lg">{s.title}</h3>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{s.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Disclaimer banner */}
      <section className="relative mx-auto max-w-4xl px-6 pb-20">
        <Card className="border-amber-300/40 bg-amber-50/60 dark:bg-amber-500/10 text-center">
          <p className="text-sm text-amber-800 dark:text-amber-200">
            <strong>Educational use only:</strong> All AI-generated articles are fictional
            training examples for media literacy. TruthLens AI must never be used to
            create or distribute real misinformation.
          </p>
        </Card>
      </section>

      {/* CTA */}
      <section className="relative mx-auto max-w-4xl px-6 pb-28 text-center">
        <Card className="bg-gradient-to-br from-indigo-600 to-violet-600 text-white border-none">
          <h3 className="text-2xl font-bold">Ready to sharpen your media literacy?</h3>
          <p className="mt-2 text-indigo-100">Join for free — no credit card required.</p>
          <Link href="/register" className="mt-6 inline-block">
            <Button variant="secondary" className="bg-white text-indigo-700 hover:bg-indigo-50">
              Create your account <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </Card>
      </section>

      <Footer />
    </main>
  );
}

function Nav() {
  return (
    <header className="relative z-10 mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
      <Link href="/" className="flex items-center gap-2 font-bold text-lg">
        <div className="rounded-lg bg-gradient-to-br from-indigo-500 to-violet-500 p-1.5 text-white">
          <ShieldCheck className="h-5 w-5" />
        </div>
        TruthLens <span className="gradient-text">AI</span>
      </Link>
      <nav className="hidden items-center gap-8 text-sm font-medium text-slate-600 dark:text-slate-300 sm:flex">
        <Link href="/about" className="hover:text-indigo-500 transition">About</Link>
        <a href="#features" className="hover:text-indigo-500 transition">Features</a>
      </nav>
      <div className="flex items-center gap-3">
        <Link href="/login">
          <Button variant="ghost">Sign in</Button>
        </Link>
        <Link href="/register">
          <Button>Get started</Button>
        </Link>
      </div>
    </header>
  );
}

function Footer() {
  return (
    <footer className="relative border-t border-slate-200 dark:border-white/10 py-10">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-6 text-sm text-slate-500 dark:text-slate-400 sm:flex-row">
        <p>&copy; {new Date().getFullYear()} TruthLens AI. For educational use only.</p>
        <a href="https://github.com" target="_blank" rel="noreferrer" className="flex items-center gap-1.5 hover:text-indigo-500">
          <Github className="h-4 w-4" /> Source
        </a>
      </div>
    </footer>
  );
}
