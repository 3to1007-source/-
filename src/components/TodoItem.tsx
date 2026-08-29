import { toggleTodoAction, deleteTodoAction } from "@/app/actions/todo";

type Todo = {
  id: string;
  title: string;
  detail: string;
  status: "TODO" | "IN_PROGRESS" | "DONE";
  dueDate: Date | null;
  visibility: "COMPANY" | "PERSONAL";
  ownerId: string;
  owner: { name: string };
};

export default function TodoItem({ todo, currentUserId }: { todo: Todo; currentUserId: string }) {
  const isOwner = todo.ownerId === currentUserId;
  const isDone = todo.status === "DONE";
  const toggleDone = toggleTodoAction.bind(null, todo.id, isDone ? "TODO" : "DONE");
  const removeTodo = deleteTodoAction.bind(null, todo.id);

  const overdue = todo.dueDate && !isDone && todo.dueDate < new Date(new Date().toDateString());

  return (
    <div className="flex items-start gap-3 rounded-xl bg-white p-3 shadow-sm ring-1 ring-slate-200">
      <form action={toggleDone}>
        <button
          type="submit"
          disabled={!isOwner}
          aria-label={isDone ? "未完了に戻す" : "完了にする"}
          className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 text-[10px] font-bold transition ${
            isDone ? "border-emerald-500 bg-emerald-500 text-white" : "border-slate-300 text-transparent"
          }`}
        >
          ✓
        </button>
      </form>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <p className={`truncate font-medium ${isDone ? "text-slate-400 line-through" : "text-slate-900"}`}>{todo.title}</p>
          <span
            className={`shrink-0 rounded-full px-1.5 py-0.5 text-[10px] font-medium ${
              todo.visibility === "COMPANY" ? "bg-emerald-100 text-emerald-700" : "bg-slate-100 text-slate-600"
            }`}
          >
            {todo.visibility === "COMPANY" ? "共有" : "個人"}
          </span>
        </div>
        {todo.detail && <p className="mt-0.5 whitespace-pre-wrap text-xs text-slate-500">{todo.detail}</p>}
        <div className="mt-1 flex items-center gap-2 text-[11px] text-slate-400">
          <span>{todo.owner.name}</span>
          {todo.dueDate && (
            <span className={overdue ? "font-medium text-red-500" : ""}>
              期限: {todo.dueDate.toLocaleDateString("ja-JP", { month: "numeric", day: "numeric" })}
            </span>
          )}
        </div>
      </div>
      {isOwner && (
        <form action={removeTodo}>
          <button type="submit" className="shrink-0 text-xs text-slate-400 hover:text-red-500">
            削除
          </button>
        </form>
      )}
    </div>
  );
}
