import { useEffect, useState } from 'react';
import { BedDouble, Dumbbell, GlassWater } from 'lucide-react';
import { useI18n, toArDigits } from '@/lib/i18n';
import { loadData, saveData, todayISO, type AppData } from '@/lib/planner';
import { Card } from '@/components/ui';

type Bio = { water: number; movement: number; sleep: number; date: string };

const KEY = 'asr-bio-v1';

function loadBio(): Bio {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const b = JSON.parse(raw) as Bio;
      if (b.date === todayISO()) return b;
    }
  } catch {
    /* reset for a new day */
  }
  return { water: 0, movement: 0, sleep: 7, date: todayISO() };
}

export default function BioLab() {
  const { t, lang } = useI18n();
  const [bio, setBio] = useState<Bio>(() => loadBio());
  const [, setDataVersion] = useState(0);
  const num = (n: number | string) => (lang === 'ar' ? toArDigits(String(n)) : String(n));

  const update = (b: Bio) => {
    setBio(b);
    localStorage.setItem(KEY, JSON.stringify(b));
    const data: AppData = loadData();
    saveData(data); // touch today's login chain
    setDataVersion((v) => v + 1);
  };

  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(bio));
  }, [bio]);

  const score = Math.min(100, Math.round(((bio.water / 8) * 0.4 + (bio.movement / 30) * 0.3 + (bio.sleep / 8) * 0.3) * 100));

  return (
    <Card className="p-4 mt-4">
      <h3 className="text-sm font-bold accent-text">{t('bioLab')}</h3>
      <p className="text-[11px] text-soft mt-0.5">{t('bioLabHint')}</p>
      <div className="mt-3 space-y-3">
        <div>
          <div className="flex justify-between text-xs mb-1">
            <span className="flex items-center gap-1"><GlassWater size={14} />{t('water')}</span>
            <span className="text-soft">{num(bio.water)} / 8</span>
          </div>
          <div className="flex gap-1.5">
            {Array.from({ length: 8 }, (_, i) => (
              <button
                key={i}
                onClick={() => update({ ...bio, water: i + 1 === bio.water ? i : i + 1 })}
                className={`w-6 h-8 rounded-b-lg rounded-t-sm border transition ${
                  i < bio.water ? 'bg-[var(--accent)] border-transparent' : 'border-[var(--line)] opacity-50'
                }`}
                aria-label={`${i + 1}`}
              />
            ))}
          </div>
        </div>
        <div>
          <div className="flex justify-between text-xs mb-1">
            <span className="flex items-center gap-1"><Dumbbell size={14} />{t('movement')}</span>
            <span className="text-soft">{num(bio.movement)} / 30</span>
          </div>
          <input
            type="range"
            min={0}
            max={60}
            step={5}
            value={bio.movement}
            onChange={(e) => update({ ...bio, movement: Number(e.target.value) })}
            className="w-full accent-[var(--accent)]"
          />
        </div>
        <div>
          <div className="flex justify-between text-xs mb-1">
            <span className="flex items-center gap-1"><BedDouble size={14} />{t('sleep')}</span>
            <span className="text-soft">{num(bio.sleep)} h</span>
          </div>
          <input
            type="range"
            min={0}
            max={12}
            step={0.5}
            value={bio.sleep}
            onChange={(e) => update({ ...bio, sleep: Number(e.target.value) })}
            className="w-full accent-[var(--accent)]"
          />
        </div>
      </div>
      <div className="mt-3 flex items-center justify-between">
        <p className="text-xs text-soft">{t('bioSaved')}</p>
        <span className="text-sm font-bold accent-text">{num(score)}%</span>
      </div>
      <div className="mt-1 h-2 rounded-full bg-[var(--accent-soft)] overflow-hidden">
        <div className="h-full bg-[var(--accent)] rounded-full transition-all duration-500" style={{ width: `${score}%` }} />
      </div>
    </Card>
  );
}
