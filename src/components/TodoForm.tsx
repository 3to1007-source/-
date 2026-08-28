"use client";

import { useActionState, useRef, useEffect } from "react";
import { createTodoAction } from "@/app/actions/todo";

export default function TodoForm({ defaultVisibility }: { defaultVisibility: "COMPANY" | "PERSONAL" }) {
  const [state, formAction, pending] = useActionState(createTodoAction, undefined);
  const formRef = useRef<HTMLFormElement>(null);
  const prevPending = useRef(pending);

  useEffect(() => {
    if (prevPending.current && !pending && !state?.error) {
      formRef.current?.reset();
    }
    prevPending.current = pending;
  }, [pending, state]);

  return (
    <form ref={formRef} action={formAction} className="space-y-3 rounded-xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
      <input
        name="title"
        placeholder="やること"
        required
        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
      />
      <textarea
        name="detail"
        placeholder="詳細(任意)"
        rows={2}
        className="w-full resize-none rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
      />
      <div className="grid grid-cols-2 gap-2 items-end">
        <div>
          <label className="text-xs text-slate-500">期限(任意)</label>
          <input
            type="date"
            name="dueDate"
            className="mt-0.5 w-full rounded-lg border border-slate-300 px-2 py-1.5 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
          />
        </div>
        <div className="flex items-center gap-3 pb-1.5">
          <label className="flex items-center gap-1.5 text-sm text-slate-700">
            <input type="radio" name="visibility" value="PERSONAL" defaultChecked={defaultVisibility === "PERSONAL"} />
            個人
          </label>
          <label className="flex items-center gap-1.5 text-sm text-slate-700">
            <input type="radio" name="visibility" value="COMPANY" defaultChecked={defaultVisibility === "COMPANY"} />
            共有
          </label>
        </div>
      </div>

      {state?.error && <p className="text-sm text-red-600">{state.error}</p>}

      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-lg bg-indigo-600 px-3 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-60"
      >
        {pending ? "追加中..." : "TODOを追加"}
      </button>
    </form>
  );
}
