import { useMemo, useState } from 'react';
import './App.css';
import { useAppData } from './storage';
import { DIVISIONS } from './divisions';
import type { Post } from './types';
import KanbanBoard from './components/KanbanBoard';
import CalendarView from './components/CalendarView';
import TemplateLibrary from './components/TemplateLibrary';
import PostEditor from './components/PostEditor';
import AccountManager, { accountBadges } from './components/AccountManager';
import { newId } from './utils';

type ViewMode = 'board' | 'calendar' | 'templates' | 'accounts';

const VIEW_LABELS: Record<ViewMode, string> = {
  board: 'カンバン',
  calendar: 'カレンダー',
  templates: 'テンプレート',
  accounts: 'アカウント',
};

export default function App() {
  const [data, updateData] = useAppData();
  const [activeDivision, setActiveDivision] = useState<string>('all');
  const [view, setView] = useState<ViewMode>('board');
  const [editingPost, setEditingPost] = useState<Post | null>(null);

  const filteredPosts = useMemo(() => {
    if (activeDivision === 'all') return data.posts;
    return data.posts.filter((p) => p.divisionId === activeDivision);
  }, [data.posts, activeDivision]);

  const savePost = (post: Post) => {
    updateData((prev) => {
      const exists = prev.posts.some((p) => p.id === post.id);
      return {
        ...prev,
        posts: exists ? prev.posts.map((p) => (p.id === post.id ? post : p)) : [...prev.posts, post],
      };
    });
    setEditingPost(null);
  };

  const deletePost = (id: string) => {
    updateData((prev) => ({ ...prev, posts: prev.posts.filter((p) => p.id !== id) }));
    setEditingPost(null);
  };

  const addPost = () => {
    const divisionId = activeDivision === 'all' ? DIVISIONS[0].id : activeDivision;
    setEditingPost({
      id: newId('post'),
      divisionId,
      platform: 'Instagram',
      title: '',
      status: 'アイデア',
      scheduledDate: null,
      caption: '',
      hashtags: '',
      notes: '',
      checklist: [
        { label: '顔出し・撮影許可を確認した', done: false },
        { label: '誤字脱字・部門名を確認した', done: false },
        { label: 'ハッシュタグを入れた', done: false },
      ],
      metrics: { likes: '', comments: '', views: '' },
    });
  };

  return (
    <div className="app">
      <header className="app-header">
        <h1>SNS投稿管理ダッシュボード</h1>
        <p className="subtitle">B型就労支援・高級仕出し弁当・ケータリング&オードブル 3部門のSNS運用をまとめて管理</p>
      </header>

      <nav className="division-tabs">
        <button
          className={activeDivision === 'all' ? 'active' : ''}
          onClick={() => setActiveDivision('all')}
        >
          全部門
        </button>
        {DIVISIONS.map((d) => (
          <button
            key={d.id}
            className={activeDivision === d.id ? 'active' : ''}
            style={activeDivision === d.id ? { borderColor: d.color } : undefined}
            onClick={() => setActiveDivision(d.id)}
          >
            <span className="dot" style={{ background: d.color }} />
            {d.name}
          </button>
        ))}
      </nav>

      {activeDivision !== 'all' && accountBadges(data.accounts, activeDivision)}

      <nav className="bottom-nav">
        {(Object.keys(VIEW_LABELS) as ViewMode[]).map((mode) => (
          <button key={mode} className={view === mode ? 'active' : ''} onClick={() => setView(mode)}>
            {VIEW_LABELS[mode]}
          </button>
        ))}
      </nav>

      <div className="toolbar">
        {(view === 'board' || view === 'calendar') && (
          <button className="primary fab" onClick={addPost}>
            + 投稿アイデアを追加
          </button>
        )}
      </div>

      <main>
        {view === 'board' && (
          <KanbanBoard
            posts={filteredPosts}
            showDivisionDot={activeDivision === 'all'}
            onSelect={setEditingPost}
          />
        )}
        {view === 'calendar' && <CalendarView posts={filteredPosts} onSelect={setEditingPost} />}
        {view === 'templates' && (
          <TemplateLibrary
            templates={
              activeDivision === 'all'
                ? data.templates
                : data.templates.filter((t) => t.divisionId === activeDivision)
            }
            defaultDivisionId={activeDivision === 'all' ? DIVISIONS[0].id : activeDivision}
            onChange={(templates) => {
              updateData((prev) => {
                if (activeDivision === 'all') {
                  return { ...prev, templates };
                }
                const others = prev.templates.filter((t) => t.divisionId !== activeDivision);
                return { ...prev, templates: [...others, ...templates] };
              });
            }}
          />
        )}
        {view === 'accounts' && (
          <AccountManager
            accounts={
              activeDivision === 'all'
                ? data.accounts
                : data.accounts.filter((a) => a.divisionId === activeDivision)
            }
            onChange={(accounts) => {
              updateData((prev) => {
                if (activeDivision === 'all') {
                  return { ...prev, accounts };
                }
                const others = prev.accounts.filter((a) => a.divisionId !== activeDivision);
                return { ...prev, accounts: [...others, ...accounts] };
              });
            }}
          />
        )}
      </main>

      {editingPost && (
        <PostEditor
          post={editingPost}
          templates={data.templates}
          onSave={savePost}
          onDelete={deletePost}
          onClose={() => setEditingPost(null)}
        />
      )}
    </div>
  );
}
