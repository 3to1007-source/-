export type Platform = 'Instagram' | 'YouTube';

export type Status = 'アイデア' | '撮影予定' | '編集中' | '予約済み' | '投稿済み';

export const STATUSES: Status[] = ['アイデア', '撮影予定', '編集中', '予約済み', '投稿済み'];

export interface Division {
  id: string;
  name: string;
  color: string;
}

export interface ChecklistItem {
  label: string;
  done: boolean;
}

export interface Post {
  id: string;
  divisionId: string;
  platform: Platform;
  title: string;
  status: Status;
  scheduledDate: string | null;
  caption: string;
  hashtags: string;
  notes: string;
  checklist: ChecklistItem[];
  metrics: {
    likes: string;
    comments: string;
    views: string;
  };
}

export interface Template {
  id: string;
  divisionId: string;
  name: string;
  caption: string;
  hashtags: string;
}

export interface SocialAccount {
  id: string;
  divisionId: string;
  platform: Platform;
  handle: string;
  url: string;
  connected: boolean;
}

export interface AppData {
  posts: Post[];
  templates: Template[];
  accounts: SocialAccount[];
}
