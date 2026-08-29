"use client";

import { useActionState, useRef, useEffect } from "react";
import { createMemoAction } from "@/app/actions/memo";

export default function MemoForm() {
  const [state, formAction, pending] = useActionState(createMemoAction, undefined);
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
      <div>
        <input
          name="title"
          placeholder="タイトル(例:新規顧客対応について)"
          required
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
        />
      </div>
      <div>
        <textarea
          name="body"
          placeholder="思ったこと・気づき・共有したいことを自由に書いてください"
          required
          rows={4}
          className="w-full resize-none rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
        />
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <select
          name="category"
          defaultValue="NOTE"
          className="rounded-lg border border-slate-300 px-2 py-1.5 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
        >
          <option value="NOTE">通常メモ</option>
          <option value="MEETING_IDEA">議題アイデア</option>
        </select>
        <input
          name="tags"
          placeholder="タグ(カンマ区切り)"
          className="min-w-0 flex-1 rounded-lg border border-slate-300 px-3 py-1.5 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
        />
      </div>

      {state?.error && <p className="text-sm text-red-600">{state.error}</p>}

      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-lg bg-indigo-600 px-3 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-60"
      >
        {pending ? "投稿中..." : "投稿する"}
      </button>
    </form>
  );
}
