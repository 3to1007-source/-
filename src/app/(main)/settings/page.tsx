import { requireUser } from "@/lib/auth";
import { logoutAction } from "@/app/actions/auth";
import NotificationSetup from "@/components/NotificationSetup";

const ROLE_LABEL = { EXECUTIVE: "経営陣", STAFF: "担当者" };

export default async function SettingsPage() {
  const user = await requireUser();

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-lg font-bold text-slate-900">設定</h1>
      </div>

      <div className="rounded-xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
        <p className="text-sm text-slate-500">名前</p>
        <p className="font-medium text-slate-900">{user.name}</p>
        <p className="mt-3 text-sm text-slate-500">メールアドレス</p>
        <p className="font-medium text-slate-900">{user.email}</p>
        <p className="mt-3 text-sm text-slate-500">役割</p>
        <p className="font-medium text-slate-900">{ROLE_LABEL[user.role]}</p>
      </div>

      <NotificationSetup />

      <form action={logoutAction}>
        <button
          type="submit"
          className="w-full rounded-lg bg-white px-3 py-2.5 text-sm font-semibold text-red-500 ring-1 ring-slate-200 transition hover:bg-red-50"
        >
          ログアウト
        </button>
      </form>
    </div>
  );
}
