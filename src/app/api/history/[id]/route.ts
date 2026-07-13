import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import Analysis from "@/models/Analysis";
import { getAuthUser } from "@/lib/auth";

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  const authUser = getAuthUser(req);
  if (!authUser) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });

  await connectDB();
  const doc = await Analysis.findOneAndDelete({ _id: params.id, user: authUser.userId });
  if (!doc) return NextResponse.json({ error: "Not found" }, { status: 404 });

  return NextResponse.json({ ok: true });
}

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const authUser = getAuthUser(req);
  if (!authUser) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });

  const body = await req.json().catch(() => ({}));

  await connectDB();
  const doc = await Analysis.findOneAndUpdate(
    { _id: params.id, user: authUser.userId },
    { $set: { bookmarked: Boolean(body.bookmarked) } },
    { new: true }
  );
  if (!doc) return NextResponse.json({ error: "Not found" }, { status: 404 });

  return NextResponse.json({ item: doc });
}
