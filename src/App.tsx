import { useEffect, useState } from 'react';
import { I18nProvider, useI18n } from '@/lib/i18n';
import { ThemeProvider, useTheme } from '@/lib/theme';
import { loadData, saveData, todayISO, type AppData } from '@/lib/planner';
import Entry from '@/pages/Entry';
import WeeklyPlanner from '@/pages/WeeklyPlanner';
import FocusPomodoro from '@/pages/FocusPomodoro';
import BioLab from '@/pages/BioLab';
import AiHub from '@/pages/AiHub';
import Home from '@/pages/Home';
import MyProfile from '@/pages/MyProfile';

type Tab = 'home' | 'ai' | 'planner' | 'focus' | 'profile';

const TABS: { key: Tab; dict: string; icon: string }[] = [
  { key: 'home', dict: 'tabHome', icon: '🏠' },
  { key: 'ai', dict: 'tabAi', icon: '💬' },
  { key: 'planner', dict: 'tabPlanner', icon: '📅' },
  { key: 'focus', dict: 'tabFocus', icon: '⏳' },
  { key: 'profile', dict: 'tabMyProfile', icon: '👤' },
];

function Shell() {
  const { t } = useI18n();
  const { theme, toggle } = useTheme();
  const [tab, setTab] = useState<Tab>('home');
  const [data, setDataState] = useState<AppData>(() => loadData());

  const setData = (d: AppData) => {
    setDataState(d);
    saveData(d);
  };

  const addTask = (title: string) => {
    const task = { id: crypto.randomUUID(), title, day: (new Date().getDay() + 1) % 7, domain: 'work' as const, done: false };
    setData({ ...data, tasks: [...data.tasks, task] });
  };

  useEffect(() => {
    const d = loadData();
    const iso = todayISO();
    if (!d.logins.includes(iso)) {
      saveData({ ...d, logins: [...d.logins, iso] });
    }
  }, []);

  return (
    <div className="min-h-screen relative">
      <header className="sticky top-0 z-30 backdrop-blur border-b border-[var(--line)]" style={{ background: 'var(--bg)' }}>
        <div className="max-w-3xl mx-auto px-4 h-14 flex items-center gap-2.5">
          <img src="/logo.png" alt="" className="w-8 h-8 object-contain" />
          <h1 className="font-bold tracking-wide flex-1 text-sm sm:text-base">{t('appName')}</h1>
          <span className="hidden sm:inline text-[10px] rounded-full border border-[var(--line)] px-2 py-0.5 accent-text">
            {t('freeBadge')}
          </span>
          <button
            onClick={(e) => {
              const r = e.currentTarget.getBoundingClientRect();
              toggle({ x: r.left + r.width / 2, y: r.top + r.height / 2 });
            }}
            className="btn-ghost rounded-full px-3 py-1 text-xs whitespace-nowrap"
          >
            {theme === 'dark' ? t('themeDark') : t('themeLight')}
          </button>
          <button className="btn-ghost rounded-full px-2.5 py-1 text-xs" onClick={() => window.dispatchEvent(new Event('asr-toggle-lang'))}>
            {t('langLabel')}
          </button>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 pt-4 pb-24 relative">
        {tab === 'home' && <Home onCloneTask={addTask} />}
        {tab === 'ai' && <AiHub onAddTask={addTask} />}
        {tab === 'planner' && <WeeklyPlanner data={data} setData={setData} />}
        {tab === 'focus' && (
          <div className="accent-amber">
            <FocusPomodoro />
            <BioLab />
          </div>
        )}
        {tab === 'profile' && <MyProfile />}
      </main>

      <nav className="fixed bottom-0 inset-x-0 z-30 border-t border-[var(--line)] backdrop-blur" style={{ background: 'var(--bg)' }}>
        <div className="max-w-3xl mx-auto grid grid-cols-5">
          {TABS.map((tb) => (
            <button
              key={tb.key}
              onClick={() => setTab(tb.key)}
              className={`py-2.5 text-center text-[10px] transition min-w-0 truncate px-0.5 ${
                tab === tb.key ? 'accent-text font-semibold' : 'text-soft'
              }`}
            >
              <span className="block text-base leading-5">{tb.icon}</span>
              <span className="block truncate">{t(tb.dict)}</span>
            </button>
          ))}
        </div>
      </nav>
    </div>
  );
}

function Root() {
  const [entered, setEntered] = useState(() => !!(localStorage.getItem('asr-name') && localStorage.getItem('asr-email')));
  return entered ? <Shell /> : <Entry onEnter={() => setEntered(true)} />;
}

export default function App() {
  return (
    <I18nProvider>
      <ThemeProvider>
        <Root />
      </ThemeProvider>
    </I18nProvider>
  );
}
