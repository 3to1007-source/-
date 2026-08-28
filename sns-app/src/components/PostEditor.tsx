import { useState } from 'react';
import type { Post, Template } from '../types';
import { STATUSES } from '../types';
import { DIVISIONS } from '../divisions';

interface Props {
  post: Post;
  templates: Template[];
  onSave: (post: Post) => void;
  onDelete: (id: string) => void;
  onClose: () => void;
}

export default function PostEditor({ post, templates, onSave, onDelete, onClose }: Props) {
  const [draft, setDraft] = useState<Post>(post);

  const divisionTemplates = templates.filter((t) => t.divisionId === draft.divisionId);

  const update = <K extends keyof Post>(key: K, value: Post[K]) => {
    setDraft((prev) => ({ ...prev, [key]: value }));
  };

  const applyTemplate = (templateId: string) => {
    const tpl = divisionTemplates.find((t) => t.id === templateId);
    if (!tpl) return;
    setDraft((prev) => ({ ...prev, caption: tpl.caption, hashtags: tpl.hashtags }));
  };

  const toggleChecklist = (index: number) => {
    setDraft((prev) => ({
      ...prev,
      checklist: prev.checklist.map((item, i) =>
        i === index ? { ...item, done: !item.done } : item,
      ),
    }));
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <h2>投稿を編集</h2>

        <label>
          部門
          <select
            value={draft.divisionId}
            onChange={(e) => update('divisionId', e.target.value)}
          >
            {DIVISIONS.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </select>
        </label>

        <label>
          プラットフォーム
          <select
            value={draft.platform}
            onChange={(e) => update('platform', e.target.value as Post['platform'])}
          >
            <option value="Instagram">Instagram</option>
            <option value="YouTube">YouTube</option>
          </select>
        </label>

        <label>
          タイトル / 企画名
          <input value={draft.title} onChange={(e) => update('title', e.target.value)} />
        </label>

        <label>
          ステータス
          <select value={draft.status} onChange={(e) => update('status', e.target.value as Post['status'])}>
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </label>

        <label>
          投稿予定日
          <input
            type="date"
            value={draft.scheduledDate ?? ''}
            onChange={(e) => update('scheduledDate', e.target.value || null)}
          />
        </label>

        {divisionTemplates.length > 0 && (
          <label>
            テンプレートを適用
            <select defaultValue="" onChange={(e) => e.target.value && applyTemplate(e.target.value)}>
              <option value="">選択してください</option>
              {divisionTemplates.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
          </label>
        )}

        <label>
          キャプション
          <textarea
            rows={4}
            value={draft.caption}
            onChange={(e) => update('caption', e.target.value)}
          />
        </label>

        <label>
          ハッシュタグ
          <textarea
            rows={2}
            value={draft.hashtags}
            onChange={(e) => update('hashtags', e.target.value)}
          />
        </label>

        <label>
          メモ
          <textarea
            rows={2}
            value={draft.notes}
            onChange={(e) => update('notes', e.target.value)}
          />
        </label>

        <div className="checklist">
          <span className="checklist-title">投稿前チェック</span>
          {draft.checklist.map((item, i) => (
            <label key={i} className="checklist-item">
              <input type="checkbox" checked={item.done} onChange={() => toggleChecklist(i)} />
              {item.label}
            </label>
          ))}
        </div>

        <div className="metrics-row">
          <label>
            いいね数
            <input
              value={draft.metrics.likes}
              onChange={(e) => update('metrics', { ...draft.metrics, likes: e.target.value })}
            />
          </label>
          <label>
            コメント数
            <input
              value={draft.metrics.comments}
              onChange={(e) => update('metrics', { ...draft.metrics, comments: e.target.value })}
            />
          </label>
          <label>
            再生数 / リーチ
            <input
              value={draft.metrics.views}
              onChange={(e) => update('metrics', { ...draft.metrics, views: e.target.value })}
            />
          </label>
        </div>

        <div className="modal-actions">
          <button className="danger" onClick={() => onDelete(draft.id)}>
            削除
          </button>
          <div className="spacer" />
          <button onClick={onClose}>キャンセル</button>
          <button className="primary" onClick={() => onSave(draft)}>
            保存
          </button>
        </div>
      </div>
    </div>
  );
}
