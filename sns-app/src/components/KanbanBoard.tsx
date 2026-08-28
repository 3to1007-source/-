import type { Post } from '../types';
import { STATUSES } from '../types';
import { divisionById } from '../divisions';

interface Props {
  posts: Post[];
  showDivisionDot: boolean;
  onSelect: (post: Post) => void;
}

export default function KanbanBoard({ posts, showDivisionDot, onSelect }: Props) {
  return (
    <div className="board">
      {STATUSES.map((status) => {
        const columnPosts = posts.filter((p) => p.status === status);
        return (
          <div className="column" key={status}>
            <div className="column-header">
              {status} <span className="count">{columnPosts.length}</span>
            </div>
            <div className="column-body">
              {columnPosts.map((post) => {
                const division = divisionById(post.divisionId);
                return (
                  <button className="post-card" key={post.id} onClick={() => onSelect(post)}>
                    {showDivisionDot && division && (
                      <span
                        className="dot"
                        style={{ background: division.color }}
                        title={division.name}
                      />
                    )}
                    <span className="platform-badge">{post.platform}</span>
                    <div className="post-title">{post.title || '（無題）'}</div>
                    {post.scheduledDate && <div className="post-date">{post.scheduledDate}</div>}
                  </button>
                );
              })}
              {columnPosts.length === 0 && <div className="empty">なし</div>}
            </div>
          </div>
        );
      })}
    </div>
  );
}
