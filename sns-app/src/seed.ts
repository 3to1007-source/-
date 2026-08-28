import type { AppData, Post, SocialAccount, Template } from './types';
import { DIVISIONS } from './divisions';

let counter = 0;
function id(prefix: string): string {
  counter += 1;
  return `${prefix}-${counter}`;
}

const defaultChecklist = () => [
  { label: '顔出し・撮影許可を確認した', done: false },
  { label: '誤字脱字・部門名を確認した', done: false },
  { label: 'ハッシュタグを入れた', done: false },
];

const posts: Post[] = [
  {
    id: id('post'),
    divisionId: 'b-type',
    platform: 'Instagram',
    title: '利用者さんの作業風景（後ろ姿）紹介',
    status: 'アイデア',
    scheduledDate: null,
    caption: '',
    hashtags: '',
    notes: '顔出しNGの方はモザイク処理する',
    checklist: defaultChecklist(),
    metrics: { likes: '', comments: '', views: '' },
  },
  {
    id: id('post'),
    divisionId: 'b-type',
    platform: 'YouTube',
    title: '施設見学Vlog',
    status: 'アイデア',
    scheduledDate: null,
    caption: '',
    hashtags: '',
    notes: '施設内を紹介する短い動画',
    checklist: defaultChecklist(),
    metrics: { likes: '', comments: '', views: '' },
  },
  {
    id: id('post'),
    divisionId: 'bento',
    platform: 'Instagram',
    title: '季節の御膳紹介',
    status: 'アイデア',
    scheduledDate: null,
    caption: '',
    hashtags: '',
    notes: '盛り付け前後の比較写真も撮る',
    checklist: defaultChecklist(),
    metrics: { likes: '', comments: '', views: '' },
  },
  {
    id: id('post'),
    divisionId: 'bento',
    platform: 'YouTube',
    title: '職人の盛り付けタイムラプス',
    status: 'アイデア',
    scheduledDate: null,
    caption: '',
    hashtags: '',
    notes: '',
    checklist: defaultChecklist(),
    metrics: { likes: '', comments: '', views: '' },
  },
  {
    id: id('post'),
    divisionId: 'catering',
    platform: 'Instagram',
    title: 'パーティー会場セッティング Before/After',
    status: 'アイデア',
    scheduledDate: null,
    caption: '',
    hashtags: '',
    notes: '',
    checklist: defaultChecklist(),
    metrics: { likes: '', comments: '', views: '' },
  },
  {
    id: id('post'),
    divisionId: 'catering',
    platform: 'YouTube',
    title: 'ご予約の流れ解説動画',
    status: 'アイデア',
    scheduledDate: null,
    caption: '',
    hashtags: '',
    notes: '',
    checklist: defaultChecklist(),
    metrics: { likes: '', comments: '', views: '' },
  },
];

const templates: Template[] = [
  {
    id: id('tpl'),
    divisionId: 'b-type',
    name: '基本テンプレート',
    caption:
      '本日の作業風景をご紹介します🌱\n利用者さん一人ひとりが自分のペースで頑張っています。',
    hashtags: '#B型就労支援 #就労継続支援 #地域とつながる #はたらく',
  },
  {
    id: id('tpl'),
    divisionId: 'bento',
    name: '基本テンプレート',
    caption:
      '本日の御膳をご紹介します🍱\n旬の食材を使い、見た目にもこだわりました。',
    hashtags: '#高級仕出し弁当 #仕出し弁当 #会席料理 #おもてなし料理',
  },
  {
    id: id('tpl'),
    divisionId: 'catering',
    name: '基本テンプレート',
    caption:
      '本日はケータリングでお伺いしました🎉\n大切な集まりに彩りを添えるお手伝いをしています。',
    hashtags: '#ケータリング #オードブル #パーティー料理 #出張料理',
  },
];

const accounts: SocialAccount[] = DIVISIONS.flatMap((division) => [
  {
    id: id('acc'),
    divisionId: division.id,
    platform: 'Instagram' as const,
    handle: '',
    url: '',
    connected: false,
  },
  {
    id: id('acc'),
    divisionId: division.id,
    platform: 'YouTube' as const,
    handle: '',
    url: '',
    connected: false,
  },
]);

export function createSeedData(): AppData {
  return { posts, templates, accounts };
}
