import { useState } from 'react';
import type { Template } from '../types';
import { DIVISIONS, divisionById } from '../divisions';
import { newId } from '../utils';

interface Props {
  templates: Template[];
  defaultDivisionId: string;
  onChange: (templates: Template[]) => void;
}

export default function TemplateLibrary({ templates, defaultDivisionId, onChange }: Props) {
  const [editing, setEditing] = useState<Template | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const startNew = () => {
    setEditing({
      id: newId('tpl'),
      divisionId: defaultDivisionId,
      name: '',
      caption: '',
      hashtags: '',
    });
  };

  const save = () => {
    if (!editing) return;
    const exists = templates.some((t) => t.id === editing.id);
    onChange(exists ? templates.map((t) => (t.id === editing.id ? editing : t)) : [...templates, editing]);
    setEditing(null);
  };

  const remove = (id: string) => {
    onChange(templates.filter((t) => t.id !== id));
  };

  const copy = async (t: Template) => {
    const text = `${t.caption}\n\n${t.hashtags}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(t.id);
      setTimeout(() => setCopiedId(null), 1500);
    } catch {
      // clipboard may be unavailable; ignore silently
    }
  };

  return (
    <div className="templates">
      <div className="templates-toolbar">
        <button className="primary" onClick={startNew}>
          + テンプレート追加
        </button>
      </div>

      <div className="template-list">
        {templates.map((t) => {
          const division = divisionById(t.divisionId);
          return (
            <div className="template-card" key={t.id}>
              <div className="template-card-header">
                <span className="dot" style={{ background: division?.color ?? '#999' }} />
                <strong>{t.name || '（無題テンプレート）'}</strong>
                <span className="division-name">{division?.name}</span>
              </div>
              <pre className="template-caption">{t.caption}</pre>
              <div className="template-hashtags">{t.hashtags}</div>
              <div className="template-actions">
                <button onClick={() => copy(t)}>{copiedId === t.id ? 'コピーしました！' : 'コピー'}</button>
                <button onClick={() => setEditing(t)}>編集</button>
                <button className="danger" onClick={() => remove(t.id)}>
                  削除
                </button>
              </div>
            </div>
          );
        })}
        {templates.length === 0 && <div className="empty">まだテンプレートがありません</div>}
      </div>

      {editing && (
        <div className="modal-backdrop" onClick={() => setEditing(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2>テンプレートを編集</h2>
            <label>
              部門
              <select
                value={editing.divisionId}
                onChange={(e) => setEditing({ ...editing, divisionId: e.target.value })}
              >
                {DIVISIONS.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </select>
            </label>
            <label>
              テンプレート名
              <input value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} />
            </label>
            <label>
              キャプション
              <textarea
                rows={4}
                value={editing.caption}
                onChange={(e) => setEditing({ ...editing, caption: e.target.value })}
              />
            </label>
            <label>
              ハッシュタグ
              <textarea
                rows={2}
                value={editing.hashtags}
                onChange={(e) => setEditing({ ...editing, hashtags: e.target.value })}
              />
            </label>
            <div className="modal-actions">
              <div className="spacer" />
              <button onClick={() => setEditing(null)}>キャンセル</button>
              <button className="primary" onClick={save}>
                保存
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
