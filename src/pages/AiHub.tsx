import { useEffect, useRef, useState } from 'react';
import { Copy, FileDown, ImagePlus, Paperclip, SendHorizonal, Sparkles } from 'lucide-react';
import { useI18n } from '@/lib/i18n';
import { localIdentity } from '@/lib/identity';
import { askAI, type ChatTurn } from '@/lib/pollinations';
import { copyToClipboard, textToPng, textToPdf, downloadBlob } from '@/lib/exporters';
import { loadData, saveData, todayISO, type AppData } from '@/lib/planner';
import { Card } from '@/components/ui';
import Notebook from './Notebook';

type Msg = { role: 'user' | 'ai'; text: string; online?: boolean; attachment?: string; imageUrl?: string };

const IMAGE_ENDPOINT = 'https://image.pollinations.ai/prompt/';

// Single-Entry Rule: one sentence routes to Planner / Finance / Bio-Health, else answers as AI.
function routeEntry(text: string): { kind: 'task' | 'expense' | 'sleep' | 'none'; payload?: string; amount?: number; hours?: number } {
  const sleepMatch = text.match(/(?:slept|sleep|نمت|نوم)\D{0,12}(\d{1,2}(?:[.,]\d)?)/i);
  const amountMatch = text.match(/(?:spent|paid|expense|صرفت|دفعت|مصروف)\D{0,20}(\d+(?:[.,]\d)?)/i) || text.match(/(\d+(?:[.,]\d)?)\s*(?:ر\.س|ريال|SAR|جنيه|درهم|\$)/i);
  if (sleepMatch) return { kind: 'sleep', hours: parseFloat(sleepMatch[1].replace(',', '.')) };
  if (amountMatch) return { kind: 'expense', amount: parseFloat(amountMatch[1].replace(',', '.')), payload: text.trim() };
  return { kind: 'none' };
}

function applyRouting(text: string): 'task' | 'expense' | 'sleep' | 'none' {
  const r = routeEntry(text);
  if (r.kind === 'none') return 'none';
  const data: AppData = loadData();
  if (r.kind === 'expense' && r.amount) {
    const next = { ...data, expenses: [...data.expenses, { id: crypto.randomUUID(), amount: r.amount, category: 'core', note: text.slice(0, 80), date: todayISO() }] };
    saveData(next);
    return 'expense';
  }
  if (r.kind === 'sleep' && r.hours !== undefined) {
    const raw = localStorage.getItem('asr-bio-v1');
    const bio = raw ? JSON.parse(raw) : { water: 0, movement: 0, sleep: r.hours, date: todayISO() };
    bio.sleep = r.hours;
    bio.date = todayISO();
    localStorage.setItem('asr-bio-v1', JSON.stringify(bio));
    return 'sleep';
  }
  return 'none';
}

