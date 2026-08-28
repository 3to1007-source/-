import { useState } from 'react';
import type { Post } from '../types';
import { divisionById } from '../divisions';
import { buildMonthGrid, monthLabel, toISODate } from '../utils';

interface Props {
  posts: Post[];
  onSelect: (post: Post) => void;
}

const WEEKDAYS = ['日', '月', '火', '水', '木', '金', '土'];

export default function CalendarView({ posts, onSelect }: Props) {
  const today = new Date();
  const [year, setYear] = useState(today.getFullYear());
  const [month, setMonth] = useState(today.getMonth());

  const weeks = buildMonthGrid(year, month);
  const postsByDate = new Map<string, Post[]>();
  for (const post of posts) {
    if (!post.scheduledDate) continue;
    const list = postsByDate.get(post.scheduledDate) ?? [];
    list.push(post);
    postsByDate.set(post.scheduledDate, list);
  }

  const goPrev = () => {
    const d = new Date(year, month - 1, 1);
    setYear(d.getFullYear());
    setMonth(d.getMonth());
  };
  const goNext = () => {
    const d = new Date(year, month + 1, 1);
    setYear(d.getFullYear());
    setMonth(d.getMonth());
  };
  const goToday = () => {
    setYear(today.getFullYear());
    setMonth(today.getMonth());
  };

  return (
    <div className="calendar">
      <div className="calendar-header">
        <button onClick={goPrev}>← 前月</button>
        <span className="calendar-title">{monthLabel(year, month)}</span>
        <button onClick={goToday}>今月</button>
        <button onClick={goNext}>翌月 →</button>
      </div>
      <div className="calendar-grid weekday-row">
        {WEEKDAYS.map((w) => (
          <div className="weekday" key={w}>
            {w}
          </div>
        ))}
      </div>
      {weeks.map((week, wi) => (
        <div className="calendar-grid" key={wi}>
          {week.map((date, di) => {
            const iso = date ? toISODate(date) : '';
            const dayPosts = date ? postsByDate.get(iso) ?? [] : [];
            const isToday = date && iso === toISODate(today);
            return (
              <div className={`day-cell ${isToday ? 'today' : ''}`} key={di}>
                {date && <div className="day-number">{date.getDate()}</div>}
                {dayPosts.map((post) => {
                  const division = divisionById(post.divisionId);
                  return (
                    <button
                      key={post.id}
                      className="day-post"
                      style={{ borderLeftColor: division?.color ?? '#999' }}
                      onClick={() => onSelect(post)}
                      title={post.title}
                    >
                      {post.platform === 'YouTube' ? '▶' : '📷'} {post.title}
                    </button>
                  );
                })}
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
}
