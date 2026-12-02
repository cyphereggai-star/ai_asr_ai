export function extractSentences(text: string): string[] {
  return text
    .replace(/\s+/g, ' ')
    .split(/(?<=[.!?؟।])\s+|[\n;]+/)
    .map((s) => s.trim())
    .filter((s) => s.split(' ').length >= 4);
}

function stopwords(langHint: 'en' | 'ar'): Set<string> {
  if (langHint === 'ar') {
    return new Set(['في', 'من', 'على', 'إلى', 'عن', 'أن', 'إن', 'هذا', 'هذه', 'التي', 'الذي', 'مع', 'كان', 'ما', 'لا', 'هو', 'هي', 'كما', 'بين', 'بعد', 'قبل', 'كل', 'أو']);
  }
  return new Set(['the', 'a', 'an', 'of', 'to', 'in', 'is', 'are', 'and', 'or', 'for', 'on', 'with', 'that', 'this', 'it', 'as', 'be', 'by', 'at', 'we', 'you', 'they', 'from', 'can', 'will', 'not']);
}

function keywords(text: string, langHint: 'en' | 'ar', n = 8): string[] {
  const stop = stopwords(langHint);
  const freq = new Map<string, number>();
  for (const w of text.toLowerCase().match(/[\p{L}\p{N}]+/gu) || []) {
    if (w.length < 3 || stop.has(w)) continue;
    freq.set(w, (freq.get(w) || 0) + 1);
  }
  return [...freq.entries()].sort((a, b) => b[1] - a[1]).slice(0, n).map(([w]) => w);
}

export type Takeaway = { title: string; detail: string };

export function takeaways(notes: string, lang: 'en' | 'ar'): Takeaway[] {
  const sents = extractSentences(notes).slice(0, 40);
  if (sents.length === 0) return [];
  const kw = keywords(notes, lang, 5);
  const scored = sents
    .map((s, i) => ({ s, i, score: kw.reduce((acc, k) => acc + (s.toLowerCase().includes(k) ? 1 : 0), 0) }))
    .sort((a, b) => b.score - a.score || a.i - b.i)
    .slice(0, 4);
  return scored
    .sort((a, b) => a.i - b.i)
    .map((x, idx) => ({
      title: `${idx + 1}. ${x.s.split(' ').slice(0, 6).join(' ')}…`,
      detail: x.s,
    }));
}

export type Flashcard = { q: string; a: string };

export function flashcards(notes: string, lang: 'en' | 'ar'): Flashcard[] {
  const sents = extractSentences(notes).slice(0, 20);
  const cards: Flashcard[] = [];
  const before = lang === 'ar' ? 'اشرح:' : 'Explain:';
  for (const s of sents) {
    const words = s.split(' ');
    const kw = keywords(s, lang, 2);
    if (kw.length === 0) continue;
    const q = `${before} ${kw[0]}${kw[1] ? ` / ${kw[1]}` : ''}?`;
    cards.push({ q, a: s });
    if (cards.length >= 6) break;
  }
  // fallback cloze cards from raw notes
  if (cards.length < 3) {
    const kw = keywords(notes, lang, 4);
    for (const k of kw) {
      const line = sents.find((s) => s.toLowerCase().includes(k));
      if (!line) continue;
      cards.push({
        q: lang === 'ar' ? `ما المرتبط بـ «${k}»؟` : `What is linked to "${k}"?`,
        a: line,
      });
      if (cards.length >= 5) break;
    }
  }
  return cards;
}

export type QuizQ = { q: string; options: string[]; answer: number };

export function quiz(notes: string, lang: 'en' | 'ar'): QuizQ[] {
  const sents = extractSentences(notes).slice(0, 30);
  const qs: QuizQ[] = [];
  const distractorPool = sents.filter((s) => s.length > 15);
  for (const s of sents) {
    if (qs.length >= 5) break;
    const kw = keywords(s, lang, 1)[0];
    if (!kw) continue;
    const correct = s;
    const wrongs = distractorPool.filter((d) => d !== correct).slice(0, 2);
    if (wrongs.length < 2) continue;
    const opts = [correct, ...wrongs];
    // deterministic shuffle based on keyword char code
    const seed = kw.charCodeAt(0) % 3;
    const answer = opts.findIndex((o) => o === correct);
    const shuffled = [...opts];
    const a = shuffled[0];
    shuffled[0] = shuffled[seed];
    shuffled[seed] = a;
    qs.push({
      q: lang === 'ar' ? `أي عبارة صحيحة وفق ملاحظاتك حول «${kw}»؟` : `Which statement matches your notes about "${kw}"?`,
      options: shuffled,
      answer: shuffled.findIndex((o) => o === correct) !== -1 ? shuffled.findIndex((o) => o === correct) : answer,
    });
  }
  return qs;
}
