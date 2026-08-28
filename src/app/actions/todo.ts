"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";

const todoSchema = z.object({
  title: z.string().min(1, "タイトルを入力してください").max(200),
  detail: z.string().max(2000).optional(),
  dueDate: z.string().optional(),
  visibility: z.enum(["COMPANY", "PERSONAL"]),
});

export type TodoFormState = { error?: string } | undefined;

export async function createTodoAction(
  _prevState: TodoFormState,
  formData: FormData
): Promise<TodoFormState> {
  const user = await requireUser();

  const parsed = todoSchema.safeParse({
    title: formData.get("title"),
    detail: formData.get("detail") ?? "",
    dueDate: formData.get("dueDate") ?? "",
    visibility: formData.get("visibility") === "COMPANY" ? "COMPANY" : "PERSONAL",
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "入力内容を確認してください" };
  }

  const { title, detail, dueDate, visibility } = parsed.data;

  await prisma.todo.create({
    data: {
      title,
      detail: detail ?? "",
      dueDate: dueDate ? new Date(dueDate) : null,
      visibility,
      ownerId: user.userId,
    },
  });

  revalidatePath("/todos");
  revalidatePath("/");
}

export async function toggleTodoAction(todoId: string, nextStatus: "TODO" | "IN_PROGRESS" | "DONE") {
  const user = await requireUser();
  await prisma.todo.updateMany({
    where: { id: todoId, ownerId: user.userId },
    data: { status: nextStatus },
  });
  revalidatePath("/todos");
  revalidatePath("/");
}

export async function deleteTodoAction(todoId: string) {
  const user = await requireUser();
  await prisma.todo.deleteMany({ where: { id: todoId, ownerId: user.userId } });
  revalidatePath("/todos");
  revalidatePath("/");
}
