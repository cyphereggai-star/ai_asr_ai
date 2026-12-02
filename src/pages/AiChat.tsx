import { useRef, useState } from 'react';
import { useI18n } from '@/lib/i18n';
import { offlineReply, hourByHourWeek, scheduleToText, type ScheduleItem } from '@/lib/aiEngine';
import { copyToClipboard, textToPng, textToPdf, downloadBlob } from '@/lib/exporters';
import { Ambient, Card } from '@/components/ui';

type Msg = { role: 'user' | 'ai'; text: string; attachment?: { name: string; kind: string } };
type DomainKey = 'scientific' | 'sports' | 'work' | 'coding' | 'life';

const DOMAINS: { key: DomainKey; dict: string }[] = [
  { key: 'scientific', dict: 'domainScientific' },
  { key: 'sports', dict: 'domainSports' },
  { key: 'work', dict: 'domainWork' },
  { key: 'coding', dict: 'domainCoding' },
  { key: 'life', dict: 'domainLife' },
];

export default function AiChat() {
  const { t, lang } = useI18n();
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [input, setInput] = useState('');
  const [attachment, setAttachment] = useState<{ name: string; kind: string } | null>(null);
  const [domain, setDomain] = useState<DomainKey>('scientific');
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const [schedule, setSchedule] = useState<ScheduleItem[][] | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const dayNames = lang === 'ar'
    ? ['السبت', 'الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة']
    : ['Sat', 'Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri'];

  const send = () => {
    const v = input.trim();
    if (!v && !attachment) return;
    const userMsg: Msg = { role: 'user', text: v, attachment: attachment || undefined };
    setMsgs((m) => [...m, userMsg]);
    setInput('');
    setBusy(true);
    const attText = attachment ? `\n[${attachment.kind}: ${attachment.name}]` : '';
    setTimeout(() => {
      setMsgs((m) => [...m, { role: 'ai', text: offlineReply(v + attText, lang) }]);
      setBusy(false);
    }, 500);
    setAttachment(null);
  };

  const onFile = (f: File | null) => {
    if (!f) return;
    const kind = f.type.startsWith('image/') ? 'image' : 'file';
    if (kind === 'file' && f.size < 200 * 1024 && f.type.startsWith('text/')) {
      f.text().then((txt) => {
        setInput((v) => (v ? v + '\n' + txt.slice(0, 4000) : txt.slice(0, 4000)));
      });
    }
    setAttachment({ name: f.name, kind });
  };

  const genSchedule = () => {
    const week = hourByHourWeek(domain, lang);
    setSchedule(week);
    setMsgs((m) => [
      ...m,
      {
        role: 'ai',
        text:
          lang === 'ar'
            ? `جدول أسبوعي بالساعة لمجال «${t(DOMAINS.find((d) => d.key === domain)!.dict)}» — جاهز للتصدير بالأزرار الثلاثة.`
            : `Hour-by-hour weekly schedule for "${t(DOMAINS.find((d) => d.key === domain)!.dict)}" — ready to export with the three buttons.`,
      },
    ]);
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

  return (
    <div className="relative flex flex-col h-[calc(100vh-190px)]">
      <Ambient />
      <div className="relative z-10 flex flex-col h-full">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold">{t('chatTitle')}</h2>
            <p className="text-xs text-soft">{t('chatHint')}</p>
          </div>
        </div>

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
          <button onClick={genSchedule} className="rounded-full px-3 py-1 text-[11px] font-semibold border border-[var(--accent)] accent-text">
            {t('generateSchedule')}
          </button>
        </div>

        <div className="flex-1 overflow-y-auto mt-3 space-y-3 pe-1">
          {msgs.length === 0 && (
            <p className="text-soft text-sm text-center mt-10">{t('chatPlaceholder')}</p>
          )}
          {msgs.map((m, i) => (
            <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div
                className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm whitespace-pre-wrap ${
                  m.role === 'user' ? 'bg-[var(--accent)] text-[#04120a]' : 'surface'
                }`}
              >
                {m.attachment && (
                  <span className="block text-[11px] opacity-70 mb-1">📎 {m.attachment.name}</span>
                )}
                {m.text}
              </div>
            </div>
          ))}
          {busy && <p className="text-soft text-xs animate-pulse">{t('analyzing')}</p>}
        </div>

        <Card className="p-2 mt-2 mb-2">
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
            <button onClick={send} className="btn-accent rounded-xl px-4 py-2 text-sm font-semibold shrink-0">
              {t('send')}
            </button>
          </div>
          {attachment && (
            <p className="text-[11px] text-soft mt-1 px-2">
              📎 {attachment.name}
              <button onClick={() => setAttachment(null)} className="ms-2 underline">
                ×
              </button>
            </p>
          )}
        </Card>

        <div className="grid grid-cols-3 gap-2 pb-3">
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
      </div>
    </div>
  );
}
