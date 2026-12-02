import { useRef, useState } from 'react';
import { useI18n, toArDigits } from '@/lib/i18n';
import { takeaways, flashcards, quiz, type Takeaway, type Flashcard, type QuizQ } from '@/lib/studyEngine';
import { Ambient, Card } from '@/components/ui';

export default function Notebook() {
  const { t, lang } = useI18n();
  const [notes, setNotes] = useState('');
  const [take, setTake] = useState<Takeaway[] | null>(null);
  const [cards, setCards] = useState<Flashcard[]>([]);
  const [qs, setQs] = useState<QuizQ[]>([]);
  const [flipped, setFlipped] = useState<Record<number, boolean>>({});
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [error, setError] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);
  const num = (n: number | string) => (lang === 'ar' ? toArDigits(String(n)) : String(n));

  const onFile = (f: File | null) => {
    if (!f) return;
    f.text().then((txt) => setNotes((v) => (v ? v + '\n' + txt : txt)));
  };

  const generate = () => {
    if (notes.trim().split(/\s+/).length < 12) {
      setError(t('emptyNotes'));
      return;
    }
    setError('');
    setTake(takeaways(notes, lang));
    setCards(flashcards(notes, lang));
    setQs(quiz(notes, lang));
    setFlipped({});
    setAnswers({});
  };

  const score = qs.reduce((acc, q, i) => acc + (answers[i] === q.answer ? 1 : 0), 0);

  return (
    <div className="relative">
      <Ambient />
      <div className="relative z-10">
        <h2 className="text-lg font-bold">{t('notebookTitle')}</h2>
        <p className="text-xs text-soft mt-1">{t('notebookHint')}</p>

        <Card className="p-4 mt-4">
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={6}
            placeholder={t('pasteNotes')}
            className="w-full surface rounded-xl px-3 py-2 bg-transparent outline-none focus:ring-2 focus:ring-[var(--accent)] text-sm resize-y"
          />
          <div className="mt-2 flex flex-wrap gap-2">
            <label className="btn-ghost rounded-lg px-3 py-1.5 text-xs cursor-pointer">
              {t('uploadText')}
              <input ref={fileRef} type="file" accept=".txt,.md,.csv,text/*" className="hidden" onChange={(e) => onFile(e.target.files?.[0] || null)} />
            </label>
            <button onClick={generate} className="btn-accent rounded-lg px-4 py-1.5 text-xs font-semibold">
              {t('generate')}
            </button>
          </div>
          {error && <p className="text-red-500 text-xs mt-2">{error}</p>}
        </Card>

        {take && take.length > 0 && (
          <Card className="p-4 mt-4">
            <h3 className="text-sm font-bold accent-text">{t('takeaways')}</h3>
            <ul className="mt-2 space-y-2">
              {take.map((x, i) => (
                <li key={i} className="text-sm">
                  <span className="font-semibold">{x.title}</span>
                  <p className="text-soft text-xs mt-0.5">{x.detail}</p>
                </li>
              ))}
            </ul>
          </Card>
        )}

        {cards.length > 0 && (
          <div className="mt-4">
            <h3 className="text-sm font-bold accent-text">{t('flashcards')}</h3>
            <div className="mt-2 grid gap-3 sm:grid-cols-2">
              {cards.map((c, i) => (
                <button
                  key={i}
                  onClick={() => setFlipped((f) => ({ ...f, [i]: !f[i] }))}
                  className="flip-scene text-start h-36"
                >
                  <div className={`flip-inner relative w-full h-full ${flipped[i] ? 'flipped' : ''}`}>
                    <div className="flip-face absolute inset-0 surface rounded-2xl p-4 flex flex-col justify-between">
                      <p className="text-sm font-semibold">{c.q}</p>
                      <span className="text-[11px] text-soft">{t('flip')}</span>
                    </div>
                    <div className="flip-face flip-back absolute inset-0 rounded-2xl p-4 bg-[var(--accent-soft)] border border-[var(--line)] overflow-hidden">
                      <p className="text-xs">{c.a}</p>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {qs.length > 0 && (
          <Card className="p-4 mt-4 mb-6">
            <h3 className="text-sm font-bold accent-text">{t('quiz')}</h3>
            <div className="mt-2 space-y-4">
              {qs.map((q, i) => {
                const picked = answers[i];
                return (
                  <div key={i}>
                    <p className="text-sm font-medium">
                      {num(i + 1)}. {q.q}
                    </p>
                    <div className="mt-1.5 space-y-1">
                      {q.options.map((o, oi) => {
                        const isPicked = picked === oi;
                        const reveal = picked !== undefined;
                        const isRight = oi === q.answer;
                        return (
                          <button
                            key={oi}
                            onClick={() => setAnswers((a) => ({ ...a, [i]: oi }))}
                            className={`block w-full text-start rounded-lg px-3 py-1.5 text-xs transition ${
                              reveal && isRight
                                ? 'bg-[var(--accent)] text-[#04120a] font-semibold'
                                : isPicked
                                  ? 'bg-red-500/20 text-red-400'
                                  : 'btn-ghost'
                            }`}
                          >
                            {o.slice(0, 90)}
                            {reveal && isRight && ` — ${t('correct')}`}
                            {reveal && isPicked && !isRight && ` — ${t('wrong')}`}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
            {Object.keys(answers).length > 0 && (
              <p className="mt-3 text-sm">
                {t('score')}: {num(score)} / {num(qs.length)}
              </p>
            )}
          </Card>
        )}
      </div>
    </div>
  );
}
