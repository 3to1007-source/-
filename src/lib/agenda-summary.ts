type IdeaMemo = {
  title: string;
  body: string;
  tags: string;
  authorName: string;
  createdAt: Date;
};

function buildFallbackDraft(memos: IdeaMemo[]) {
  const lines: string[] = ["# 会議資料ドラフト", ""];

  memos.forEach((memo, index) => {
    const tags = memo.tags.split(",").filter(Boolean);
    lines.push(`## ${index + 1}. ${memo.title}`);
    lines.push(`(提案: ${memo.authorName} / ${memo.createdAt.toLocaleDateString("ja-JP")})`);
    if (tags.length > 0) lines.push(`タグ: ${tags.map((t) => `#${t}`).join(" ")}`);
    lines.push("");
    lines.push(memo.body.trim());
    lines.push("");
    lines.push("- 論点: ");
    lines.push("- 決定事項: ");
    lines.push("- 次のアクション: ");
    lines.push("");
  });

  return lines.join("\n").trim();
}

async function buildAiDraft(memos: IdeaMemo[], apiKey: string) {
  const itemsText = memos
    .map(
      (m, i) =>
        `${i + 1}. 【${m.authorName}】${m.title}\n${m.body}`
    )
    .join("\n\n");

  const prompt = `以下は社員から集まった会議の議題アイデアです。これらを整理し、会議で使える議事アジェンダのドラフトをMarkdownで作成してください。
各議題について、(1)要点の要約、(2)議論すべき論点、(3)想定される次のアクション、を簡潔にまとめてください。日本語で出力してください。

議題アイデア一覧:
${itemsText}`;

  const response = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-api-key": apiKey,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model: "claude-sonnet-5",
      max_tokens: 2000,
      messages: [{ role: "user", content: prompt }],
    }),
  });

  if (!response.ok) {
    throw new Error(`Anthropic API error: ${response.status}`);
  }

  const data = (await response.json()) as { content?: { type: string; text?: string }[] };
  const text = data.content?.find((block) => block.type === "text")?.text;
  if (!text) throw new Error("Anthropic API returned no text");
  return text;
}

/**
 * Builds a meeting agenda draft from the collected "meeting idea" memos.
 * Uses the Anthropic API when ANTHROPIC_API_KEY is configured, otherwise
 * falls back to a deterministic template so the feature works with zero setup.
 */
export async function generateAgendaDraft(memos: IdeaMemo[]) {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (apiKey) {
    try {
      return await buildAiDraft(memos, apiKey);
    } catch (err) {
      console.error("AI agenda generation failed, falling back to template", err);
    }
  }
  return buildFallbackDraft(memos);
}
