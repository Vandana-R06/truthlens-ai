import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import Analysis from "@/models/Analysis";
import { getAuthUser } from "@/lib/auth";

export async function GET(req: NextRequest) {
  const authUser = getAuthUser(req);
  if (!authUser) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });

  await connectDB();

  const userFilter = { user: authUser.userId };

  const [total, fake, real, uncertain, generated, detected, byDay] = await Promise.all([
    Analysis.countDocuments(userFilter),
    Analysis.countDocuments({ ...userFilter, verdict: "fake" }),
    Analysis.countDocuments({ ...userFilter, verdict: "real" }),
    Analysis.countDocuments({ ...userFilter, verdict: "uncertain" }),
    Analysis.countDocuments({ ...userFilter, type: "generated" }),
    Analysis.countDocuments({ ...userFilter, type: "detected" }),
    Analysis.aggregate([
      { $match: { user: new mongoose.Types.ObjectId(authUser.userId) } },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
          count: { $sum: 1 },
          avgConfidence: { $avg: "$confidence" },
        },
      },
      { $sort: { _id: 1 } },
      { $limit: 30 },
    ]),
  ]);

  return NextResponse.json({
    total,
    fake,
    real,
    uncertain,
    generated,
    detected,
    trend: byDay.map((d) => ({ date: d._id, count: d.count, avgConfidence: Math.round(d.avgConfidence || 0) })),
  });
}
