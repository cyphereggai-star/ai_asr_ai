import { useCallback, useEffect, useState } from 'react';
import { useI18n, toArDigits } from '@/lib/i18n';
import { supabase } from '@/lib/supabaseClient';
import { localIdentity } from '@/lib/identity';
import { antiTrash } from '@/lib/shield';
import { loadData, saveData, DAYS_EN, DAYS_AR, type Domain, type AppData } from '@/lib/planner';
import { Ambient, Card } from '@/components/ui';
import { rankFor } from '@/lib/planner';

type Post = {
  id: string;
  author_id: string;
  author_name: string;
  content: string;
  image_url: string | null;
  video_url: string | null;
  plan: { day: number; title: string; domain: Domain }[] | null;
  kind: string;
  created_at: string;
};

type Reaction = { post_id: string; reactor_id: string };

export default function BuilderChannel({ profile }: { profile: boolean }) {
  const { t, lang } = useI18n();
  const me = localIdentity();
  const [posts, setPosts] = useState<Post[] | null>(null);
  const [reactions, setReactions] = useState<Reaction[]>([]);
  const [text, setText] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [attachPlan, setAttachPlan] = useState(false);
  const [shieldMsg, setShieldMsg] = useState<'clean' | 'dirty' | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const num = (n: number | string) => (lang === 'ar' ? toArDigits(String(n)) : String(n));

  const refresh = useCallback(async () => {
    const [postsRes, reactRes] = await Promise.all([
      supabase.from('era_posts').select('*').order('created_at', { ascending: false }).limit(50),
      supabase.from('era_reactions').select('post_id, reactor_id'),
    ]);
    if (postsRes.error || reactRes.error) {
      setError(postsRes.error?.message || reactRes.error?.message || 'load failed');
      setPosts([]);
      return;
    }
    setPosts((postsRes.data as Post[]) || []);
    setReactions((reactRes.data as Reaction[]) || []);
    setError('');
  }, []);

  useEffect(() => {
    (async () => {
      await refresh();
      const ch = supabase
        .channel('era-feed')
        .on('postgres_changes', { event: '*', schema: 'public', table: 'era_posts' }, () => {
          (async () => refresh())();
        })
        .subscribe();
      return () => {
        supabase.removeChannel(ch);
      };
    })();
  }, [refresh]);

  const onImage = (f: File | null) => {
    if (!f) return;
    if (f.size > 400 * 1024) {
      setError(lang === 'ar' ? 'الصورة أكبر من ٤٠٠ كيلوبايت' : 'Image larger than 400KB');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => setImageUrl(String(reader.result));
    reader.readAsDataURL(f);
  };

  const publish = async () => {
    const shield = antiTrash(text);
    if (!shield.clean) {
      setShieldMsg('dirty');
      return;
    }
    setShieldMsg('clean');
    let plan = null;
    if (attachPlan) {
      const data = loadData();
      plan = data.tasks.slice(0, 14).map((tk) => ({ day: tk.day, title: tk.title, domain: tk.domain }));
    }
    setBusy(true);
    const { error: err } = await supabase.from('era_posts').insert({
      author_id: me.id,
      author_name: me.name || 'Builder',
      content: text.trim(),
      image_url: imageUrl,
      video_url: videoUrl.trim() || null,
      plan,
      kind: attachPlan ? 'plan' : 'post',
    });
    setBusy(false);
    if (err) {
      setError(err.message);
      return;
    }
    setText('');
    setVideoUrl('');
    setImageUrl(null);
    setAttachPlan(false);
    refresh();
  };

  const inspire = async (postId: string) => {
    const mine = reactions.find((r) => r.post_id === postId && r.reactor_id === me.id);
    if (mine) {
      await supabase.from('era_reactions').delete().eq('post_id', postId).eq('reactor_id', me.id);
    } else {
      await supabase.from('era_reactions').insert({ post_id: postId, reactor_id: me.id, kind: 'inspire' });
    }
    refresh();
  };

  const clonePlan = (post: Post) => {
    if (!post.plan || post.plan.length === 0) return;
    const data = loadData();
    const tasks = [...data.tasks];
    for (const p of post.plan) {
      tasks.push({ id: crypto.randomUUID(), title: p.title, day: p.day, domain: p.domain, done: false });
    }
    const next: AppData = { ...data, tasks };
    saveData(next);
    window.dispatchEvent(new CustomEvent('asr-plan-cloned'));
  };

  const myPosts = (posts || []).filter((p) => p.author_id === me.id);
  const inspireCount = reactions.filter((r) => myPosts.some((p) => p.id === r.post_id)).length;
  const doneCount = loadData().tasks.filter((tk) => tk.done).length;
  const rank = rankFor(doneCount > 0 ? 1 : 0, doneCount + inspireCount);

  return (
    <div className="relative">
      <Ambient />
      <div className="relative z-10">
        {profile ? (
          <ProfileHeader inspireCount={inspireCount} postCount={myPosts.length} rankKey={rank.key} />
        ) : (
          <>
            <h2 className="text-lg font-bold">{t('feedTitle')}</h2>
            <p className="text-xs text-soft mt-1">{t('feedHint')}</p>
          </>
        )}

        {!profile && (
          <Card className="p-4 mt-4">
            <textarea
              value={text}
              onChange={(e) => {
                setText(e.target.value);
                setShieldMsg(null);
              }}
              rows={3}
              placeholder={t('postPlaceholder')}
              className="w-full surface rounded-xl px-3 py-2 bg-transparent outline-none focus:ring-2 focus:ring-[var(--accent)] text-sm resize-none"
            />
            {shieldMsg === 'dirty' && <p className="text-red-500 text-xs mt-1">{t('shieldBlock')}</p>}
            {shieldMsg === 'clean' && <p className="text-[11px] accent-text mt-1">{t('shieldClean')}</p>}
            <div className="mt-2 flex flex-wrap gap-2 items-center">
              <label className="btn-ghost rounded-lg px-3 py-1.5 text-xs cursor-pointer">
                {t('attach')}
                <input type="file" accept="image/*" className="hidden" onChange={(e) => onImage(e.target.files?.[0] || null)} />
              </label>
              <input
                value={videoUrl}
                onChange={(e) => setVideoUrl(e.target.value)}
                placeholder={t('videoLink')}
                className="flex-1 min-w-40 surface rounded-lg px-3 py-1.5 bg-transparent outline-none text-xs"
              />
              <button
                onClick={() => setAttachPlan((v) => !v)}
                className={`rounded-lg px-3 py-1.5 text-xs ${attachPlan ? 'btn-accent' : 'btn-ghost'}`}
              >
                {t('attachPlan')}
              </button>
              <button onClick={publish} disabled={busy} className="btn-accent rounded-lg px-4 py-1.5 text-xs font-semibold disabled:opacity-50">
                {t('publish')}
              </button>
            </div>
            {imageUrl && (
              <div className="mt-2 relative">
                <img src={imageUrl} alt="" className="rounded-lg max-h-40 object-cover" />
                <button onClick={() => setImageUrl(null)} className="absolute top-1 end-1 bg-black/60 text-white rounded-full w-6 h-6 text-xs">
                  ×
                </button>
              </div>
            )}
          </Card>
        )}

        {error && <p className="text-red-500 text-xs mt-3">{error}</p>}

        <div className="mt-4 space-y-3 pb-4">
          {posts === null && <p className="text-soft text-sm animate-pulse">{t('analyzing')}</p>}
          {posts !== null && posts.length === 0 && <p className="text-soft text-sm">{t('emptyFeed')}</p>}
          {posts?.map((p) => {
            const count = reactions.filter((r) => r.post_id === p.id).length;
            const mine = reactions.some((r) => r.post_id === p.id && r.reactor_id === me.id);
            const minutes = Math.max(1, Math.round(p.content.split(' ').length / 60));
            return (
              <Card key={p.id} className="p-4">
                <div className="flex items-center gap-2">
                  <div className="w-9 h-9 rounded-full bg-[var(--accent-soft)] flex items-center justify-center accent-text font-bold text-sm">
                    {(p.author_name || 'B').slice(0, 1).toUpperCase()}
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-semibold">{p.author_name}</p>
                    <p className="text-[11px] text-soft">
                      {t('posted')} · {num(minutes)} {t('minRead')}
                    </p>
                  </div>
                  {p.author_id === me.id && (
                    <button
                      onClick={async () => {
                        await supabase.from('era_posts').delete().eq('id', p.id).eq('author_id', me.id);
                        refresh();
                      }}
                      className="text-xs text-soft hover:text-red-400"
                      title="delete"
                    >
                      ×
                    </button>
                  )}
                </div>
                <p className="mt-2 text-sm whitespace-pre-wrap">{p.content}</p>
                {p.image_url && <img src={p.image_url} alt="" className="mt-2 rounded-xl max-h-64 object-cover" />}
                {p.video_url && (
                  <a
                    href={p.video_url}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-2 inline-flex items-center gap-1 text-xs accent-text underline"
                  >
                    ▶ {t('video')}
                  </a>
                )}
                {p.plan && p.plan.length > 0 && (
                  <div className="mt-2 rounded-xl border border-[var(--line)] p-3">
                    <p className="text-xs font-semibold mb-1">{t('weeklyPlan')}</p>
                    <ul className="text-[11px] text-soft space-y-0.5">
                      {p.plan.slice(0, 5).map((pl, i) => (
                        <li key={i}>
                          {(lang === 'ar' ? DAYS_AR : DAYS_EN)[pl.day]} — {pl.title}
                        </li>
                      ))}
                      {p.plan.length > 5 && <li>+{num(p.plan.length - 5)}…</li>}
                    </ul>
                    <button onClick={() => clonePlan(p)} className="btn-ghost rounded-lg px-3 py-1 text-[11px] mt-2">
                      {t('clonePlan')}
                    </button>
                  </div>
                )}
                <button
                  onClick={() => inspire(p.id)}
                  className={`mt-3 rounded-full px-3 py-1 text-xs transition ${mine ? 'btn-accent' : 'btn-ghost'}`}
                >
                  ⚡ {t('inspire')} {num(count)}
                </button>
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function ProfileHeader({ inspireCount, postCount, rankKey }: { inspireCount: number; postCount: number; rankKey: string }) {
  const { t, lang } = useI18n();
  const me = localIdentity();
  const num = (n: number | string) => (lang === 'ar' ? toArDigits(String(n)) : String(n));
  return (
    <Card className="p-5">
      <div className="flex items-center gap-4">
        <img src="/logo.png" alt="" className="w-14 h-14 object-contain rounded-2xl bg-[var(--accent-soft)] p-2" />
        <div>
          <h2 className="text-lg font-bold">{t('myChannel')}</h2>
          <p className="text-sm text-soft">{me.name || 'Builder'}</p>
          <span className="text-xs accent-text">{t(rankKey)}</span>
        </div>
      </div>
      <div className="mt-4 grid grid-cols-3 gap-2 text-center">
        <div className="surface rounded-xl py-2">
          <p className="text-lg font-bold accent-text">{num(postCount)}</p>
          <p className="text-[10px] text-soft">{t('posted')}</p>
        </div>
        <div className="surface rounded-xl py-2">
          <p className="text-lg font-bold accent-text">⚡ {num(inspireCount)}</p>
          <p className="text-[10px] text-soft">{t('inspire')}</p>
        </div>
        <div className="surface rounded-xl py-2">
          <p className="text-lg font-bold accent-text">{num(dayChainSafe())}</p>
          <p className="text-[10px] text-soft">{t('dayChain')}</p>
        </div>
      </div>
      <div className="mt-3">
        <p className="text-xs font-semibold mb-1">{t('achievements')}</p>
        <div className="flex flex-wrap gap-1.5">
          {[
            { on: postCount > 0, k: 'achPublisher' },
            { on: inspireCount > 0, k: 'achFirstTask' },
            { on: inspireCount >= 3, k: 'achHourglass' },
            { on: inspireCount >= 7, k: 'achWeek' },
          ].map((a, i) => (
            <span
              key={i}
              className={`rounded-full px-2.5 py-1 text-[11px] ${a.on ? 'btn-accent' : 'btn-ghost opacity-40'}`}
            >
              {t(a.k)}
            </span>
          ))}
        </div>
      </div>
    </Card>
  );
}

function dayChainSafe(): number {
  const d = loadData();
  return chainOf(d);
}

function chainOf(d: { logins: string[] }): number {
  const set = new Set(d.logins);
  let n = 0;
  const cur = new Date();
  for (;;) {
    const iso = cur.toISOString().slice(0, 10);
    if (set.has(iso)) {
      n++;
      cur.setDate(cur.getDate() - 1);
    } else break;
  }
  return n;
}
