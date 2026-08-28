import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { generateAgendaDraft } from "@/lib/agenda-summary";

export async function POST(request: NextRequest) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const body = (await request.json().catch(() => ({}))) as { from?: string; to?: string };
  const from = body.from ? new Date(body.from) : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  const to = body.to ? new Date(body.to) : new Date();
  to.setHours(23, 59, 59, 999);

  const memos = await prisma.memo.findMany({
    where: {
      category: "MEETING_IDEA",
      createdAt: { gte: from, lte: to },
    },
    include: { author: { select: { name: true } } },
    orderBy: { createdAt: "asc" },
    take: 100,
  });

  if (memos.length === 0) {
    return NextResponse.json({ error: "対象期間に議題アイデアが見つかりませんでした" }, { status: 400 });
  }

  const draft = await generateAgendaDraft(
    memos.map((m) => ({
      title: m.title,
      body: m.body,
      tags: m.tags,
      authorName: m.author.name,
      createdAt: m.createdAt,
    }))
  );

  return NextResponse.json({ draft, count: memos.length });
}
