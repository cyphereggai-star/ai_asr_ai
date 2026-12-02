import { useEffect, useState } from 'react';
import { useI18n, toArDigits } from '@/lib/i18n';
import { loadData, saveData, todayISO, DAYS_EN, DAYS_AR, dayChain, type Task, type Domain, type AppData } from '@/lib/planner';
import { Ambient, Card } from '@/components/ui';
import { askNotificationPermission, smartNudge } from '@/lib/notify';

const todayIdx = () => (new Date().getDay() + 1) % 7;

const DOMAIN_KEYS: Record<Domain, string> = {
  scientific: 'domainScientific',
  sports: 'domainSports',
  work: 'domainWork',
  coding: 'domainCoding',
  life: 'domainLife',
};

const STARTERS: { en: string; ar: string; domain: Domain }[] = [
  { en: 'Plan tomorrow in 10 minutes', ar: 'خطّط للغد في ١٠ دقائق', domain: 'life' },
  { en: 'One deep-work session (25 min)', ar: 'جلسة عمل عميق واحدة (٢٥ دقيقة)', domain: 'work' },
  { en: 'Move your body for 20 minutes', ar: 'حرّك جسمك ٢٠ دقيقة', domain: 'sports' },
];

export default function WeeklyPlanner({ data, setData }: { data: AppData; setData: (d: AppData) => void }) {
  const { t, lang } = useI18n();
  const [title, setTitle] = useState('');
  const [domain, setDomain] = useState<Domain>('scientific');
  const [day, setDay] = useState(todayIdx);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    let cancelled = false;
    askNotificationPermission().then((ok) => {
      if (!cancelled) setEnabled(ok);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const add = () => {
    const v = title.trim();
    if (!v) return;
    const task: Task = { id: crypto.randomUUID(), title: v, day, domain, done: false };
    const next = { ...data, tasks: [...data.tasks, task] };
    setData(next);
    saveData(next);
    setTitle('');
    smartNudge('AL-ASR AI', (lang === 'ar' ? 'مهمة جديدة: ' : 'New task: ') + v);
  };

  const toggle = (id: string) => {
    const tasks = data.tasks.map((tk) => (tk.id === id ? { ...tk, done: !tk.done } : tk));
    const next = { ...data, tasks };
    setData(next);
    saveData(next);
  };

  const clearDone = () => {
    const next = { ...data, tasks: data.tasks.filter((tk) => !tk.done) };
    setData(next);
    saveData(next);
  };

  const dayNames = lang === 'ar' ? DAYS_AR : DAYS_EN;
  const todayTasks = data.tasks.filter((tk) => tk.day === day);
  const open = todayTasks.filter((tk) => !tk.done);
  const allDone = todayTasks.length > 0 && open.length === 0;
  const num = (n: number | string) => (lang === 'ar' ? toArDigits(String(n)) : String(n));

  return (
    <div className="relative">
      <Ambient />
      <div className="relative z-10">
        <h2 className="text-lg font-bold">{t('week1')}</h2>

        <Card className="p-4 mt-4">
          <div className="flex flex-wrap gap-2">
            {dayNames.map((d, i) => (
              <button
                key={d}
                onClick={() => setDay(i)}
                className={`rounded-full px-3 py-1 text-xs transition ${
                  i === day ? 'btn-accent font-semibold' : 'btn-ghost'
                }`}
              >
                {d}
              </button>
            ))}
          </div>
          <div className="mt-3 flex gap-2">
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && add()}
              placeholder={t('taskPlaceholder')}
              className="flex-1 surface rounded-xl px-3 py-2 bg-transparent outline-none focus:ring-2 focus:ring-[var(--accent)] text-sm"
            />
            <button onClick={add} className="btn-accent rounded-xl px-4 py-2 text-sm font-semibold">
              {t('addTask')}
            </button>
          </div>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {(Object.keys(DOMAIN_KEYS) as Domain[]).map((d) => (
              <button
                key={d}
                onClick={() => setDomain(d)}
                className={`rounded-full px-2.5 py-1 text-[11px] transition ${
                  d === domain ? 'btn-accent' : 'btn-ghost'
                }`}
              >
                {t(DOMAIN_KEYS[d])}
              </button>
            ))}
          </div>
        </Card>

        <Card className="p-4 mt-4">
          <h3 className="text-sm font-semibold">
            {t('todayFocus')} — {dayNames[day]}
          </h3>
          {allDone && <p className="mt-2 text-sm accent-text font-medium">{t('prioritiesClosed')}</p>}
          <ul className="mt-2 space-y-2">
            {todayTasks.length === 0 && <li className="text-soft text-sm">{t('taskPlaceholder')}</li>}
            {todayTasks.map((tk) => (
              <li key={tk.id} className="flex items-center gap-3">
                <input
                  type="checkbox"
                  checked={tk.done}
                  onChange={() => toggle(tk.id)}
                  className="accent-[var(--accent)] w-4 h-4"
                />
                <span className={`text-sm flex-1 ${tk.done ? 'line-through text-soft' : ''}`}>{tk.title}</span>
                <span className="text-[11px] text-soft">{t(DOMAIN_KEYS[tk.domain])}</span>
              </li>
            ))}
          </ul>
          {data.tasks.some((tk) => tk.done) && (
            <button onClick={clearDone} className="mt-3 text-xs text-soft underline">
              {t('clearDone')}
            </button>
          )}
        </Card>

        <Card className="p-4 mt-4">
          <ul className="space-y-1.5">
            {STARTERS.map((s, i) => (
              <li key={i} className="text-sm text-soft flex items-center gap-2">
                <span className="accent-text font-semibold">{num(i + 1)}.</span>
                {lang === 'ar' ? s.ar : s.en}
              </li>
            ))}
          </ul>
        </Card>

        <p className="mt-4 text-xs text-soft">
          {enabled ? t('notifOn') : t('notifAsk')} · {t('offlineReady')}
        </p>
        <p className="mt-1 text-xs text-soft">
          {t('dayChain')}: {num(dayChain(data.logins))} {t('days')}
        </p>
        <p className="mb-4 text-xs text-soft opacity-60">{todayISO()}</p>
      </div>
    </div>
  );
}
