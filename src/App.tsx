import { useEffect, useState } from 'react';
import { I18nProvider, useI18n } from '@/lib/i18n';
import { ThemeProvider, useTheme } from '@/lib/theme';
import { loadData, saveData, todayISO, dayChain, type AppData } from '@/lib/planner';
import Entry from '@/pages/Entry';
import WeeklyPlanner from '@/pages/WeeklyPlanner';
import FocusPomodoro from '@/pages/FocusPomodoro';
import ChronosPulses from '@/pages/ChronosPulses';
import BuilderChannel from '@/pages/BuilderChannel';
import AiChat from '@/pages/AiChat';
import Notebook from '@/pages/Notebook';

type Tab = 'planner' | 'focus' | 'pulses' | 'builder' | 'chat' | 'notebook' | 'profile';

const TABS: { key: Tab; dict: string; icon: string }[] = [
  { key: 'planner', dict: 'tabPlanner', icon: '📅' },
  { key: 'focus', dict: 'tabFocus', icon: '⏳' },
  { key: 'pulses', dict: 'tabPulses', icon: '📈' },
  { key: 'builder', dict: 'tabBuilder', icon: '⚡' },
  { key: 'chat', dict: 'tabChat', icon: '💬' },
  { key: 'notebook', dict: 'tabNotebook', icon: '📒' },
  { key: 'profile', dict: 'openProfile', icon: '👤' },
];

function Shell({ onExit }: { onExit: () => void }) {
  const { t, lang, setLang } = useI18n();
  const { theme, toggle } = useTheme();
  const [tab, setTab] = useState<Tab>('planner');
  const [data, setDataState] = useState<AppData>(() => loadData());

  const setData = (d: AppData) => {
    setDataState(d);
    saveData(d);
  };

  useEffect(() => {
    const d = loadData();
    const iso = todayISO();
    if (!d.logins.includes(iso)) {
      saveData({ ...d, logins: [...d.logins, iso] });
    }
  }, []);

  useEffect(() => {
    const onClone = () => setTab('planner');
    window.addEventListener('asr-plan-cloned', onClone);
    return () => window.removeEventListener('asr-plan-cloned', onClone);
  }, []);

  const chain = dayChain(loadData().logins);

  return (
    <div className="min-h-screen relative">
      <header className="sticky top-0 z-30 backdrop-blur border-b border-[var(--line)]" style={{ background: 'var(--bg)' }}>
        <div className="max-w-3xl mx-auto px-4 h-14 flex items-center gap-3">
          <img src="/logo.png" alt="" className="w-8 h-8 object-contain" />
          <h1 className="font-bold tracking-wide flex-1">{t('appName')}</h1>
          <span className="hidden sm:inline text-[10px] rounded-full border border-[var(--line)] px-2 py-0.5 accent-text">
            {t('freeBadge')}
          </span>
          <button
            onClick={(e) => {
              const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
              toggle({ x: r.left + r.width / 2, y: r.top + r.height / 2 });
            }}
            className="btn-ghost rounded-full px-3 py-1 text-xs"
          >
            {theme === 'dark' ? t('themeDark') : t('themeLight')}
          </button>
          <button onClick={() => setLang(lang === 'ar' ? 'en' : 'ar')} className="btn-ghost rounded-full px-3 py-1 text-xs">
            {t('langLabel')}
          </button>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 pt-4 pb-24 relative">
        {tab === 'planner' && <WeeklyPlanner data={data} setData={setData} />}
        {tab === 'focus' && <FocusPomodoro />}
        {tab === 'pulses' && <ChronosPulses />}
        {tab === 'builder' && <BuilderChannel profile={false} />}
        {tab === 'chat' && <AiChat />}
        {tab === 'notebook' && <Notebook />}
        {tab === 'profile' && <BuilderChannel profile />}
      </main>

      <nav className="fixed bottom-0 inset-x-0 z-30 border-t border-[var(--line)] backdrop-blur" style={{ background: 'var(--bg)' }}>
        <div className="max-w-3xl mx-auto flex overflow-x-auto">
          {TABS.map((tb) => (
            <button
              key={tb.key}
              onClick={() => setTab(tb.key)}
              className={`flex-1 min-w-16 py-2.5 text-center text-[10px] transition ${
                tab === tb.key ? 'accent-text font-semibold' : 'text-soft'
              }`}
            >
              <span className="block text-base leading-5">{tb.icon}</span>
              {t(tb.dict)}
            </button>
          ))}
        </div>
      </nav>

      <button onClick={onExit} className="fixed bottom-20 end-4 z-20 btn-ghost rounded-full px-3 py-1.5 text-[11px] opacity-70">
        {t('enter')} · {chain}
      </button>
    </div>
  );
}

function Root() {
  const [entered, setEntered] = useState(() => !!localStorage.getItem('asr-name'));
  return entered ? <Shell onExit={() => setEntered(false)} /> : <Entry onEnter={() => setEntered(true)} />;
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
