import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { connectDB } from "@/lib/db";
import Analysis from "@/models/Analysis";
import { getAuthUser } from "@/lib/auth";
import { detectArticle } from "@/lib/ai";
import { rateLimit, getClientKey } from "@/lib/rateLimit";

const DetectSchema = z.object({
  text: z.string().min(30, "Please paste at least a few sentences of article text.").max(20000),
  headline: z.string().max(300).optional(),
  category: z.string().max(60).optional(),
});

export async function POST(req: NextRequest) {
  const authUser = getAuthUser(req);
  if (!authUser) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  const { allowed, retryAfterMs } = rateLimit(`detect:${authUser.userId}`, {
    limit: 20,
    windowMs: 60_000,
  });
  if (!allowed) {
    return NextResponse.json(
      { error: "Rate limit exceeded. Please wait a moment before analyzing again." },
      { status: 429, headers: { "Retry-After": String(Math.ceil((retryAfterMs || 5000) / 1000)) } }
    );
  }

  const body = await req.json().catch(() => null);
  const parsed = DetectSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.errors[0]?.message || "Invalid input" }, { status: 400 });
  }

  try {
    const result = await detectArticle(parsed.data.text);

    await connectDB();
    const doc = await Analysis.create({
      user: authUser.userId,
      type: "detected",
      headline: parsed.data.headline || parsed.data.text.slice(0, 80),
      content: parsed.data.text,
      category: parsed.data.category || "General",
      verdict: result.verdict,
      confidence: result.confidence,
      reasons: result.reasons,
      suspiciousPhrases: result.suspiciousPhrases,
      explanation: result.explanation,
    });

    return NextResponse.json({ id: doc._id, ...result, createdAt: doc.createdAt });
  } catch (err) {
    console.error("Detect error:", err);
    return NextResponse.json({ error: "Failed to analyze article. Please try again." }, { status: 500 });
  }
}
