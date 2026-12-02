const TRASH_EN = [
  'hate', 'stupid', 'idiot', 'kill', 'scam', 'loser', 'trash', 'dumb', 'worthless', 'give up', 'useless', 'revenge', 'insult',
];
const TRASH_AR = ['كراهية', 'غبي', 'أحمق', 'يقتل', 'نصب', 'فاشل', 'حطام', 'تافه', 'بلا قيمة', 'استسلام', 'انتقام', 'إهانة'];

const NOISE_HINTS = ['gossip', 'drama', 'meme only', 'clickbait', 'قيل وقال', 'فضيحة', 'مشاهير', 'هندسة اجتماعية'];

export type ShieldResult = { clean: boolean; constructive: boolean; reason?: string };

export function antiTrash(text: string): ShieldResult {
  const lower = text.toLowerCase();
  const hits = [...TRASH_EN, ...TRASH_AR].filter((w) => lower.includes(w));
  if (hits.length > 0) return { clean: false, constructive: false, reason: hits[0] };
  const constructive =
    text.trim().length > 12 ||
    ['plan', 'goal', 'learn', 'build', 'study', 'train', 'خطة', 'هدف', 'أتعلم', 'أبني', 'أدرس', 'تدرب'].some((w) =>
      lower.includes(w)
    );
  const noisy = NOISE_HINTS.some((w) => lower.includes(w));
  return { clean: true, constructive: constructive && !noisy };
}
