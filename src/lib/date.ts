import { format, isSameDay } from "date-fns";
import { ja } from "date-fns/locale";

export function groupByDate<T extends { startAt: Date }>(items: T[]) {
  const groups: { date: Date; items: T[] }[] = [];
  for (const item of items) {
    const last = groups[groups.length - 1];
    if (last && isSameDay(last.date, item.startAt)) {
      last.items.push(item);
    } else {
      groups.push({ date: item.startAt, items: [item] });
    }
  }
  return groups;
}

export function formatDateHeading(date: Date) {
  return format(date, "M月d日(EEE)", { locale: ja });
}

export function formatTimeRange(start: Date, end: Date) {
  return `${format(start, "HH:mm")} - ${format(end, "HH:mm")}`;
}

export function toDatetimeLocalValue(date: Date) {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function toDateInputValue(date: Date) {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}
