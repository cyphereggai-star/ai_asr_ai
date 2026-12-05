export type Domain = 'scientific' | 'sports' | 'work' | 'coding' | 'life';

export type Task = {
  id: string;
  title: string;
  day: number; // 0..6 (Sat..Fri for AR-first, but we use week index)
  domain: Domain;
  done: boolean;
};

export type Expense = { id: string; amount: number; category: string; note: string; date: string };

export type AppData = {
  tasks: Task[];
  principle: string;
  sessions: string[];
  logins: string[];
  budget: number;
  expenses: Expense[];
};

const KEY = 'asr-data-v1';

export const DAYS_EN = ['Sat', 'Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
export const DAYS_AR = ['السبت', 'الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة'];

const DEFAULT_DATA: AppData = { tasks: [], principle: '', sessions: [], logins: [], budget: 0, expenses: [] };

export function loadData(): AppData {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return { ...DEFAULT_DATA };
    const parsed = JSON.parse(raw) as Partial<AppData>;
    return { ...DEFAULT_DATA, ...parsed, expenses: parsed.expenses || [] };
  } catch {
    return { ...DEFAULT_DATA };
  }
}

export function saveData(d: AppData) {
  localStorage.setItem(KEY, JSON.stringify(d));
}

export function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

export function dayChain(dates: string[]): number {
  const set = new Set(dates);
  let n = 0;
  const d = new Date();
  if (!set.has(d.toISOString().slice(0, 10))) d.setDate(d.getDate() - 1);
  for (;;) {
    const iso = d.toISOString().slice(0, 10);
    if (set.has(iso)) {
      n++;
      d.setDate(d.getDate() - 1);
    } else break;
  }
  return n;
}

export function rankFor(chain: number, doneCount: number): { key: string; min: number } {
  if (chain >= 7 || doneCount >= 40) return { key: 'rankMaster', min: 7 };
  if (chain >= 3 || doneCount >= 15) return { key: 'rankArchitect', min: 3 };
  if (chain >= 1 || doneCount >= 3) return { key: 'rankDevoted', min: 1 };
  return { key: 'rankNovice', min: 0 };
}
