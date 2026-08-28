"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";

const memoSchema = z.object({
  title: z.string().min(1, "タイトルを入力してください").max(200),
  body: z.string().min(1, "内容を入力してください"),
  category: z.enum(["NOTE", "MEETING_IDEA"]),
  tags: z.string().max(200).optional(),
});

export type MemoFormState = { error?: string } | undefined;

export async function createMemoAction(
  _prevState: MemoFormState,
  formData: FormData
): Promise<MemoFormState> {
  const user = await requireUser();

  const parsed = memoSchema.safeParse({
    title: formData.get("title"),
    body: formData.get("body"),
    category: formData.get("category") === "MEETING_IDEA" ? "MEETING_IDEA" : "NOTE",
    tags: formData.get("tags") ?? "",
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "入力内容を確認してください" };
  }

  const { title, body, category, tags } = parsed.data;
  const normalizedTags = (tags ?? "")
    .split(/[,、]/)
    .map((t) => t.trim())
    .filter(Boolean)
    .join(",");

  await prisma.memo.create({
    data: {
      title,
      body,
      category,
      tags: normalizedTags,
      authorId: user.userId,
    },
  });

  revalidatePath("/knowledge");
  revalidatePath("/meeting");
  revalidatePath("/");
}

export async function deleteMemoAction(memoId: string) {
  const user = await requireUser();
  await prisma.memo.deleteMany({ where: { id: memoId, authorId: user.userId } });
  revalidatePath("/knowledge");
  revalidatePath("/meeting");
  revalidatePath("/");
}
