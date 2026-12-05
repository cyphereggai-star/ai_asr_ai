import { useEffect, useState, type ComponentType } from 'react';
import {
  CalendarDays,
  FileText,
  HeartPulse,
  Home as HomeIcon,
  Menu,
  MessageCircle,
  Search,
  Settings,
  UserCircle,
  X,
} from 'lucide-react';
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
type IconType = ComponentType<{ size?: number; strokeWidth?: number; className?: string }>;

const TABS: { key: Tab; dict: string; icon: IconType }[] = [
  { key: 'home', dict: 'tabHome', icon: HomeIcon },
  { key: 'ai', dict: 'tabChat', icon: MessageCircle },
  { key: 'planner', dict: 'tabPlanner', icon: CalendarDays },
  { key: 'focus', dict: 'tabFocus', icon: HeartPulse },
  { key: 'profile', dict: 'tabMyProfile', icon: UserCircle },
];

function Shell({ onLogout }: { onLogout: () => void }) {
  const { t, lang } = useI18n();
  const { theme, toggle } = useTheme();
  const [tab, setTab] = useState<Tab>('home');
  const [data, setDataState] = useState<AppData>(() => loadData());
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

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
    if (!d.logins.includes(iso)) saveData({ ...d, logins: [...d.logins, iso] });
  }, []);

  const openTab = (next: Tab) => {
    setTab(next);
    setDrawerOpen(false);
  };

  return (
    <div className="min-h-screen relative">
      <header className="sticky top-0 z-30 backdrop-blur border-b border-[var(--line)]" style={{ background: 'var(--bg)' }}>
        <div className="max-w-3xl mx-auto px-4 h-14 flex items-center gap-2.5">
          <button onClick={() => setDrawerOpen(true)} aria-label={t('settings')} className="btn-ghost rounded-full p-2">
            <Menu size={18} />
          </button>
          <img src="/logo.png" alt={t('appName')} className="w-8 h-8 object-contain" />
          <h1 className="font-bold tracking-wide flex-1 text-sm sm:text-base">{t('appName')}</h1>
          {searchOpen && (
            <input
              autoFocus
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder={t('search')}
              className="hidden sm:block w-32 surface rounded-full px-3 py-1 bg-transparent outline-none text-xs"
            />
          )}
          <button onClick={() => setSearchOpen((v) => !v)} aria-label={t('search')} className="btn-ghost rounded-full p-2">
            <Search size={17} />
          </button>
          <button onClick={() => openTab('profile')} aria-label={t('profile')} className="rounded-full overflow-hidden">
            <UserCircle size={25} className="text-slate-400" />
          </button>
          <button
            onClick={(e) => {
              const r = e.currentTarget.getBoundingClientRect();
              toggle({ x: r.left + r.width / 2, y: r.top + r.height / 2 });
            }}
            className="hidden sm:block btn-ghost rounded-full px-3 py-1 text-xs whitespace-nowrap"
          >
            {theme === 'dark' ? t('themeDark') : t('themeLight')}
          </button>
          <button className="btn-ghost rounded-full px-2.5 py-1 text-xs" onClick={() => window.dispatchEvent(new Event('asr-toggle-lang'))}>
            {lang === 'ar' ? 'EN' : 'AR'}
          </button>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 pt-4 pb-24 relative">
        {tab === 'home' && <Home onCloneTask={addTask} searchTerm={searchTerm} />}
        {tab === 'ai' && <AiHub onAddTask={addTask} />}
        {tab === 'planner' && <WeeklyPlanner data={data} setData={setData} />}
        {tab === 'focus' && <div className="accent-emerald"><FocusPomodoro /><BioLab /></div>}
        {tab === 'profile' && <MyProfile />}
      </main>

      <nav className="fixed bottom-0 inset-x-0 z-30 border-t border-[var(--line)] backdrop-blur" style={{ background: 'var(--bg)' }}>
        <div className="max-w-3xl mx-auto grid grid-cols-5">
          {TABS.map((item) => {
            const Icon = item.icon;
            return (
              <button key={item.key} onClick={() => setTab(item.key)} className={`py-2.5 text-center text-[10px] transition min-w-0 ${tab === item.key ? 'text-[var(--sapphire)] font-semibold' : 'text-soft'}`}>
                <Icon size={18} className="mx-auto mb-1" strokeWidth={tab === item.key ? 2.4 : 1.8} />
                <span className="block truncate">{t(item.dict)}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {drawerOpen && (
        <div className="fixed inset-0 z-50" role="dialog" aria-modal="true">
          <button aria-label={t('close')} onClick={() => setDrawerOpen(false)} className="absolute inset-0 bg-black/50" />
          <aside className="drawer-panel absolute top-0 bottom-0 start-0 w-[min(86vw,340px)] p-5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[var(--line)] pb-4">
              <span className="font-semibold">WEXAPEX</span>
              <button onClick={() => setDrawerOpen(false)} className="btn-ghost rounded-full p-2"><X size={17} /></button>
            </div>
            <div className="mt-4 space-y-1">
              <button onClick={() => openTab('profile')} className="drawer-link"><UserCircle size={17} />{t('profile')}</button>
              <button onClick={() => { openTab('ai'); window.dispatchEvent(new Event('wexapex-open-notes')); }} className="drawer-link"><FileText size={17} />{t('notes')}</button>
              <button onClick={() => { openTab('home'); window.dispatchEvent(new Event('wexapex-show-saved')); }} className="drawer-link"><FileText size={17} />{t('saved')}</button>
              <button onClick={() => { openTab('profile'); window.dispatchEvent(new Event('wexapex-open-settings')); }} className="drawer-link"><Settings size={17} />{t('settings')}</button>
            </div>
            <button onClick={onLogout} className="drawer-link mt-5 border-t border-[var(--line)] pt-4 text-red-400"><Menu size={17} />{t('logOut')}</button>
          </aside>
        </div>
      )}
    </div>
  );
}

function Root() {
  const [entered, setEntered] = useState(() => !!(localStorage.getItem('asr-name') && localStorage.getItem('asr-email')));
  const logout = () => {
    localStorage.removeItem('asr-name');
    localStorage.removeItem('asr-email');
    setEntered(false);
  };
  return entered ? <Shell onLogout={logout} /> : <Entry onEnter={() => setEntered(true)} />;
}

export default function App() {
  return <I18nProvider><ThemeProvider><Root /></ThemeProvider></I18nProvider>;
}
