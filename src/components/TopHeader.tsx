import Link from "next/link";
import { logoutAction } from "@/app/actions/auth";
import type { SessionPayload } from "@/lib/session";

const ROLE_LABEL: Record<SessionPayload["role"], string> = {
  EXECUTIVE: "経営陣",
  STAFF: "担当者",
};

export default function TopHeader({ user }: { user: SessionPayload }) {
  return (
    <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-lg items-center justify-between px-4 py-3">
        <Link href="/" className="text-base font-bold text-slate-900">
          ナレッジHub
        </Link>
        <div className="flex items-center gap-3">
          <Link href="/settings" className="flex items-center gap-2 text-sm text-slate-600">
            <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-xs font-medium text-indigo-600">
              {ROLE_LABEL[user.role]}
            </span>
            <span className="max-w-[7rem] truncate">{user.name}</span>
          </Link>
          <form action={logoutAction}>
            <button
              type="submit"
              className="rounded-md px-2 py-1 text-xs font-medium text-slate-400 hover:bg-slate-100 hover:text-slate-600"
            >
              ログアウト
            </button>
          </form>
        </div>
      </div>
    </header>
  );
}
