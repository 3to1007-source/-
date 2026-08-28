import type { Division } from './types';

export const DIVISIONS: Division[] = [
  { id: 'b-type', name: 'B型就労支援', color: '#4c9f70' },
  { id: 'bento', name: '高級仕出し弁当', color: '#c08a2e' },
  { id: 'catering', name: 'ケータリング&オードブル', color: '#4472c4' },
];

export function divisionById(id: string): Division | undefined {
  return DIVISIONS.find((d) => d.id === id);
}
