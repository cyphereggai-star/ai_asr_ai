import { useMemo, useState } from 'react';
import { useI18n, toArDigits } from '@/lib/i18n';
import { localIdentity } from '@/lib/identity';
import {
  loadSocial,
  saveSocial,
  rankFeed,
  TAG_DICT,
  type SocialPost,
  type SocialStore,
} from '@/lib/social';
import { copyToClipboard } from '@/lib/exporters';
import { Ambient, Card } from '@/components/ui';

export default function Home({ onCloneTask }: { onCloneTask: (title: string) => void }) {
  const { t, lang } = useI18n();
  const me = localIdentity();
  const [store, setStore] = useState<SocialStore>(() => loadSocial());
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [openComments, setOpenComments] = useState<string | null>(null);
  const [commentDraft, setCommentDraft] = useState('');
  const [onlySaved, setOnlySaved] = useState(false);
  const num = (n: number | string) => (lang === 'ar' ? toArDigits(String(n)) : String(n));

  const mutate = (fn: (s: SocialStore) => SocialStore) => {
    setStore((prev) => {
      const next = fn(prev);
      saveSocial(next);
      return next;
    });
  };

  const feed = useMemo(
    () => rankFeed(store.posts, store.follows, me.id, me.goal),
    [store, me]
  );

  const list = onlySaved ? feed.filter((p) => p.saves.includes(me.id)) : feed;

  const inspire = (postId: string) =>
    mutate((s) => ({
      ...s,
      posts: s.posts.map((p) =>
        p.id === postId
          ? { ...p, inspires: p.inspires.includes(me.id) ? p.inspires.filter((r) => r !== me.id) : [...p.inspires, me.id] }
          : p
      ),
    }));

  const toggleSave = (postId: string) =>
    mutate((s) => ({
      ...s,
      posts: s.posts.map((p) =>
        p.id === postId ? { ...p, saves: p.saves.includes(me.id) ? p.saves.filter((r) => r !== me.id) : [...p.saves, me.id] } : p
      ),
    }));

  const sharePost = async (p: SocialPost) => {
    const link = `${window.location.origin}/#post-${p.id}`;
    const ok = await copyToClipboard(`${p.content}\n${link}`);
    mutate((s) => ({ ...s, posts: s.posts.map((x) => (x.id === p.id ? { ...x, shares: x.shares + 1 } : x)) }));
    if (ok) {
      setCopiedId(p.id);
      setTimeout(() => setCopiedId(null), 1500);
    }
  };

  const addComment = (postId: string) => {
    const v = commentDraft.trim();
    if (!v) return;
    mutate((s) => ({
      ...s,
      posts: s.posts.map((p) =>
        p.id === postId ? { ...p, comments: [...p.comments, { author: me.name || 'Builder', text: v, at: new Date().toISOString() }] } : p
      ),
    }));
    setCommentDraft('');
  };

  const follow = (authorId: string) =>
    mutate((s) => ({
      ...s,
      follows: s.follows.includes(authorId) ? s.follows.filter((f) => f !== authorId) : [...s.follows, authorId],
    }));

  return (
    <div className="relative">
      <Ambient />
      <div className="relative z-10">
        <div className="flex gap-2">
          <button onClick={() => setOnlySaved(false)} className={`rounded-full px-4 py-1 text-xs ${!onlySaved ? 'btn-accent font-semibold' : 'btn-ghost'}`}>
            {t('forYou')}
          </button>
          <button onClick={() => setOnlySaved(true)} className={`rounded-full px-4 py-1 text-xs ${onlySaved ? 'btn-accent font-semibold' : 'btn-ghost'}`}>
            {t('savedItems')}
          </button>
        </div>

        <div className="mt-3 space-y-3 pb-4">
          {list.length === 0 && <p className="text-soft text-sm">{t('emptyFeed')}</p>}
          {list.map((p) => {
            const isFollowed = store.follows.includes(p.author_id);
            const liked = p.inspires.includes(me.id);
            const saved = p.saves.includes(me.id);
            const minutes = Math.max(1, Math.round(p.content.split(' ').length / 60));
            const yt = p.video_url?.match(/(?:youtu\.be\/|v=)([\w-]{11})/);
            return (
              <Card key={p.id} className="p-4">
                <div className="flex items-center gap-2">
                  <div className="w-9 h-9 rounded-full bg-[var(--accent-soft)] flex items-center justify-center accent-text font-bold text-sm">
                    {(p.author_name || 'B').slice(0, 1).toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold truncate">{p.author_name}</p>
                    <p className="text-[11px] text-soft">
                      {num(minutes)} {t('minRead')} · {t(TAG_DICT[p.tag])}
                    </p>
                  </div>
                  {p.author_id !== me.id && (
                    <button onClick={() => follow(p.author_id)} className={`rounded-full px-2.5 py-1 text-[10px] ${isFollowed ? 'btn-ghost' : 'btn-accent'}`}>
                      {isFollowed ? t('following') : t('follow')}
                    </button>
                  )}
                </div>
                <p className="mt-2 text-sm whitespace-pre-wrap">{p.content}</p>
                {p.image_url && <img src={p.image_url} alt="" className="mt-2 rounded-xl max-h-56 object-cover" />}
                {yt ? (
                  <div className="mt-2 rounded-xl overflow-hidden border border-[var(--line)]">
                    <iframe
                      src={`https://www.youtube.com/embed/${yt[1]}`}
                      title={p.id}
                      className="w-full aspect-video"
                      allowFullScreen
                      loading="lazy"
                    />
                  </div>
                ) : (
                  p.video_url && (
                    <a href={p.video_url} target="_blank" rel="noreferrer" className="mt-2 inline-flex items-center gap-1 text-xs accent-text underline">
                      ▶ {t('video')}
                    </a>
                  )
                )}
                <div className="mt-3 flex items-center gap-1.5 flex-wrap">
                  <button onClick={() => inspire(p.id)} className={`rounded-full px-2.5 py-1 text-xs transition ${liked ? 'btn-accent' : 'btn-ghost'}`}>
                    ⚡ {num(p.inspires.length)}
                  </button>
                  <button onClick={() => setOpenComments(openComments === p.id ? null : p.id)} className="btn-ghost rounded-full px-2.5 py-1 text-xs">
                    💬 {num(p.comments.length)}
                  </button>
                  <button onClick={() => sharePost(p)} className="btn-ghost rounded-full px-2.5 py-1 text-xs">
                    ↗ {num(p.shares)}
                  </button>
                  <button onClick={() => toggleSave(p.id)} className={`rounded-full px-2.5 py-1 text-xs transition ${saved ? 'btn-accent' : 'btn-ghost'}`}>
                    {saved ? '★' : '☆'}
                  </button>
                  <button onClick={() => onCloneTask(p.content.split('\n')[0].slice(0, 80))} className="btn-ghost rounded-full px-2.5 py-1 text-xs">
                    {t('clonePlan')}
                  </button>
                  {copiedId === p.id && <span className="text-[11px] accent-text">{t('shared')}</span>}
                </div>
                {openComments === p.id && (
                  <div className="mt-3 border-t border-[var(--line)] pt-2">
                    {p.comments.map((c, i) => (
                      <p key={i} className="text-xs text-soft">
                        <span className="font-semibold" style={{ color: 'var(--ink)' }}>{c.author}</span> — {c.text}
                      </p>
                    ))}
                    <div className="mt-2 flex gap-2">
                      <input
                        value={commentDraft}
                        onChange={(e) => setCommentDraft(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && addComment(p.id)}
                        placeholder={t('addComment')}
                        className="flex-1 surface rounded-lg px-3 py-1.5 bg-transparent outline-none text-xs"
                      />
                      <button onClick={() => addComment(p.id)} className="btn-accent rounded-lg px-3 py-1.5 text-xs font-semibold">
                        {t('comment')}
                      </button>
                    </div>
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
}
