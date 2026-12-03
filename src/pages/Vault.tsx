import { useMemo } from 'react';
import { useI18n, toArDigits } from '@/lib/i18n';
import { loadData, dayChain } from '@/lib/planner';
import { Ambient, Card } from '@/components/ui';
import { textToPng, downloadBlob } from '@/lib/exporters';

const DOMAINS = [
  { key: 'domainScientific', slug: 'scientific', weight: 1 },
  { key: 'domainSports', slug: 'sports', weight: 0.6 },
  { key: 'domainWork', slug: 'work', weight: 0.9 },
  { key: 'domainCoding', slug: 'coding', weight: 0.7 },
  { key: 'domainLife', slug: 'life', weight: 0.5 },
] as const;

export default function Vault() {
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
  const overall = Math.min(100, Math.round((total / 20) * 100));
  const sessions = data.sessions.length;

  const skills = [
    { k: 'domainScientific', lv: Math.min(5, doneByDomain.scientific || 0) },
    { k: 'domainSports', lv: Math.min(5, doneByDomain.sports || 0) },
    { k: 'domainWork', lv: Math.min(5, doneByDomain.work || 0) },
    { k: 'domainCoding', lv: Math.min(5, doneByDomain.coding || 0) },
    { k: 'domainLife', lv: Math.min(5, doneByDomain.life || 0) },
  ];

  const rewards = [
    { on: total >= 1, k: 'achFirstTask', cost: '1' },
    { on: sessions >= 3, k: 'achHourglass', cost: '3' },
    { on: chain >= 3, k: 'achPublisher', cost: '3' },
    { on: chain >= 7, k: 'achWeek', cost: '7' },
  ];

  const share = () => {
    const lines = [
      `${t('wheelOfLife')} — ${num(overall)}%`,
      `${t('dayChain')}: ${num(chain)} ${t('days')}`,
      `${t('sessionsToday')}: ${num(sessions)}`,
      'AL-ASR AI',
    ];
    textToPng(`${t('appName')} — ${t('shareCard')}`, lines).then((b) => b && downloadBlob(b, 'al-asr-vault.png'));
  };

  const hour = new Date().getHours();

  return (
    <div className="relative">
      <Ambient />
      <div className="relative z-10">
        <h2 className="text-lg font-bold">{t('tabVault')}</h2>
        <p className="text-xs text-soft mt-1">{t('pulsesHint')}</p>

        <div className="mt-4 flex items-end gap-1 h-28" dir="ltr">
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

        <div className="mt-4 grid grid-cols-3 gap-2 text-center">
          <Card className="py-3">
            <p className="text-xl font-bold accent-text">{num(chain)}</p>
            <p className="text-[10px] text-soft">{t('dayChain')}</p>
          </Card>
          <Card className="py-3">
            <p className="text-xl font-bold accent-text">{num(sessions)}</p>
            <p className="text-[10px] text-soft">{t('sessionsToday')}</p>
          </Card>
          <Card className="py-3">
            <p className="text-xl font-bold accent-text">{num(overall)}%</p>
            <p className="text-[10px] text-soft">{t('developedPct')}</p>
          </Card>
        </div>

        <Card className="p-4 mt-4">
          <h3 className="text-sm font-bold tracking-widest accent-text">{t('wheelOfLife')}</h3>
          <div className="mt-3 space-y-2.5">
            {DOMAINS.map((d) => {
              const dev = total === 0 ? 0 : Math.round(((doneByDomain[d.slug] || 0) / total) * 100) || 0;
              return (
                <div key={d.key}>
                  <div className="flex justify-between text-xs mb-1">
                    <span>{t(d.key)}</span>
                    <span className="text-soft">{num(dev)}% {t('developedPct')}</span>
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
        </Card>

        <Card className="p-4 mt-4">
          <h3 className="text-sm font-bold accent-text">{t('rank')}</h3>
          <div className="mt-3 space-y-3">
            {skills.map((s) => (
              <div key={s.k}>
                <div className="flex justify-between text-xs mb-1">
                  <span>{t(s.k)}</span>
                  <span className="text-soft">{'▮'.repeat(Math.max(s.lv, 0))}{'▯'.repeat(5 - s.lv)}</span>
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-4 mt-4 mb-6">
          <h3 className="text-sm font-bold accent-text">{t('achievements')}</h3>
          <div className="mt-3 flex flex-wrap gap-2">
            {rewards.map((r, i) => (
              <span key={i} className={`rounded-full px-3 py-1.5 text-xs ${r.on ? 'btn-accent font-semibold' : 'btn-ghost opacity-40'}`}>
                {r.on ? '🏆' : '🔒'} {t(r.k)}
              </span>
            ))}
          </div>
          <button onClick={share} className="btn-ghost rounded-xl px-4 py-2 text-sm mt-4">
            {t('downloadCard')}
          </button>
        </Card>
      </div>
    </div>
  );
}
