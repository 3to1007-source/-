import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import AgendaGenerator from "@/components/AgendaGenerator";
import { toDateInputValue } from "@/lib/date";

export default async function MeetingPage() {
  await requireUser();

  const to = new Date();
  const from = new Date();
  from.setDate(from.getDate() - 30);

  const ideas = await prisma.memo.findMany({
    where: { category: "MEETING_IDEA", createdAt: { gte: from } },
    include: { author: { select: { name: true } } },
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-lg font-bold text-slate-900">会議準備</h1>
        <p className="mt-0.5 text-sm text-slate-500">
          「ナレッジ」で投稿された議題アイデアを集めて、会議で使う資料のドラフトを作成します。
        </p>
      </div>

      <AgendaGenerator defaultFrom={toDateInputValue(from)} defaultTo={toDateInputValue(to)} />

      <div>
        <h2 className="mb-2 text-sm font-semibold text-slate-700">直近30日の議題アイデア ({ideas.length}件)</h2>
        <div className="space-y-2">
          {ideas.length === 0 && (
            <p className="rounded-xl bg-white p-4 text-center text-sm text-slate-400 ring-1 ring-slate-200">
              まだ議題アイデアがありません。「ナレッジ」タブから投稿してみましょう。
            </p>
          )}
          {ideas.map((idea) => (
            <div key={idea.id} className="rounded-xl bg-white p-3 shadow-sm ring-1 ring-slate-200">
              <p className="font-medium text-slate-900">{idea.title}</p>
              <p className="mt-1 line-clamp-2 text-xs text-slate-500">{idea.body}</p>
              <p className="mt-1 text-[11px] text-slate-400">
                {idea.author.name} ・ {idea.createdAt.toLocaleDateString("ja-JP")}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
