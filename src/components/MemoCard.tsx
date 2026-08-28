import { deleteMemoAction } from "@/app/actions/memo";

type Memo = {
  id: string;
  title: string;
  body: string;
  category: "NOTE" | "MEETING_IDEA";
  tags: string;
  createdAt: Date;
  author: { name: string };
};

const CATEGORY_LABEL: Record<Memo["category"], string> = {
  NOTE: "メモ",
  MEETING_IDEA: "議題アイデア",
};

const CATEGORY_STYLE: Record<Memo["category"], string> = {
  NOTE: "bg-slate-100 text-slate-600",
  MEETING_IDEA: "bg-amber-100 text-amber-700",
};

export default function MemoCard({ memo, isOwner }: { memo: Memo; isOwner: boolean }) {
  const tags = memo.tags.split(",").filter(Boolean);
  const deleteWithId = deleteMemoAction.bind(null, memo.id);

  return (
    <article className="rounded-xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
      <div className="flex items-start justify-between gap-2">
        <div>
          <span className={`inline-block rounded-full px-2 py-0.5 text-[11px] font-medium ${CATEGORY_STYLE[memo.category]}`}>
            {CATEGORY_LABEL[memo.category]}
          </span>
          <h3 className="mt-1.5 font-semibold text-slate-900">{memo.title}</h3>
        </div>
        {isOwner && (
          <form action={deleteWithId}>
            <button type="submit" className="shrink-0 text-xs text-slate-400 hover:text-red-500">
              削除
            </button>
          </form>
        )}
      </div>
      <p className="mt-2 whitespace-pre-wrap text-sm text-slate-700">{memo.body}</p>
      {tags.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1.5">
          {tags.map((tag) => (
            <span key={tag} className="rounded-full bg-indigo-50 px-2 py-0.5 text-[11px] text-indigo-600">
              #{tag}
            </span>
          ))}
        </div>
      )}
      <p className="mt-2 text-xs text-slate-400">
        {memo.author.name} ・ {memo.createdAt.toLocaleString("ja-JP", { month: "numeric", day: "numeric", hour: "2-digit", minute: "2-digit" })}
      </p>
    </article>
  );
}
