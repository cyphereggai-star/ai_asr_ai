import { useEffect, useMemo, useState } from 'react';
import { useI18n } from '@/lib/i18n';
import { useTheme } from '@/lib/theme';
import { Ambient } from '@/components/ui';
import { loadData, saveData, todayISO, type AppData } from '@/lib/planner';
import { localIdentity } from '@/lib/identity';
import { chime, tick } from '@/lib/audio';
import { smartNudge } from '@/lib/notify';

const FOCUS_SECONDS = 25 * 60;

export default function FocusPomodoro() {
  const { t, lang } = useI18n();
  const { theme, toggle } = useTheme();
  const [seconds, setSeconds] = useState(FOCUS_SECONDS);
  const [running, setRunning] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [data, setData] = useState<AppData>(() => loadData());

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.altKey && (e.key === 'b' || e.key === 'B')) {
        e.preventDefault();
        setHidden((h) => !h);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      setSeconds((s) => {
        if (s <= 1) {
          clearInterval(id);
          setRunning(false);
          chime();
          const iso = todayISO();
          setData((d) => {
            const next = { ...d, sessions: [...new Set([...d.sessions, iso])] };
            saveData(next);
            return next;
          });
          smartNudge('AL-ASR AI', t('done') + ' — ' + t('deepWork'));
          return 0;
        }
        if (s % 60 === 0) tick();
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [running, t]);

  const mm = String(Math.floor(seconds / 60)).padStart(2, '0');
  const ss = String(seconds % 60).padStart(2, '0');
  const sessionsToday = data.sessions.filter((s) => s === todayISO()).length;
  const progress = 1 - seconds / FOCUS_SECONDS;

  const label = running ? t('pause') : seconds === 0 ? t('reset') : t('start');

  const dial = useMemo(() => {
    const r = 88;
    const c = 2 * Math.PI * r;
    return { r, c };
  }, []);

  return (
    <div className={`relative max-w-md mx-auto ${hidden ? 'stealth-hidden' : ''}`}>
      {hidden && (
        <div className="stealth-veil fixed inset-0 z-50 bg-[var(--bg)] flex items-center justify-center">
          <p className="text-soft text-sm animate-pulse">{t('stealthOn')}</p>
        </div>
      )}
      <Ambient />
      <div className="relative z-10">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold tracking-widest accent-text">{t('focus01')} 01</h2>
            <p className="text-xs text-soft">{t('deepWork')}</p>
          </div>
          <button
            onClick={(e) => {
              const r = (e.target as HTMLElement).getBoundingClientRect();
              toggle({ x: r.left + r.width / 2, y: r.top + r.height / 2 });
            }}
            className="btn-ghost rounded-full px-4 py-1.5 text-sm"
          >
            {theme === 'dark' ? t('themeDark') : t('themeLight')}
          </button>
        </div>

        <div className="mt-6 flex flex-col items-center">
          <div className="relative w-56 h-56">
            <svg viewBox="0 0 200 200" className="w-full h-full -rotate-90">
              <circle cx="100" cy="100" r={dial.r} fill="none" stroke="var(--line)" strokeWidth="8" />
              <circle
                cx="100"
                cy="100"
                r={dial.r}
                fill="none"
                stroke="var(--accent)"
                strokeWidth="8"
                strokeLinecap="round"
                strokeDasharray={dial.c}
                strokeDashoffset={dial.c * (1 - progress)}
                style={{ transition: 'stroke-dashoffset 1s linear' }}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-4xl font-bold tabular-nums">
                {mm}:{ss}
              </span>
              <span className="text-xs text-soft mt-1">{running ? t('deepWork') : t('ready')}</span>
            </div>
          </div>

          <div className="mt-6 flex items-center gap-3">
            <button
              onClick={() => {
                if (seconds === 0) setSeconds(FOCUS_SECONDS);
                setRunning((r) => !r);
              }}
              className="btn-accent rounded-xl px-8 py-3 font-semibold min-w-32"
            >
              {label}
            </button>
            <button
              onClick={() => {
                setRunning(false);
                setSeconds(FOCUS_SECONDS);
              }}
              className="btn-ghost rounded-xl px-5 py-3"
            >
              {t('reset')}
            </button>
          </div>
          <p className="text-soft text-xs mt-4">
            {sessionsToday} {t('sessionsToday')}
          </p>
          <p className="text-soft text-xs mt-6 opacity-70">{t('stealthHint')}</p>
        </div>
      </div>
    </div>
  );
}


