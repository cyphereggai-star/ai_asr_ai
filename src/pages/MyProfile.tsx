import { useRef, useState } from 'react';
import { useI18n, toArDigits } from '@/lib/i18n';
import { localIdentity, saveProfile } from '@/lib/identity';
import { antiTrash } from '@/lib/shield';
import { loadSocial, saveSocial, autoTag, TAG_DICT, type SocialPost, type SocialStore, type PostTag } from '@/lib/social';
import { Ambient, Card } from '@/components/ui';

const TAGS: PostTag[] = ['study', 'coding', 'sports', 'discipline', 'business'];

function readImage(file: File, cb: (dataUrl: string) => void, maxKb = 300) {
  if (file.size > maxKb * 1024) return;
  const reader = new FileReader();
  reader.onload = () => cb(String(reader.result));
  reader.readAsDataURL(file);
}

export default function MyProfile() {
  const { t, lang } = useI18n();
  const me = localIdentity();
  const [store, setStore] = useState<SocialStore>(() => loadSocial());
  const [avatar, setAvatar] = useState<string | null>(localStorage.getItem('asr-avatar'));
  const [cover, setCover] = useState<string | null>(localStorage.getItem('asr-cover'));
  const [bio, setBio] = useState(localStorage.getItem('asr-bio') || '');
  const [draft, setDraft] = useState('');
  const [tag, setTag] = useState<PostTag>('discipline');
  const [shieldMsg, setShieldMsg] = useState<'clean' | 'dirty' | null>(null);
  const [savedMsg, setSavedMsg] = useState(false);
  const [error, setError] = useState('');
  const avatarRef = useRef<HTMLInputElement>(null);
  const coverRef = useRef<HTMLInputElement>(null);
  const num = (n: number | string) => (lang === 'ar' ? toArDigits(String(n)) : String(n));

  const mutate = (fn: (s: SocialStore) => SocialStore) => {
    setStore((prev) => {
      const next = fn(prev);
      saveSocial(next);
      return next;
    });
  };

  const publish = () => {
    const shield = antiTrash(draft);
    if (!shield.clean) {
      setShieldMsg('dirty');
      return;
    }
    if (!draft.trim()) return;
    setShieldMsg('clean');
    const post: SocialPost = {
      id: crypto.randomUUID(),
      author_id: me.id,
      author_name: me.name || 'Builder',
      content: draft.trim(),
      image_url: null,
      video_url: null,
      tag: autoTag(draft),
      inspires: [],
      comments: [],
      saves: [],
      shares: 0,
      created_at: new Date().toISOString(),
    };
    mutate((s) => ({ ...s, posts: [post, ...s.posts] }));
    setDraft('');
  };

  const saveProfileBlock = () => {
    saveProfile({ goal: me.goal });
    localStorage.setItem('asr-bio', bio.trim());
    if (avatar) localStorage.setItem('asr-avatar', avatar);
    if (cover) localStorage.setItem('asr-cover', cover);
    setSavedMsg(true);
    setTimeout(() => setSavedMsg(false), 1800);
  };

  const mine = store.posts.filter((p) => p.author_id === me.id);
  const inspires = mine.reduce((a, p) => a + p.inspires.length, 0);

  return (
    <div className="relative">
      <Ambient />
      <div className="relative z-10 accent-indigo">
        <Card className="overflow-hidden">
          <div className="h-28 bg-[var(--accent-soft)] relative">
            {cover && <img src={cover} alt="" className="w-full h-full object-cover" />}
            <label className="absolute end-2 bottom-2 btn-ghost rounded-lg px-2 py-1 text-[10px] cursor-pointer bg-[var(--bg)]/70">
              {t('cover')}
              <input
                ref={coverRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) readImage(f, setCover, 500);
                  else setError(t('cover'));
                }}
              />
            </label>
          </div>
          <div className="p-4 -mt-8">
            <div className="flex items-end gap-3">
              <div className="w-16 h-16 rounded-2xl overflow-hidden border border-[var(--line)] bg-[var(--bg-soft)] flex items-center justify-center">
                {avatar ? (
                  <img src={avatar} alt="" className="w-full h-full object-cover" />
                ) : (
                  <span className="text-2xl font-bold accent-text">{(me.name || 'B').slice(0, 1).toUpperCase()}</span>
                )}
              </div>
              <label className="btn-ghost rounded-lg px-2.5 py-1 text-[10px] cursor-pointer mb-1">
                {t('avatar')}
                <input
                  ref={avatarRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) readImage(f, setAvatar);
                    else setError(t('avatar'));
                  }}
                />
              </label>
            </div>
            <p className="mt-2 font-bold">{me.name || 'Builder'}</p>
            <p className="text-[11px] text-soft">
              {num(mine.length)} {t('posted')} · ⚡ {num(inspires)} · {num(store.follows.length)} {t('following')}
            </p>
            <input
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder={t('bioPlaceholder')}
              className="mt-2 w-full surface rounded-xl px-3 py-2 bg-transparent outline-none focus:ring-2 focus:ring-[var(--accent)] text-xs"
            />
            <button onClick={saveProfileBlock} className="btn-accent rounded-lg px-3 py-1.5 text-[11px] font-semibold mt-2">
              {savedMsg ? t('profileSaved') : t('editProfile')}
            </button>
          </div>
        </Card>

        <Card className="p-4 mt-3">
          <textarea
            value={draft}
            onChange={(e) => {
              setDraft(e.target.value);
              setShieldMsg(null);
            }}
            rows={2}
            placeholder={t('whatsOnMind')}
            className="w-full surface rounded-xl px-3 py-2 bg-transparent outline-none focus:ring-2 focus:ring-[var(--accent)] text-sm resize-none"
          />
          {shieldMsg === 'dirty' && <p className="text-red-500 text-xs mt-1">{t('shieldBlock')}</p>}
          {shieldMsg === 'clean' && draft.trim() && <p className="text-[11px] accent-text mt-1">{t('shieldClean')}</p>}
          <div className="mt-2 flex flex-wrap gap-1.5 items-center justify-between">
            <div className="flex flex-wrap gap-1.5">
              {TAGS.map((tg) => (
                <button key={tg} onClick={() => setTag(tg)} className={`rounded-full px-2 py-0.5 text-[10px] ${tg === tag ? 'btn-accent' : 'btn-ghost'}`}>
                  {t(TAG_DICT[tg])}
                </button>
              ))}
            </div>
            <button onClick={publish} className="btn-accent rounded-lg px-4 py-1.5 text-xs font-semibold">
              {t('publish')}
            </button>
          </div>
          {error && <p className="text-red-500 text-xs mt-2">{error}</p>}
        </Card>

        <h3 className="text-sm font-bold mt-4 mb-2">{t('myTimeline')}</h3>
        <div className="space-y-3 pb-4">
          {mine.length === 0 && <p className="text-soft text-sm">{t('emptyTimeline')}</p>}
          {mine.map((p) => (
            <Card key={p.id} className="p-4">
              <div className="flex items-center justify-between">
                <span className="text-[10px] rounded-full bg-[var(--accent-soft)] accent-text px-2 py-0.5">{t(TAG_DICT[p.tag])}</span>
                <button
                  onClick={() => mutate((s) => ({ ...s, posts: s.posts.filter((x) => x.id !== p.id) }))}
                  className="text-xs text-soft hover:text-red-400"
                  title={t('deletePost')}
                >
                  ×
                </button>
              </div>
              <p className="mt-2 text-sm whitespace-pre-wrap">{p.content}</p>
              <p className="mt-2 text-[11px] text-soft">⚡ {num(p.inspires.length)} · 💬 {num(p.comments.length)} · ↗ {num(p.shares)}</p>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
