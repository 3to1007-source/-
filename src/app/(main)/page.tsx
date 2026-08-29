import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import { formatDateHeading, formatTimeRange } from "@/lib/date";

export default async function HomePage() {
  const user = await requireUser();
  const now = new Date();

  const [upcomingEvents, myTodos, recentMemos] = await Promise.all([
    prisma.event.findMany({
      where: {
        startAt: { gte: now },
        OR: [{ visibility: "COMPANY" }, { ownerId: user.userId }],
      },
      orderBy: { startAt: "asc" },
      take: 5,
      include: { owner: { select: { name: true } } },
    }),
    prisma.todo.findMany({
      where: { ownerId: user.userId, status: { not: "DONE" } },
      orderBy: [{ dueDate: "asc" }, { createdAt: "desc" }],
      take: 5,
    }),
    prisma.memo.findMany({
      orderBy: { createdAt: "desc" },
      take: 5,
      include: { author: { select: { name: true } } },
    }),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm text-slate-500">おかえりなさい</p>
        <h1 className="text-xl font-bold text-slate-900">{user.name}さん</h1>
      </div>

      <section>
        <div className="mb-2 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-700">直近の予定</h2>
          <Link href="/calendar" className="text-xs font-medium text-indigo-600">
            すべて見る
          </Link>
        </div>
        <div className="space-y-2">
          {upcomingEvents.length === 0 && (
            <p className="rounded-xl bg-white p-4 text-center text-sm text-slate-400 ring-1 ring-slate-200">
              予定はありません。
            </p>
          )}
          {upcomingEvents.map((event) => (
            <div key={event.id} className="rounded-xl bg-white p-3 shadow-sm ring-1 ring-slate-200">
              <p className="text-xs font-medium text-indigo-600">
                {formatDateHeading(event.startAt)} {formatTimeRange(event.startAt, event.endAt)}
              </p>
              <p className="mt-0.5 font-medium text-slate-900">{event.title}</p>
            </div>
          ))}
        </div>
      </section>

      <section>
        <div className="mb-2 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-700">自分のTODO</h2>
          <Link href="/todos?view=personal" className="text-xs font-medium text-indigo-600">
            すべて見る
          </Link>
        </div>
        <div className="space-y-2">
          {myTodos.length === 0 && (
            <p className="rounded-xl bg-white p-4 text-center text-sm text-slate-400 ring-1 ring-slate-200">
              未完了のTODOはありません。
            </p>
          )}
          {myTodos.map((todo) => (
            <div key={todo.id} className="flex items-center justify-between rounded-xl bg-white p-3 shadow-sm ring-1 ring-slate-200">
              <p className="truncate text-sm font-medium text-slate-900">{todo.title}</p>
              {todo.dueDate && (
                <span className="shrink-0 text-xs text-slate-400">
                  {todo.dueDate.toLocaleDateString("ja-JP", { month: "numeric", day: "numeric" })}
                </span>
              )}
            </div>
          ))}
        </div>
      </section>

      <section>
        <div className="mb-2 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-700">最新のナレッジ</h2>
          <Link href="/knowledge" className="text-xs font-medium text-indigo-600">
            すべて見る
          </Link>
        </div>
        <div className="space-y-2">
          {recentMemos.length === 0 && (
            <p className="rounded-xl bg-white p-4 text-center text-sm text-slate-400 ring-1 ring-slate-200">
              まだ投稿がありません。
            </p>
          )}
          {recentMemos.map((memo) => (
            <div key={memo.id} className="rounded-xl bg-white p-3 shadow-sm ring-1 ring-slate-200">
              <p className="truncate font-medium text-slate-900">{memo.title}</p>
              <p className="mt-0.5 line-clamp-2 text-xs text-slate-500">{memo.body}</p>
              <p className="mt-1 text-[11px] text-slate-400">{memo.author.name}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
