import { useEffect, useState } from 'react';
import type { AppData } from './types';
import { createSeedData } from './seed';

const STORAGE_KEY = 'sns-app-data-v1';

function loadInitialData(): AppData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<AppData>;
      return {
        posts: parsed.posts ?? [],
        templates: parsed.templates ?? [],
        accounts: parsed.accounts ?? createSeedData().accounts,
      };
    }
  } catch {
    // ignore corrupt storage and fall back to seed data
  }
  return createSeedData();
}

export function useAppData(): [AppData, (updater: (data: AppData) => AppData) => void] {
  const [data, setData] = useState<AppData>(loadInitialData);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }, [data]);

  const update = (updater: (data: AppData) => AppData) => {
    setData((prev) => updater(prev));
  };

  return [data, update];
}
