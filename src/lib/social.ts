import { antiTrash } from './shield';
import type { Lang } from './i18n';

export type PostTag = 'study' | 'coding' | 'sports' | 'discipline' | 'business';

export type SocialPost = {
  id: string;
  author_id: string;
  author_name: string;
  content: string;
  image_url: string | null;
  video_url: string | null;
  tag: PostTag;
  inspires: string[]; // reactor ids
  comments: { author: string; text: string; at: string }[];
  saves: string[]; // saver ids
  shares: number;
  created_at: string;
};

export type SocialStore = {
  posts: SocialPost[];
  follows: string[]; // author ids this user follows
};

const KEY = 'asr-social-v1';

const SEED_POSTS: Omit<SocialPost, 'id' | 'created_at' | 'inspires' | 'comments' | 'saves' | 'shares'>[] = [
  {
    author_id: 'seed-1',
    author_name: 'Yusuf',
    content: 'Finished 3 deep-work sessions before noon. The trick: phone in another room, one task on paper. Build your hour, do not spend it.',
    image_url: null,
    video_url: null,
    tag: 'discipline',
  },
  {
    author_id: 'seed-2',
    author_name: 'Mariam',
    content: 'Shared my full week of study: 2 hours of past papers daily beats 6 hours of re-reading. Retrieval is everything. My plan is clonable — ask me.',
    image_url: null,
    video_url: 'https://www.youtube.com/watch?v=Z-zNHHpXoMM',
    tag: 'study',
  },
  {
    author_id: 'seed-3',
    author_name: 'Omar',
    content: 'Shipped my first React component after 20 days of coding daily at 6am. Small reps compound. Who is building with me this week?',
    image_url: null,
    video_url: null,
    tag: 'coding',
  },
  {
    author_id: 'seed-4',
    author_name: 'Layla',
    content: '20 minutes of morning movement doubled my focus sessions this week. Train the body, the mind follows.',
    image_url: null,
    video_url: null,
    tag: 'sports',
  },
  {
    author_id: 'seed-5',
    author_name: 'Adam',
    content: 'Wrote my one-page business plan in a single focus session: who I serve, the problem, the price. Constraints create clarity.',
    image_url: null,
    video_url: null,
    tag: 'business',
  },
];

export function loadSocial(): SocialStore {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<SocialStore>;
      return {
        posts: (parsed.posts || []).map((p) => ({ ...p, comments: p.comments || [], saves: p.saves || [], shares: p.shares || 0 })),
        follows: parsed.follows || [],
      };
    }
  } catch {
    /* fallthrough to seed */
  }
  const now = Date.now();
  const store: SocialStore = {
    posts: SEED_POSTS.map((p, i) => ({
      ...p,
      id: `seed-${i + 1}`,
      inspires: [],
      comments: [],
      saves: [],
      shares: 0,
      created_at: new Date(now - (i + 1) * 3600_000).toISOString(),
    })),
    follows: [],
  };
  saveSocial(store);
  return store;
}

export function saveSocial(s: SocialStore) {
  localStorage.setItem(KEY, JSON.stringify(s));
}

const TAG_KEYWORDS: Record<PostTag, string[]> = {
  study: ['study', 'exam', 'notes', 'learn', 'school', 'university', 'flashcard', 'دراسة', 'امتحان', 'مذاكرة', 'جامعة', 'مدرسة'],
  coding: ['code', 'coding', 'react', 'python', 'javascript', 'build', 'app', 'bug', 'برمجة', 'كود', 'تطبيق', 'جافا'],
  sports: ['train', 'gym', 'run', 'workout', 'movement', 'sport', 'تمرين', 'رياضة', 'جيم', 'جري', 'حركة'],
  discipline: ['focus', 'habit', 'discipline', 'routine', 'wake', 'early', 'تركيز', 'انضباط', 'عادة', 'روتين', 'استيقاظ'],
  business: ['business', 'work', 'client', 'money', 'plan', 'sell', 'startup', 'أعمال', 'عمل', 'زبون', 'مال', 'مشروع', 'بيع'],
};

export function autoTag(text: string): PostTag {
  const lower = text.toLowerCase();
  let best: PostTag = 'discipline';
  let bestScore = 0;
  (Object.keys(TAG_KEYWORDS) as PostTag[]).forEach((tag) => {
    const score = TAG_KEYWORDS[tag].filter((w) => lower.includes(w)).length;
    if (score > bestScore) {
      best = tag;
      bestScore = score;
    }
  });
  return best;
}

export const TAG_DICT: Record<PostTag, string> = {
  study: 'tagStudy',
  coding: 'tagCoding',
  sports: 'tagSports',
  discipline: 'tagDiscipline',
  business: 'tagBusiness',
};

// Interest algorithm: rank by goal match + follows + freshness + inspires.
export function rankFeed(posts: SocialPost[], follows: string[], myId: string, goal: string): SocialPost[] {
  const goalWords = goal.toLowerCase().split(/\s+/).filter((w) => w.length > 2);
  const goalTags: PostTag[] = [];
  (Object.keys(TAG_KEYWORDS) as PostTag[]).forEach((tag) => {
    if (TAG_KEYWORDS[tag].some((kw) => goalWords.some((w) => kw.includes(w) || w.includes(kw)))) goalTags.push(tag);
  });

  const now = Date.now();
  const scored = posts.map((p) => {
    let score = 0;
    if (follows.includes(p.author_id)) score += 30;
    if (goalTags.includes(p.tag)) score += 25;
    const kwMatch = goalWords.filter((w) => p.content.toLowerCase().includes(w)).length;
    score += kwMatch * 6;
    score += Math.min(p.inspires.length, 10) * 3;
    if (p.author_id === myId) score += 8;
    const ageH = (now - new Date(p.created_at).getTime()) / 3600_000;
    score += Math.max(0, 12 - ageH * 0.5);
    if (!antiTrash(p.content).clean) score -= 100;
    return { p, score };
  });
  return scored.sort((a, b) => b.score - a.score).map((s) => s.p);
}

export function followerCounts(posts: SocialPost[]): Record<string, { posts: number; inspires: number }> {
  const out: Record<string, { posts: number; inspires: number }> = {};
  for (const p of posts) {
    if (!out[p.author_id]) out[p.author_id] = { posts: 0, inspires: 0 };
    out[p.author_id].posts++;
    out[p.author_id].inspires += p.inspires.length;
  }
  return out;
}

export function socialEmptyText(lang: Lang) {
  return lang === 'ar' ? 'لا منشورات بعد — كن أول بانٍ.' : 'No posts yet — be the first builder.';
}
