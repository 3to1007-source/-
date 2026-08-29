import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import MemoForm from "@/components/MemoForm";
import MemoCard from "@/components/MemoCard";

type SearchParams = { scope?: string; category?: string };

export default async function KnowledgePage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const user = await requireUser();
  const { scope = "all", category = "all" } = await searchParams;

  const memos = await prisma.memo.findMany({
    where: {
      ...(scope === "mine" ? { authorId: user.userId } : {}),
      ...(category === "NOTE" || category === "MEETING_IDEA" ? { category } : {}),
    },
    include: { author: { select: { name: true } } },
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  const filterLink = (nextScope: string, nextCategory: string) =>
    `/knowledge?scope=${nextScope}&category=${nextCategory}`;

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-lg font-bold text-slate-900">ナレッジ・メモ</h1>
        <p className="mt-0.5 text-sm text-slate-500">
          経営陣・担当者それぞれが気づいたことを自由に記録し、みんなのナレッジとして蓄積します。
        </p>
      </div>

      <MemoForm />

      <div className="flex flex-wrap gap-2 text-xs">
        <Link
          href={filterLink("all", category)}
          className={`rounded-full px-3 py-1 font-medium ${scope === "all" ? "bg-indigo-600 text-white" : "bg-white text-slate-500 ring-1 ring-slate-200"}`}
        >
          全員
        </Link>
        <Link
          href={filterLink("mine", category)}
          className={`rounded-full px-3 py-1 font-medium ${scope === "mine" ? "bg-indigo-600 text-white" : "bg-white text-slate-500 ring-1 ring-slate-200"}`}
        >
          自分のみ
        </Link>
        <span className="mx-1 self-center text-slate-300">|</span>
        <Link
          href={filterLink(scope, "all")}
          className={`rounded-full px-3 py-1 font-medium ${category === "all" ? "bg-indigo-600 text-white" : "bg-white text-slate-500 ring-1 ring-slate-200"}`}
        >
          すべて
        </Link>
        <Link
          href={filterLink(scope, "NOTE")}
          className={`rounded-full px-3 py-1 font-medium ${category === "NOTE" ? "bg-indigo-600 text-white" : "bg-white text-slate-500 ring-1 ring-slate-200"}`}
        >
          メモ
        </Link>
        <Link
          href={filterLink(scope, "MEETING_IDEA")}
          className={`rounded-full px-3 py-1 font-medium ${category === "MEETING_IDEA" ? "bg-indigo-600 text-white" : "bg-white text-slate-500 ring-1 ring-slate-200"}`}
        >
          議題アイデア
        </Link>
      </div>

      <div className="space-y-3">
        {memos.length === 0 && (
          <p className="rounded-xl bg-white p-4 text-center text-sm text-slate-400 ring-1 ring-slate-200">
            まだ投稿がありません。最初のメモを書いてみましょう。
          </p>
        )}
        {memos.map((memo) => (
          <MemoCard key={memo.id} memo={memo} isOwner={memo.authorId === user.userId} />
        ))}
      </div>
    </div>
  );
}
