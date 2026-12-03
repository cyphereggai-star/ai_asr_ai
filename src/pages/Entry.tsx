import { useState } from 'react';
import { useI18n } from '@/lib/i18n';
import { localIdentity, saveProfile } from '@/lib/identity';
import { Ambient } from '@/components/ui';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function Entry({ onEnter }: { onEnter: () => void }) {
  const { t, lang, setLang } = useI18n();
  const existing = localIdentity();
  const [name, setName] = useState(existing.name);
  const [email, setEmail] = useState(existing.email);
  const [goal, setGoal] = useState(existing.goal);
  const [err, setErr] = useState('');

  const submit = () => {
    const n = name.trim();
    const e = email.trim();
    if (!n) {
      setErr(lang === 'ar' ? 'اكتب اسمك أولًا' : 'Write your name first');
      return;
    }
    if (!EMAIL_RE.test(e)) {
      setErr(t('invalidEmail'));
      return;
    }
    saveProfile({ name: n, email: e, goal: goal.trim() });
    onEnter();
  };

  return (
    <div className="h-screen overflow-hidden flex items-center justify-center relative">
      <Ambient />
      <button
        onClick={() => setLang(lang === 'ar' ? 'en' : 'ar')}
        className="absolute top-4 end-4 z-10 btn-ghost rounded-full px-4 py-1.5 text-sm"
      >
        {t('langLabel')}
      </button>
      <div className="relative z-10 w-full max-w-md px-6 text-center">
        <img src="/logo.png" alt="AL-ASR AI" className="w-12 h-12 object-contain mx-auto" />
        <h1 className="mt-3 text-3xl font-bold tracking-wide">{t('appName')}</h1>
        <p className="text-soft mt-1 text-sm">{t('tagline')}</p>
        <div className="mt-2 inline-flex items-center gap-2 rounded-full border border-[var(--line)] px-3 py-1 text-[11px] accent-text">
          {t('bothBadge')}
        </div>
        <div className="mt-6 text-start space-y-3">
          <div>
            <label className="text-xs text-soft" htmlFor="builder-name">
              {t('chooseName')}
            </label>
            <input
              id="builder-name"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setErr('');
              }}
              placeholder={t('chooseName')}
              className="mt-1 w-full surface rounded-xl px-4 py-2.5 bg-transparent outline-none focus:ring-2 focus:ring-[var(--accent)] text-sm"
            />
          </div>
          <div>
            <label className="text-xs text-soft" htmlFor="builder-email">
              {t('yourEmail')}
            </label>
            <input
              id="builder-email"
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setErr('');
              }}
              onKeyDown={(e) => e.key === 'Enter' && submit()}
              placeholder="name@mail.com"
              className="mt-1 w-full surface rounded-xl px-4 py-2.5 bg-transparent outline-none focus:ring-2 focus:ring-[var(--accent)] text-sm"
            />
          </div>
          <div>
            <label className="text-xs text-soft" htmlFor="builder-goal">
              {t('yourGoals')}
            </label>
            <input
              id="builder-goal"
              value={goal}
              onChange={(e) => setGoal(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && submit()}
              placeholder={t('yourGoals')}
              className="mt-1 w-full surface rounded-xl px-4 py-2.5 bg-transparent outline-none focus:ring-2 focus:ring-[var(--accent)] text-sm"
            />
          </div>
          {err && <p className="text-red-500 text-xs">{err}</p>}
          <button onClick={submit} className="w-full btn-accent rounded-xl py-3 font-semibold">
            {t('enter')}
          </button>
          <p className="text-soft text-[11px] text-center">{t('goalsHint')} · {t('startHint')}</p>
        </div>
      </div>
    </div>
  );
}
