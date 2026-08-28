import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { sendPushToUser } from "@/lib/push";

/**
 * Intended to be triggered periodically (e.g. every 15-30 minutes) by an
 * external scheduler such as Vercel Cron, hitting this endpoint with
 * `Authorization: Bearer <CRON_SECRET>`. Sends:
 *  - a reminder for todos due today that have not been reminded yet
 *  - a reminder for events starting within the next hour
 */
export async function GET(request: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (secret) {
    const auth = request.headers.get("authorization");
    if (auth !== `Bearer ${secret}`) {
      return NextResponse.json({ error: "unauthorized" }, { status: 401 });
    }
  }

  const now = new Date();
  const startOfToday = new Date(now);
  startOfToday.setHours(0, 0, 0, 0);
  const endOfToday = new Date(now);
  endOfToday.setHours(23, 59, 59, 999);
  const oneHourFromNow = new Date(now.getTime() + 60 * 60 * 1000);

  const dueTodos = await prisma.todo.findMany({
    where: {
      status: { not: "DONE" },
      dueDate: { gte: startOfToday, lte: endOfToday },
      reminderSentAt: null,
    },
  });

  const upcomingEvents = await prisma.event.findMany({
    where: {
      startAt: { gte: now, lte: oneHourFromNow },
      reminderSentAt: null,
    },
  });

  let sent = 0;

  for (const todo of dueTodos) {
    await sendPushToUser(todo.ownerId, {
      title: "本日期限のTODO",
      body: todo.title,
      url: "/todos",
    });
    await prisma.todo.update({ where: { id: todo.id }, data: { reminderSentAt: now } });
    sent += 1;
  }

  for (const event of upcomingEvents) {
    await sendPushToUser(event.ownerId, {
      title: "まもなく予定があります",
      body: `${event.title} (${event.startAt.toLocaleTimeString("ja-JP", { hour: "2-digit", minute: "2-digit" })}〜)`,
      url: "/calendar",
    });
    await prisma.event.update({ where: { id: event.id }, data: { reminderSentAt: now } });
    sent += 1;
  }

  return NextResponse.json({ ok: true, sent });
}