export default function AiHub({ onAddTask }: { onAddTask: (title: string) => void }) {
  const { t, lang } = useI18n();
  const me = localIdentity();
  const [mode, setMode] = useState<'chat' | 'notebook'>('chat');
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [input, setInput] = useState('');
  const [imagePrompt, setImagePrompt] = useState('');
  const [showImageBar, setShowImageBar] = useState(false);
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const [routed, setRouted] = useState<'task' | 'expense' | 'sleep' | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const open = () => setMode('notebook');
    window.addEventListener('wexapex-open-notes', open);
    return () => window.removeEventListener('wexapex-open-notes', open);
  }, []);

  const send = async () => {
    const v = input.trim();
    if (!v || busy) return;
    setMsgs((m) => [...m, { role: 'user', text: v }]);
    setInput('');
    setBusy(true);

    // Single-Entry Rule routing
    if (v.length < 160) {
      const data: AppData = loadData();
      const taskish = /^(?:task|todo|مهمة|ذكّرني|تذكير|خطة|plan|add)\b/i.test(v) || /^[\p{L}\s]{3,60}$/u.test(v.trim());
      if (taskish && /\b(task|todo|مهمة|خطة)\b/i.test(v)) {
        onAddTask(v.replace(/\b(task|todo|مهمة|خطة)\b:?/i, '').trim() || v);
        setRouted('task');
        setBusy(false);
        return;
      }
      const r = routeEntry(v);
      if (r.kind === 'expense' && r.amount) {
        const next = { ...data, expenses: [...data.expenses, { id: crypto.randomUUID(), amount: r.amount, category: 'core', note: v.slice(0, 80), date: todayISO() }] };
        saveData(next);
        setRouted('expense');
        setBusy(false);
        return;
      }
      if (r.kind === 'sleep' && r.hours !== undefined) {
        const raw = localStorage.getItem('asr-bio-v1');
        const bio = raw ? JSON.parse(raw) : { water: 0, movement: 0, sleep: r.hours, date: todayISO() };
        bio.sleep = r.hours;
        bio.date = todayISO();
        localStorage.setItem('asr-bio-v1', JSON.stringify(bio));
        setRouted('sleep');
        setBusy(false);
        return;
      }
    }

    const history: ChatTurn[] = msgs.slice(-6).map((m) => ({ role: m.role === 'user' ? 'user' : 'assistant', content: m.text }));
    const { text, online: wasOnline } = await askAI(v, lang, history, { name: me.name, goal: me.goal });
    setMsgs((m) => [...m, { role: 'ai', text, online: wasOnline }]);
    setBusy(false);
  };

  const onFile = (f: File | null) => {
    if (!f) return;
    if (f.size < 200 * 1024 && (f.type.startsWith('text/') || /\.(md|txt|csv)$/i.test(f.name))) {
      f.text().then((txt) => setInput((v) => (v ? `${v}\n${txt.slice(0, 4000)}` : txt.slice(0, 4000))));
    } else {
      setInput((v) => (v ? `${v}\n[${t('attach')}: ${f.name}]` : `[${t('attach')}: ${f.name}]`));
    }
  };

  const generateImage = () => {
    const p = imagePrompt.trim();
    if (!p) return;
    const url = `${IMAGE_ENDPOINT}${encodeURIComponent(p)}?width=768&height=768&nologo=true`;
    setMsgs((m) => [...m, { role: 'user', text: `${t('generateImage')}: ${p}` }, { role: 'ai', text: p, imageUrl: url }]);
    setImagePrompt('');
    setShowImageBar(false);
  };

  const lastAiText = (): { title: string; lines: string[] } => {
    const last = [...msgs].reverse().find((m) => m.role === 'ai' && m.text);
    const lines = last ? last.text.split('\n') : [''];
    return { title: `WEXAPEX — ${t('chatTitle')}`, lines };
  };

  const doCopy = async () => {
    const { title, lines } = lastAiText();
    const ok = await copyToClipboard(`${title}\n\n${lines.join('\n')}`);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    }
  };

  const doPng = () => {
    const { title, lines } = lastAiText();
    textToPng(title, lines).then((b) => b && downloadBlob(b, 'wexapex-core.png'));
  };

  const doPdf = () => {
    const { title, lines } = lastAiText();
    downloadBlob(textToPdf(title, lines), 'wexapex-core.pdf');
  };

  return (
    <div className="relative accent-sapphire">
      <div className="relative z-10">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold flex items-center gap-2">
              <Sparkles size={18} className="accent-text" />
              {t('chatTitle')}
            </h2>
            <p className="text-xs text-soft">{t('coreHint')}</p>
          </div>
          <button onClick={() => setMode(mode === 'chat' ? 'notebook' : 'chat')} className="btn-ghost rounded-full px-4 py-1.5 text-xs shrink-0">
            {mode === 'chat' ? t('notebookToggle') : t('chatMode')}
          </button>
        </div>

        <Card className="p-3 mt-3">
          <p className="text-xs font-semibold accent-text">{t('singleEntry')}</p>
          <p className="text-[11px] text-soft mt-0.5">
            {t('routeTask')} · {t('routeExpense')} · {t('routeHealth')}
          </p>
        </Card>

        {routed && (
          <div className="mt-2 text-[11px] accent-text surface rounded-lg px-3 py-2">
            {routed === 'task' ? t('routeTask') : routed === 'expense' ? t('routeExpense') : t('routeHealth')}
            <button onClick={() => setRouted(null)} className="ms-2 underline">{t('close')}</button>
          </div>
        )}

        {mode === 'notebook' ? (
          <div className="mt-3">
            <Notebook />
          </div>
        ) : (
          <>
            <div className="mt-3 space-y-3 max-h-[42vh] overflow-y-auto pe-1">
              {msgs.length === 0 && <p className="text-soft text-sm text-center mt-6">{t('askAnything')}</p>}
              {msgs.map((m, i) => (
                <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div
                    className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm whitespace-pre-wrap ${
                      m.role === 'user' ? 'bg-[var(--sapphire)] text-white' : 'surface'
                    }`}
                  >
                    {m.attachment && <span className="block text-[11px] opacity-70 mb-1">{m.attachment}</span>}
                    {m.text}
                    {m.imageUrl && (
                      <img
                        src={m.imageUrl}
                        alt={m.text}
                        className="mt-2 rounded-xl w-full max-w-xs border border-[var(--line)]"
                        loading="lazy"
                      />
                    )}
                  </div>
                </div>
              ))}
              {busy && <p className="text-soft text-xs animate-pulse">{t('analyzing')}</p>}
            </div>

            {showImageBar && (
              <div className="mt-2 flex gap-2">
                <input
                  value={imagePrompt}
                  onChange={(e) => setImagePrompt(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && generateImage()}
                  placeholder={t('imagePrompt')}
                  className="flex-1 surface rounded-xl px-3 py-2 bg-transparent outline-none focus:ring-2 focus:ring-[var(--accent)] text-sm"
                />
                <button onClick={generateImage} className="btn-accent rounded-xl px-4 py-2 text-sm font-semibold">
                  {t('generateImage')}
                </button>
              </div>
            )}

            <Card className="p-2 mt-2">
              <div className="flex items-end gap-2">
                <button onClick={() => setShowImageBar((s) => !s)} className="icon-button" title={t('generateImage')}>
                  <ImagePlus size={18} />
                </button>
                <label className="icon-button cursor-pointer" title={t('attach')}>
                  <Paperclip size={18} />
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
                  placeholder={t('corePlaceholder')}
                  className="flex-1 bg-transparent outline-none resize-none py-2 text-sm max-h-24"
                />
                <button onClick={send} disabled={busy} className="btn-accent rounded-xl px-4 py-2 text-sm font-semibold shrink-0 disabled:opacity-50">
                  <SendHorizonal size={16} />
                </button>
              </div>
            </Card>

            <div className="grid grid-cols-3 gap-2 mt-2 pb-3">
              <button onClick={doCopy} className="btn-ghost rounded-xl py-2 text-xs flex items-center justify-center gap-1">
                <Copy size={13} />
                {copied ? t('copied') : t('copyText')}
              </button>
              <button onClick={doPng} className="btn-ghost rounded-xl py-2 text-xs flex items-center justify-center gap-1">
                {t('saveImage')}
              </button>
              <button onClick={doPdf} className="btn-ghost rounded-xl py-2 text-xs flex items-center justify-center gap-1">
                <FileDown size={13} />
                {t('downloadPdf')}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
