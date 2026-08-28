import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import EventForm from "@/components/EventForm";
import EventList from "@/components/EventList";

type SearchParams = { view?: string };

export default async function CalendarPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const user = await requireUser();
  const { view = "company" } = await searchParams;
  const scope: "company" | "personal" = view === "personal" ? "personal" : "company";

  const startWindow = new Date();
  startWindow.setDate(startWindow.getDate() - 1);

  const events = await prisma.event.findMany({
    where: {
      startAt: { gte: startWindow },
      ...(scope === "company"
        ? { visibility: "COMPANY" as const }
        : { visibility: "PERSONAL" as const, ownerId: user.userId }),
    },
    include: { owner: { select: { name: true } } },
    orderBy: { startAt: "asc" },
    take: 200,
  });

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-lg font-bold text-slate-900">カレンダー</h1>
        <p className="mt-0.5 text-sm text-slate-500">会社で共有する予定と、自分だけの予定を分けて管理できます。</p>
      </div>

      <div className="flex gap-2 text-xs">
        <Link
          href="/calendar?view=company"
          className={`rounded-full px-3 py-1 font-medium ${scope === "company" ? "bg-indigo-600 text-white" : "bg-white text-slate-500 ring-1 ring-slate-200"}`}
        >
          会社共有
        </Link>
        <Link
          href="/calendar?view=personal"
          className={`rounded-full px-3 py-1 font-medium ${scope === "personal" ? "bg-indigo-600 text-white" : "bg-white text-slate-500 ring-1 ring-slate-200"}`}
        >
          個人
        </Link>
      </div>

      <EventForm defaultVisibility={scope === "company" ? "COMPANY" : "PERSONAL"} />

      <EventList events={events} currentUserId={user.userId} />
    </div>
  );
}
