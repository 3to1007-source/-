import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import TodoForm from "@/components/TodoForm";
import TodoItem from "@/components/TodoItem";

type SearchParams = { view?: string };

export default async function TodosPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const user = await requireUser();
  const { view = "company" } = await searchParams;
  const scope: "company" | "personal" = view === "personal" ? "personal" : "company";

  const todos = await prisma.todo.findMany({
    where: scope === "company" ? { visibility: "COMPANY" } : { visibility: "PERSONAL", ownerId: user.userId },
    include: { owner: { select: { name: true } } },
    orderBy: [{ status: "asc" }, { dueDate: "asc" }, { createdAt: "desc" }],
    take: 200,
  });

  const active = todos.filter((t) => t.status !== "DONE");
  const done = todos.filter((t) => t.status === "DONE");

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-lg font-bold text-slate-900">TODOリスト</h1>
        <p className="mt-0.5 text-sm text-slate-500">会社で共有するタスクと、自分だけのタスクを分けて管理できます。</p>
      </div>

      <div className="flex gap-2 text-xs">
        <Link
          href="/todos?view=company"
          className={`rounded-full px-3 py-1 font-medium ${scope === "company" ? "bg-indigo-600 text-white" : "bg-white text-slate-500 ring-1 ring-slate-200"}`}
        >
          会社共有
        </Link>
        <Link
          href="/todos?view=personal"
          className={`rounded-full px-3 py-1 font-medium ${scope === "personal" ? "bg-indigo-600 text-white" : "bg-white text-slate-500 ring-1 ring-slate-200"}`}
        >
          個人
        </Link>
      </div>

      <TodoForm defaultVisibility={scope === "company" ? "COMPANY" : "PERSONAL"} />

      <div className="space-y-2">
        {active.length === 0 && done.length === 0 && (
          <p className="rounded-xl bg-white p-4 text-center text-sm text-slate-400 ring-1 ring-slate-200">
            TODOはまだありません。
          </p>
        )}
        {active.map((todo) => (
          <TodoItem key={todo.id} todo={todo} currentUserId={user.userId} />
        ))}
      </div>

      {done.length > 0 && (
        <div>
          <h3 className="mb-1.5 text-xs font-semibold text-slate-400">完了済み ({done.length})</h3>
          <div className="space-y-2">
            {done.map((todo) => (
              <TodoItem key={todo.id} todo={todo} currentUserId={user.userId} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
