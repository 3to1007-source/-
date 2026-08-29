import { NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { sendPushToUser } from "@/lib/push";

export async function POST() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  try {
    await sendPushToUser(session.userId, {
      title: "ナレッジHub",
      body: "通知は正常に届いています。",
      url: "/",
    });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "送信に失敗しました" }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
