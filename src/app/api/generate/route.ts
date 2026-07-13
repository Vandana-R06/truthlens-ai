import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { connectDB } from "@/lib/db";
import Analysis from "@/models/Analysis";
import { getAuthUser } from "@/lib/auth";
import { generateArticle, EDUCATIONAL_DISCLAIMER } from "@/lib/ai";
import { rateLimit, getClientKey } from "@/lib/rateLimit";

const GenerateSchema = z.object({
  topic: z.string().min(3).max(200),
  category: z.string().min(2).max(60),
  tone: z.string().min(2).max(60),
  length: z.enum(["short", "medium", "long"]),
});

export async function POST(req: NextRequest) {
  const authUser = getAuthUser(req);
  if (!authUser) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  const { allowed, retryAfterMs } = rateLimit(`generate:${authUser.userId}`, {
    limit: 12,
    windowMs: 60_000,
  });
  if (!allowed) {
    return NextResponse.json(
      { error: "Rate limit exceeded. Please wait a moment before generating again." },
      { status: 429, headers: { "Retry-After": String(Math.ceil((retryAfterMs || 5000) / 1000)) } }
    );
  }

  const body = await req.json().catch(() => null);
  const parsed = GenerateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.errors[0]?.message || "Invalid input" }, { status: 400 });
  }

  try {
    const { headline, article } = await generateArticle(parsed.data);

    await connectDB();
    const doc = await Analysis.create({
      user: authUser.userId,
      type: "generated",
      headline,
      content: article,
      category: parsed.data.category,
      tone: parsed.data.tone,
      length: parsed.data.length,
      verdict: null,
      confidence: 0,
      reasons: [],
      suspiciousPhrases: [],
      explanation: "",
    });

    return NextResponse.json({
      id: doc._id,
      headline,
      article,
      disclaimer: EDUCATIONAL_DISCLAIMER,
      createdAt: doc.createdAt,
    });
  } catch (err) {
    console.error("Generate error:", err);
    return NextResponse.json({ error: "Failed to generate article. Please try again." }, { status: 500 });
  }
}
