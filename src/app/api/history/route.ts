import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import Analysis from "@/models/Analysis";
import { getAuthUser } from "@/lib/auth";

export async function GET(req: NextRequest) {
  const authUser = getAuthUser(req);
  if (!authUser) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q")?.trim();
  const type = searchParams.get("type"); // "generated" | "detected"
  const verdict = searchParams.get("verdict"); // "fake" | "real" | "uncertain"
  const category = searchParams.get("category");
  const bookmarked = searchParams.get("bookmarked");
  const page = Math.max(1, Number(searchParams.get("page")) || 1);
  const pageSize = Math.min(50, Number(searchParams.get("pageSize")) || 10);

  await connectDB();

  const filter: Record<string, unknown> = { user: authUser.userId };
  if (type) filter.type = type;
  if (verdict) filter.verdict = verdict;
  if (category) filter.category = category;
  if (bookmarked === "true") filter.bookmarked = true;
  if (q) filter.$or = [{ headline: { $regex: q, $options: "i" } }, { content: { $regex: q, $options: "i" } }];

  const [items, total] = await Promise.all([
    Analysis.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * pageSize)
      .limit(pageSize)
      .lean(),
    Analysis.countDocuments(filter),
  ]);

  return NextResponse.json({ items, total, page, pageSize });
}
