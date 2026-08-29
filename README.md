# ナレッジHub

経営陣・担当者それぞれの気づきをナレッジとして蓄積し、会社共有/個人のカレンダー・TODO、会議準備をひとつにまとめる社内向けWebアプリ(PWA)です。

## 主な機能(MVP)

1. **ナレッジ・メモ**: 誰でも自由にメモを投稿し、全員のナレッジとして蓄積(`/knowledge`)
2. **カレンダー**: 会社共有 / 個人を切り替えて予定を管理(`/calendar`)
3. **TODOリスト**: 会社共有 / 個人を切り替えてタスクを管理(`/todos`)
4. **会議準備**: ナレッジの中から「議題アイデア」として投稿されたメモを集約し、会議資料のドラフトを自動生成(`/meeting`)。`ANTHROPIC_API_KEY` を設定するとAIによる要約・論点整理を利用可能、未設定でもテンプレート形式で動作します。
5. **プッシュ通知**: PWAとしてホーム画面に追加でき、TODOの期限や予定のリマインドをWeb Pushで受け取れます(`/settings` で有効化)

社内の既存システム(B型就労支援システム・お弁当管理システム)との連携は次フェーズで対応予定です。

## セットアップ(ローカル)

PostgreSQLのデータベースを用意した上で、以下を実行してください。

```bash
npm install
npx prisma migrate deploy   # または: npx prisma migrate dev
npm run dev
```

`.env.example` を `.env` にコピーし、以下を設定してください。

- `DATABASE_URL`: PostgreSQLの接続文字列
- `AUTH_SECRET`: セッション署名用シークレット(`openssl rand -hex 32`)
- `VAPID_PUBLIC_KEY` / `VAPID_PRIVATE_KEY` / `NEXT_PUBLIC_VAPID_PUBLIC_KEY`: Web Push用鍵(`npx web-push generate-vapid-keys`)
- `CRON_SECRET`: リマインダー送信バッチ(`/api/push/send-reminders`)の認証用シークレット
- `ANTHROPIC_API_KEY`(任意): 会議資料のAI要約を有効にする場合に設定

## Vercelへのデプロイ

1. Vercelダッシュボードで「Add New Project」からこのGitHubリポジトリをImport(ブランチは `claude/internal-knowledge-schedule-app-68z6gq` を選択、Next.jsとして自動検出されます)
2. 「Storage」タブから **Vercel Postgres**(または Neon 等)を作成してプロジェクトに接続すると `DATABASE_URL` が自動で環境変数に設定されます
3. 上記の `AUTH_SECRET` / `VAPID_*` / `CRON_SECRET` をVercelの環境変数に追加(`CRON_SECRET` を設定すると `vercel.json` のCronから自動でBearer認証されます)
4. Deploy実行。ビルド時に `prisma migrate deploy` が自動で走り、テーブルが作成されます(`package.json` の `build` スクリプト参照)

## 技術構成

- Next.js (App Router) + TypeScript + Tailwind CSS
- Prisma + PostgreSQL(`pg` アダプター。Vercel Postgres / Neon 等の想定)
- 認証: JWT (jose) を用いたhttpOnly Cookieセッション
- 通知: Web Push (`web-push`) + Service Worker
- リマインダー送信は `vercel.json` の Cron 設定で15分毎に `/api/push/send-reminders` を呼び出す想定

## ディレクトリ構成の要点

- `src/app/(main)/`: ログイン後のメイン画面(ホーム/カレンダー/TODO/ナレッジ/会議準備/設定)
- `src/app/actions/`: フォーム用Server Actions
- `src/app/api/`: Web Push・会議資料生成のAPIルート
- `src/lib/`: 認証・セッション・Prismaクライアント・日付ユーティリティなど
- `prisma/schema.prisma`: データモデル
