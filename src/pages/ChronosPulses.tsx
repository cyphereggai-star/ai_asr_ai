import { useMemo } from 'react';
import { useI18n, toArDigits } from '@/lib/i18n';
import { loadData, dayChain } from '@/lib/planner';
import { Ambient, Card } from '@/components/ui';
import { textToPng, downloadBlob } from '@/lib/exporters';

const DOMAINS = [
  { key: 'domainScientific', weight: 1 },
  { key: 'domainSports', weight: 0.6 },
  { key: 'domainWork', weight: 0.9 },
  { key: 'domainCoding', weight: 0.7 },
  { key: 'domainLife', weight: 0.5 },
] as const;

export default function ChronosPulses() {
  const { t, lang } = useI18n();
  const data = useMemo(() => loadData(), []);
  const chain = dayChain(data.logins);
  const num = (n: number | string) => (lang === 'ar' ? toArDigits(String(n)) : String(n));

  const doneByDomain: Record<string, number> = {};
  for (const tk of data.tasks) {
    if (!tk.done) continue;
    doneByDomain[tk.domain] = (doneByDomain[tk.domain] || 0) + 1;
  }
  const total = Object.values(doneByDomain).reduce((a, b) => a + b, 0);
  const overall = total === 0 ? 0 : Math.min(100, Math.round((total / 20) * 100));

  const share = () => {
    const lines = [
      `${t('wheelOfLife')} — ${overall}%`,
      ...DOMAINS.map((d) => `${t(d.key)}: ${num(Math.round(((doneByDomain[slug(d.key)] || 0) / Math.max(total, 1)) * 100) || 0)}%`),
      `${t('dayChain')}: ${num(chain)} ${t('days')}`,
      'AL-ASR AI',
    ];
    textToPng(`${t('appName')} — ${t('shareCard')}`, lines).then((b) => b && downloadBlob(b, 'al-asr-card.png'));
  };

  const hour = new Date().getHours();

  return (
    <div className="relative">
      <Ambient />
      <div className="relative z-10">
        <h2 className="text-lg font-bold">{t('chronosPulses')}</h2>
        <p className="text-xs text-soft mt-1">{t('pulsesHint')}</p>

        <div className="mt-4 flex items-end gap-1 h-32" dir="ltr">
          {Array.from({ length: 24 }, (_, h) => {
            const energy = Math.max(0.12, Math.sin(((h - 5) / 24) * Math.PI) ** 1.5);
            const isNow = h === hour;
            return (
              <div key={h} className="flex-1 flex flex-col items-center gap-1">
                <div
                  className="w-full rounded-t bg-[var(--accent)] transition-all"
                  style={{ height: `${energy * 100}%`, opacity: isNow ? 1 : 0.45 }}
                  title={`${String(h).padStart(2, '0')}:00`}
                />
                {(h % 6 === 0 || isNow) && <span className="text-[9px] text-soft">{num(h)}</span>}
              </div>
            );
          })}
        </div>

        <Card className="p-4 mt-5">
          <h3 className="text-sm font-bold tracking-widest accent-text">{t('wheelOfLife')}</h3>
          <div className="mt-3 space-y-2.5">
            {DOMAINS.map((d) => {
              const dev = total === 0 ? 0 : Math.round(((doneByDomain[slug(d.key)] || 0) / total) * 100) || 0;
              return (
                <div key={d.key}>
                  <div className="flex justify-between text-xs mb-1">
                    <span>{t(d.key)}</span>
                    <span className="text-soft">
                      {num(dev)}% {t('developedPct')}
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-[var(--accent-soft)] overflow-hidden">
                    <div
                      className="h-full bg-[var(--accent)] rounded-full transition-all duration-700"
                      style={{ width: `${Math.min(100, dev * d.weight * 100)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
          <p className="mt-3 text-xs text-soft">
            {t('developed')}: {num(overall)}%
          </p>
          <button onClick={share} className="btn-ghost rounded-xl px-4 py-2 text-sm mt-3">
            {t('downloadCard')}
          </button>
        </Card>
      </div>
    </div>
  );
}

function slug(uiKey: string): string {
  const map: Record<string, string> = {
    domainScientific: 'scientific',
    domainSports: 'sports',
    domainWork: 'work',
    domainCoding: 'coding',
    domainLife: 'life',
  };
  return map[uiKey] || uiKey;
}
