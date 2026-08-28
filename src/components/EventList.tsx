import { deleteEventAction } from "@/app/actions/event";
import { groupByDate, formatDateHeading, formatTimeRange } from "@/lib/date";

type EventItem = {
  id: string;
  title: string;
  description: string;
  startAt: Date;
  endAt: Date;
  visibility: "COMPANY" | "PERSONAL";
  ownerId: string;
  owner: { name: string };
};

export default function EventList({ events, currentUserId }: { events: EventItem[]; currentUserId: string }) {
  if (events.length === 0) {
    return (
      <p className="rounded-xl bg-white p-4 text-center text-sm text-slate-400 ring-1 ring-slate-200">
        予定はまだありません。
      </p>
    );
  }

  const groups = groupByDate(events);

  return (
    <div className="space-y-4">
      {groups.map((group) => (
        <div key={group.date.toISOString()}>
          <h3 className="mb-1.5 text-xs font-semibold text-slate-400">{formatDateHeading(group.date)}</h3>
          <div className="space-y-2">
            {group.items.map((event) => {
              const isOwner = event.ownerId === currentUserId;
              const deleteWithId = deleteEventAction.bind(null, event.id);
              return (
                <div key={event.id} className="rounded-xl bg-white p-3 shadow-sm ring-1 ring-slate-200">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-medium text-indigo-600">
                          {formatTimeRange(event.startAt, event.endAt)}
                        </span>
                        <span
                          className={`rounded-full px-1.5 py-0.5 text-[10px] font-medium ${
                            event.visibility === "COMPANY" ? "bg-emerald-100 text-emerald-700" : "bg-slate-100 text-slate-600"
                          }`}
                        >
                          {event.visibility === "COMPANY" ? "会社共有" : "個人"}
                        </span>
                      </div>
                      <p className="mt-1 truncate font-medium text-slate-900">{event.title}</p>
                      {event.description && (
                        <p className="mt-0.5 whitespace-pre-wrap text-xs text-slate-500">{event.description}</p>
                      )}
                      <p className="mt-1 text-[11px] text-slate-400">{event.owner.name}</p>
                    </div>
                    {isOwner && (
                      <form action={deleteWithId}>
                        <button type="submit" className="shrink-0 text-xs text-slate-400 hover:text-red-500">
                          削除
                        </button>
                      </form>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
