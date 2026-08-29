"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";

const eventSchema = z
  .object({
    title: z.string().min(1, "タイトルを入力してください").max(200),
    description: z.string().max(2000).optional(),
    startAt: z.string().min(1, "開始日時を入力してください"),
    endAt: z.string().min(1, "終了日時を入力してください"),
    visibility: z.enum(["COMPANY", "PERSONAL"]),
  })
  .refine((data) => new Date(data.endAt) >= new Date(data.startAt), {
    message: "終了日時は開始日時以降にしてください",
    path: ["endAt"],
  });

export type EventFormState = { error?: string } | undefined;

export async function createEventAction(
  _prevState: EventFormState,
  formData: FormData
): Promise<EventFormState> {
  const user = await requireUser();

  const parsed = eventSchema.safeParse({
    title: formData.get("title"),
    description: formData.get("description") ?? "",
    startAt: formData.get("startAt"),
    endAt: formData.get("endAt"),
    visibility: formData.get("visibility") === "COMPANY" ? "COMPANY" : "PERSONAL",
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "入力内容を確認してください" };
  }

  const { title, description, startAt, endAt, visibility } = parsed.data;

  await prisma.event.create({
    data: {
      title,
      description: description ?? "",
      startAt: new Date(startAt),
      endAt: new Date(endAt),
      visibility,
      ownerId: user.userId,
    },
  });

  revalidatePath("/calendar");
  revalidatePath("/");
}

export async function deleteEventAction(eventId: string) {
  const user = await requireUser();
  await prisma.event.deleteMany({ where: { id: eventId, ownerId: user.userId } });
  revalidatePath("/calendar");
  revalidatePath("/");
}
