import { useRef, useState } from 'react';
import { useI18n } from '@/lib/i18n';
import { localIdentity } from '@/lib/identity';
import { askAI, type ChatTurn } from '@/lib/pollinations';
import { hourByHourWeek, scheduleToText, type ScheduleItem } from '@/lib/aiEngine';
import { copyToClipboard, textToPng, textToPdf, downloadBlob } from '@/lib/exporters';
import { Ambient, Card } from '@/components/ui';
import Notebook from './Notebook';

type Msg = { role: 'user' | 'ai'; text: string; online?: boolean; attachment?: string; taskId?: string };
type DomainKey = 'scientific' | 'sports' | 'work' | 'coding' | 'life';

const DOMAINS: { key: DomainKey; dict: string }[] = [
  { key: 'scientific', dict: 'domainScientific' },
  { key: 'sports', dict: 'domainSports' },
  { key: 'work', dict: 'domainWork' },
  { key: 'coding', dict: 'domainCoding' },
  { key: 'life', dict: 'domainLife' },
];

export default function AiHub({ onAddTask }: { onAddTask: (title: string) => void }) {
  const { t, lang } = useI18n();
  const me = localIdentity();
  const [mode, setMode] = useState<'chat' | 'notebook'>('chat');
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [input, setInput] = useState('');
  const [attachment, setAttachment] = useState<string | null>(null);
  const [videoUrl, setVideoUrl] = useState('');
  const [domain, setDomain] = useState<DomainKey>('scientific');
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const [online, setOnline] = useState<boolean | null>(null);
  const [schedule, setSchedule] = useState<ScheduleItem[][] | null>(null);
  const [added, setAdded] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const dayNames =
    lang === 'ar'
      ? ['السبت', 'الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة']
      : ['Sat', 'Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri'];

  const send = async () => {
    const v = input.trim();
    if ((!v && !attachment && !videoUrl) || busy) return;
    const attachNote = [attachment, videoUrl.trim()].filter(Boolean).join(' | ');
    const full = attachNote ? `${v}\n[📎 ${attachNote}]` : v;
    setMsgs((m) => [...m, { role: 'user', text: full, attachment: attachNote || undefined }]);
    setInput('');
    setAttachment(null);
    setVideoUrl('');
    setBusy(true);
    setSchedule(null);

    if (/schedule|plan my week|جدول|خطتي الأسبوعية/i.test(v)) {
      const week = hourByHourWeek(domain, lang);
      setSchedule(week);
      setMsgs((m) => [
        ...m,
        {
          role: 'ai',
          text:
            lang === 'ar'
              ? 'جدول أسبوعي بالساعة جاهز — صدّره بالأزرار أدناه أو أضفه لمهامك.'
              : 'Hour-by-hour weekly schedule ready — export below or add it to your tasks.',
          online: online ?? true,
        },
      ]);
      setBusy(false);
      return;
    } // general questions flow straight to the live AI below

    const history: ChatTurn[] = msgs.slice(-6).map((m) => ({ role: m.role === 'user' ? 'user' : 'assistant', content: m.text }));
    const { text, online: wasOnline } = await askAI(v || t('attach'), lang, history, { name: me.name, goal: me.goal });
    setOnline(wasOnline);
    setMsgs((m) => [...m, { role: 'ai', text, online: wasOnline }]);
    setBusy(false);
  };

  const onFile = (f: File | null) => {
    if (!f) return;
    if (f.type.startsWith('image/')) {
      setAttachment(`${t('image')}: ${f.name}`);
      return;
    }
    if (f.size < 200 * 1024 && (f.type.startsWith('text/') || /\.(md|txt|csv)$/i.test(f.name))) {
      f.text().then((txt) => setInput((v) => (v ? `${v}\n${txt.slice(0, 4000)}` : txt.slice(0, 4000))));
      setAttachment(`${t('uploadText')}: ${f.name}`);
    } else {
      setAttachment(`${t('attach')}: ${f.name}`);
    }
  };

  const currentText = (): { title: string; lines: string[] } => {
    if (schedule) return { title: `${t('appName')} — ${t('generateSchedule')}`, lines: scheduleToText(schedule, dayNames).split('\n') };
    const convo = msgs.map((m) => `${m.role === 'user' ? 'You' : 'AI'}: ${m.text}`);
    return { title: `${t('appName')} — ${t('chatTitle')}`, lines: convo.length ? convo : [''] };
  };

  const doCopy = async () => {
    const { title, lines } = currentText();
    const ok = await copyToClipboard(`${title}\n\n${lines.join('\n')}`);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    }
  };

  const doPng = () => {
    const { title, lines } = currentText();
    textToPng(title, lines).then((b) => b && downloadBlob(b, 'al-asr-ai.png'));
  };

  const doPdf = () => {
    const { title, lines } = currentText();
    downloadBlob(textToPdf(title, lines), 'al-asr-ai.pdf');
  };

  const addToTasks = () => {
    const src = schedule
      ? `${t('weeklyPlan')} — ${t(DOMAINS.find((d) => d.key === domain)!.dict)}`
      : msgs.filter((m) => m.role === 'user').slice(-1)[0]?.text.split('\n')[0].slice(0, 80);
    if (!src) return;
    onAddTask(src);
    setAdded(src);
    setTimeout(() => setAdded(null), 2000);
  };

  return (
    <div className="relative accent-cyan">
      <Ambient />
      <div className="relative z-10">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold">{t('chatTitle')}</h2>
            <p className="text-xs text-soft">
              {online === false ? t('aiOffline') : online === true ? t('aiOnline') : t('chatHint')}
            </p>
          </div>
          <button onClick={() => setMode(mode === 'chat' ? 'notebook' : 'chat')} className="btn-ghost rounded-full px-4 py-1.5 text-xs">
            {mode === 'chat' ? t('notebookToggle') : t('chatMode')}
          </button>
        </div>

        {mode === 'notebook' ? (
          <div className="mt-3">
            <Notebook />
          </div>
        ) : (
          <>
            <div className="mt-2 flex flex-wrap gap-1.5 items-center">
              {DOMAINS.map((d) => (
                <button
                  key={d.key}
                  onClick={() => setDomain(d.key)}
                  className={`rounded-full px-2.5 py-1 text-[11px] ${d.key === domain ? 'btn-accent' : 'btn-ghost'}`}
                >
                  {t(d.dict)}
                </button>
              ))}
              <button
                onClick={() => {
                  const week = hourByHourWeek(domain, lang);
                  setSchedule(week);
                  setMsgs((m) => [
                    ...m,
                    {
                      role: 'ai',
                      text:
                        lang === 'ar'
                          ? `جدول أسبوعي بالساعة لمجال «${t(DOMAINS.find((d) => d.key === domain)!.dict)}» — جاهز للتصدير.`
                          : `Hour-by-hour weekly schedule for "${t(DOMAINS.find((d) => d.key === domain)!.dict)}" — ready to export.`,
                      online: online ?? true,
                    },
                  ]);
                }}
                className="rounded-full px-3 py-1 text-[11px] font-semibold border border-[var(--accent)] accent-text"
              >
                {t('generateSchedule')}
              </button>
            </div>

            <div className="mt-3 space-y-3 max-h-[42vh] overflow-y-auto pe-1">
              {msgs.length === 0 && <p className="text-soft text-sm text-center mt-6">{t('chatPlaceholder')}</p>}
              {msgs.map((m, i) => (
                <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div
                    className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm whitespace-pre-wrap ${
                      m.role === 'user' ? 'bg-[var(--accent)] text-[#04120a]' : 'surface'
                    }`}
                  >
                    {m.attachment && <span className="block text-[11px] opacity-70 mb-1">📎 {m.attachment}</span>}
                    {m.text}
                  </div>
                </div>
              ))}
              {busy && <p className="text-soft text-xs animate-pulse">{t('analyzing')}</p>}
            </div>

            <Card className="p-2 mt-2">
              <div className="flex items-end gap-2">
                <label className="btn-ghost rounded-xl px-3 py-2 text-sm cursor-pointer shrink-0" title={t('attach')}>
                  📎
                  <input
                    ref={fileRef}
                    type="file"
                    accept="image/*,text/*,.md,.txt,.csv"
                    className="hidden"
                    onChange={(e) => onFile(e.target.files?.[0] || null)}
                  />
                </label>
                <textarea
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      send();
                    }
                  }}
                  rows={1}
                  placeholder={t('chatPlaceholder')}
                  className="flex-1 bg-transparent outline-none resize-none py-2 text-sm max-h-24"
                />
                <button onClick={send} disabled={busy} className="btn-accent rounded-xl px-4 py-2 text-sm font-semibold shrink-0 disabled:opacity-50">
                  {t('send')}
                </button>
              </div>
              <input
                value={videoUrl}
                onChange={(e) => setVideoUrl(e.target.value)}
                placeholder={t('videoLink')}
                className="mt-1 w-full bg-transparent outline-none text-[11px] px-2 py-1 text-soft"
              />
              {(attachment || videoUrl) && (
                <p className="text-[11px] text-soft px-2">
                  📎 {attachment} {videoUrl}
                  <button
                    onClick={() => {
                      setAttachment(null);
                      setVideoUrl('');
                    }}
                    className="ms-2 underline"
                  >
                    ×
                  </button>
                </p>
              )}
            </Card>

            <div className="grid grid-cols-4 gap-2 mt-2 pb-3">
              <button onClick={addToTasks} className="btn-accent rounded-xl py-2 text-xs font-semibold">
                {added ? t('addedToTasks') : t('addTaskAi')}
              </button>
              <button onClick={doCopy} className="btn-ghost rounded-xl py-2 text-xs">
                {copied ? t('copied') : t('copyText')}
              </button>
              <button onClick={doPng} className="btn-ghost rounded-xl py-2 text-xs">
                {t('saveImage')}
              </button>
              <button onClick={doPdf} className="btn-ghost rounded-xl py-2 text-xs">
                {t('downloadPdf')}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
