import { useMemo, useState } from 'react';
import { useI18n, toArDigits } from '@/lib/i18n';
import { localIdentity } from '@/lib/identity';
import { antiTrash } from '@/lib/shield';
import {
  loadSocial,
  saveSocial,
  autoTag,
  rankFeed,
  TAG_DICT,
  followerCounts,
  socialEmptyText,
  type SocialPost,
  type PostTag,
  type SocialStore,
} from '@/lib/social';
import { Ambient, Card } from '@/components/ui';

const TAGS: PostTag[] = ['study', 'coding', 'sports', 'discipline', 'business'];

export default function EraFeed({ onCloneTask }: { onCloneTask: (title: string) => void }) {
  const { t, lang } = useI18n();
  const me = localIdentity();
  const [store, setStore] = useState<SocialStore>(() => loadSocial());
  const [text, setText] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [tag, setTag] = useState<PostTag>('discipline');
  const [shieldMsg, setShieldMsg] = useState<'clean' | 'dirty' | null>(null);
  const [view, setView] = useState<'foryou' | 'latest'>('foryou');
  const [error, setError] = useState('');

  const num = (n: number | string) => (lang === 'ar' ? toArDigits(String(n)) : String(n));

  const mutate = (fn: (s: SocialStore) => SocialStore) => {
    setStore((prev) => {
      const next = fn(prev);
      saveSocial(next);
      return next;
    });
  };

  const publish = () => {
    const shield = antiTrash(text);
    if (!shield.clean) {
      setShieldMsg('dirty');
      return;
    }
    setShieldMsg('clean');
    if (!text.trim()) return;
    const post: SocialPost = {
      id: crypto.randomUUID(),
      author_id: me.id,
      author_name: me.name || 'Builder',
      content: text.trim(),
      image_url: imageUrl,
      video_url: videoUrl.trim() || null,
      tag: autoTag(text) === 'discipline' && TAGS.includes(tag) ? tag : autoTag(text),
      inspires: [],
      created_at: new Date().toISOString(),
    };
    mutate((s) => ({ ...s, posts: [post, ...s.posts] }));
    setText('');
    setVideoUrl('');
    setImageUrl(null);
  };

  const onImage = (f: File | null) => {
    if (!f) return;
    if (f.size > 300 * 1024) {
      setError(lang === 'ar' ? 'الصورة أكبر من ٣٠٠ كيلوبايت — اختر صورة أصغر' : 'Image larger than 300KB — pick a smaller one');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => setImageUrl(String(reader.result));
    reader.readAsDataURL(f);
  };

  const inspire = (postId: string) => {
    mutate((s) => ({
      ...s,
      posts: s.posts.map((p) =>
        p.id === postId
          ? { ...p, inspires: p.inspires.includes(me.id) ? p.inspires.filter((r) => r !== me.id) : [...p.inspires, me.id] }
          : p
      ),
    }));
  };

  const follow = (authorId: string) => {
    mutate((s) => ({
      ...s,
      follows: s.follows.includes(authorId) ? s.follows.filter((f) => f !== authorId) : [...s.follows, authorId],
    }));
  };

  const ranked = useMemo(
    () => (view === 'foryou' ? rankFeed(store.posts, store.follows, me.id, me.goal) : [...store.posts].sort((a, b) => b.created_at.localeCompare(a.created_at))),
    [store, view, me]
  );

  const counts = useMemo(() => followerCounts(store.posts), [store]);
  const myInspires = store.posts.filter((p) => p.author_id === me.id).reduce((a, p) => a + p.inspires.length, 0);
  const myPosts = counts[me.id]?.posts || 0;
  const myFollowers = store.posts.some((p) => p.author_id === me.id) ? 1 + myInspires : 0;

  return (
    <div className="relative">
      <Ambient />
      <div className="relative z-10">
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <img src="/logo.png" alt="" className="w-11 h-11 object-contain rounded-2xl bg-[var(--accent-soft)] p-1.5" />
            <div className="flex-1">
              <p className="text-sm font-bold">{me.name || 'Builder'}</p>
              <p className="text-[11px] text-soft">
                {num(myFollowers)} {t('followers')} · ⚡ {num(myInspires)}
              </p>
            </div>
            <span className="text-[10px] rounded-full border border-[var(--line)] px-2 py-0.5 accent-text">{t('openProfile')}</span>
          </div>
        </Card>

        <Card className="p-4 mt-3">
          <textarea
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              setShieldMsg(null);
            }}
            rows={2}
            placeholder={t('postPlaceholder')}
            className="w-full surface rounded-xl px-3 py-2 bg-transparent outline-none focus:ring-2 focus:ring-[var(--accent)] text-sm resize-none"
          />
          {shieldMsg === 'dirty' && <p className="text-red-500 text-xs mt-1">{t('shieldBlock')}</p>}
          {shieldMsg === 'clean' && text.trim() && <p className="text-[11px] accent-text mt-1">{t('shieldClean')}</p>}
          <div className="mt-2 flex flex-wrap gap-1.5 items-center">
            {TAGS.map((tg) => (
              <button key={tg} onClick={() => setTag(tg)} className={`rounded-full px-2 py-0.5 text-[10px] ${tg === tag ? 'btn-accent' : 'btn-ghost'}`}>
                {t(TAG_DICT[tg])}
              </button>
            ))}
          </div>
          <div className="mt-2 flex gap-2 items-center">
            <label className="btn-ghost rounded-lg px-2.5 py-1.5 text-xs cursor-pointer">
              {t('image')}
              <input type="file" accept="image/*" className="hidden" onChange={(e) => onImage(e.target.files?.[0] || null)} />
            </label>
            <input
              value={videoUrl}
              onChange={(e) => setVideoUrl(e.target.value)}
              placeholder={t('videoLink')}
              className="flex-1 min-w-32 surface rounded-lg px-3 py-1.5 bg-transparent outline-none text-xs"
            />
            <button onClick={publish} className="btn-accent rounded-lg px-4 py-1.5 text-xs font-semibold">
              {t('publish')}
            </button>
          </div>
          {imageUrl && (
            <div className="mt-2 relative">
              <img src={imageUrl} alt="" className="rounded-lg max-h-36 object-cover" />
              <button onClick={() => setImageUrl(null)} className="absolute top-1 end-1 bg-black/60 text-white rounded-full w-6 h-6 text-xs">
                ×
              </button>
            </div>
          )}
          {error && <p className="text-red-500 text-xs mt-2">{error}</p>}
        </Card>

        <div className="mt-3 flex gap-2">
          <button onClick={() => setView('foryou')} className={`rounded-full px-4 py-1 text-xs ${view === 'foryou' ? 'btn-accent font-semibold' : 'btn-ghost'}`}>
            {t('forYou')}
          </button>
          <button onClick={() => setView('latest')} className={`rounded-full px-4 py-1 text-xs ${view === 'latest' ? 'btn-accent font-semibold' : 'btn-ghost'}`}>
            {t('latest')}
          </button>
        </div>

        <div className="mt-3 space-y-3 pb-4">
          {ranked.length === 0 && <p className="text-soft text-sm">{socialEmptyText(lang)}</p>}
          {ranked.map((p) => {
            const isFollowed = store.follows.includes(p.author_id);
            const mine = p.inspires.includes(me.id);
            const minutes = Math.max(1, Math.round(p.content.split(' ').length / 60));
            return (
              <Card key={p.id} className="p-4">
                <div className="flex items-center gap-2">
                  <div className="w-9 h-9 rounded-full bg-[var(--accent-soft)] flex items-center justify-center accent-text font-bold text-sm">
                    {(p.author_name || 'B').slice(0, 1).toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold truncate">{p.author_name}</p>
                    <p className="text-[11px] text-soft">
                      {num(counts[p.author_id]?.posts || 0)} {t('posted')} · {num(minutes)} {t('minRead')}
                    </p>
                  </div>
                  <span className="text-[10px] rounded-full bg-[var(--accent-soft)] accent-text px-2 py-0.5">{t(TAG_DICT[p.tag])}</span>
                  {p.author_id !== me.id && (
                    <button onClick={() => follow(p.author_id)} className={`rounded-full px-2.5 py-1 text-[10px] ${isFollowed ? 'btn-ghost' : 'btn-accent'}`}>
                      {isFollowed ? t('following') : t('follow')}
                    </button>
                  )}
                  {p.author_id === me.id && (
                    <button
                      onClick={() =>
                        mutate((s) => ({ ...s, posts: s.posts.filter((x) => x.id !== p.id) }))
                      }
                      className="text-xs text-soft hover:text-red-400"
                      title="delete"
                    >
                      ×
                    </button>
                  )}
                </div>
                <p className="mt-2 text-sm whitespace-pre-wrap">{p.content}</p>
                {p.image_url && <img src={p.image_url} alt="" className="mt-2 rounded-xl max-h-56 object-cover" />}
                {p.video_url && (
                  <a href={p.video_url} target="_blank" rel="noreferrer" className="mt-2 inline-flex items-center gap-1 text-xs accent-text underline">
                    ▶ {t('video')}
                  </a>
                )}
                <div className="mt-3 flex items-center gap-2">
                  <button onClick={() => inspire(p.id)} className={`rounded-full px-3 py-1 text-xs transition ${mine ? 'btn-accent' : 'btn-ghost'}`}>
                    ⚡ {t('inspire')} {num(p.inspires.length)}
                  </button>
                  <button onClick={() => onCloneTask(p.content.split('\n')[0].slice(0, 80))} className="btn-ghost rounded-full px-3 py-1 text-xs">
                    {t('clonePlan')}
                  </button>
                </div>
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
}
