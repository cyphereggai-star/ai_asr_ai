import { useState } from 'react';
import { useI18n } from '@/lib/i18n';
import { localIdentity, saveName } from '@/lib/identity';
import { Ambient } from '@/components/ui';

export default function Entry({ onEnter }: { onEnter: () => void }) {
  const { t, lang, setLang } = useI18n();
  const [name, setName] = useState(localIdentity().name);
  const [err, setErr] = useState('');

  const submit = () => {
    const n = name.trim();
    if (!n) {
      setErr(lang === 'ar' ? 'اكتب اسمك أولًا' : 'Write your name first');
      return;
    }
    saveName(n);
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
        <div className="mt-3 inline-flex items-center gap-2 rounded-full border border-[var(--line)] px-3 py-1 text-xs accent-text">
          {t('bothBadge')}
        </div>
        <div className="mt-8 text-start">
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
            onKeyDown={(e) => e.key === 'Enter' && submit()}
            placeholder={t('chooseName')}
            className="mt-1 w-full surface rounded-xl px-4 py-3 bg-transparent outline-none focus:ring-2 focus:ring-[var(--accent)]"
          />
          {err && <p className="text-red-500 text-xs mt-1">{err}</p>}
          <button onClick={submit} className="mt-4 w-full btn-accent rounded-xl py-3 font-semibold">
            {t('enter')}
          </button>
          <p className="text-soft text-xs mt-3">{t('startHint')}</p>
        </div>
      </div>
    </div>
  );
}
