import { useMemo, useState } from 'react';
import {
  Bookmark,
  CheckCircle2,
  Image as ImageIcon,
  MessageCircle,
  MoreHorizontal,
  Pencil,
  Play,
  Send,
  Share2,
  ThumbsUp,
  Trash2,
  UserCheck,
  UserPlus,
  Video,
  X,
} from 'lucide-react';
import { useI18n, toArDigits } from '@/lib/i18n';
import { localIdentity } from '@/lib/identity';
import { antiTrash } from '@/lib/shield';
import { loadSocial, saveSocial, rankFeed, TAG_DICT, type PostTag, type SocialPost, type SocialStore } from '@/lib/social';
import { copyToClipboard } from '@/lib/exporters';
import { Ambient, Card } from '@/components/ui';

type FeedFilter = 'all' | 'following' | 'plans';
const FOUNDER_ID = 'official-founder';

function readImage(file: File, onRead: (value: string) => void) {
  if (file.size > 400 * 1024) return;
  const reader = new FileReader();
  reader.onload = () => onRead(String(reader.result));
  reader.readAsDataURL(file);
}

export default function Home({ onCloneTask, searchTerm = '' }: { onCloneTask: (title: string) => void; searchTerm?: string }) {
  const { t, lang } = useI18n();
  const me = localIdentity();
  const [store, setStore] = useState<SocialStore>(() => loadSocial());
  const [filter, setFilter] = useState<FeedFilter>('all');
  const [text, setText] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [openComments, setOpenComments] = useState<string | null>(null);
  const [commentDraft, setCommentDraft] = useState('');
  const [menuPost, setMenuPost] = useState<string | null>(null);
  const [deletePostId, setDeletePostId] = useState<string | null>(null);
  const [editPost, setEditPost] = useState<SocialPost | null>(null);
  const [shareNotice, setShareNotice] = useState<string | null>(null);
  const [shieldMessage, setShieldMessage] = useState<'dirty' | 'clean' | null>(null);
  const num = (n: number | string) => (lang === 'ar' ? toArDigits(String(n)) : String(n));

  const mutate = (fn: (value: SocialStore) => SocialStore) => {
    setStore((current) => {
      const next = fn(current);
      saveSocial(next);
      return next;
    });
  };

  const feed = useMemo(() => {
    const ranked = rankFeed(store.posts, store.follows, me.id, me.goal);
    const query = searchTerm.trim().toLowerCase();
    return ranked.filter((post) => {
      const matchesSearch = !query || `${post.author_name} ${post.content}`.toLowerCase().includes(query);
      const matchesFilter = filter === 'all' || (filter === 'following' ? store.follows.includes(post.author_id) : post.tag === 'study');
      return matchesSearch && matchesFilter;
    });
  }, [filter, me.goal, me.id, searchTerm, store]);

  const publish = () => {
    const value = text.trim();
    const shield = antiTrash(value);
    if (!value || !shield.clean) {
      setShieldMessage('dirty');
      return;
    }
    const post: SocialPost = {
      id: crypto.randomUUID(), author_id: me.id, author_name: me.name || 'WEXAPEX', content: value,
      image_url: imageUrl, video_url: videoUrl.trim() || null, tag: 'discipline', inspires: [], comments: [], saves: [], shares: 0,
      created_at: new Date().toISOString(),
    };
    mutate((current) => ({ ...current, posts: [post, ...current.posts] }));
    setText(''); setVideoUrl(''); setImageUrl(null); setShieldMessage('clean');
  };

  const toggleLike = (postId: string) => mutate((current) => ({ ...current, posts: current.posts.map((post) => post.id !== postId ? post : { ...post, inspires: post.inspires.includes(me.id) ? post.inspires.filter((id) => id !== me.id) : [...post.inspires, me.id] }) }));
  const toggleSave = (postId: string) => mutate((current) => ({ ...current, posts: current.posts.map((post) => post.id !== postId ? post : { ...post, saves: post.saves.includes(me.id) ? post.saves.filter((id) => id !== me.id) : [...post.saves, me.id] }) }));
  const toggleFollow = (authorId: string) => mutate((current) => ({ ...current, follows: current.follows.includes(authorId) ? current.follows.filter((id) => id !== authorId) : [...current.follows, authorId] }));

  const addComment = (postId: string) => {
    const value = commentDraft.trim();
    if (!value) return;
    mutate((current) => ({ ...current, posts: current.posts.map((post) => post.id === postId ? { ...post, comments: [...post.comments, { author: me.name || 'WEXAPEX', text: value, at: new Date().toISOString() }] } : post) }));
    setCommentDraft('');
  };

  const sharePost = async (post: SocialPost) => {
    const copied = await copyToClipboard(`${post.content}\n${window.location.origin}/#post-${post.id}`);
    mutate((current) => ({ ...current, posts: current.posts.map((item) => item.id === post.id ? { ...item, shares: item.shares + 1 } : item) }));
    if (copied) { setShareNotice(post.id); setTimeout(() => setShareNotice(null), 1600); }
  };

  const saveEdit = () => {
    if (!editPost) return;
    const value = editPost.content.trim();
    if (!value || !antiTrash(value).clean) return;
    mutate((current) => ({ ...current, posts: current.posts.map((post) => post.id === editPost.id ? { ...post, content: value } : post) }));
    setEditPost(null);
  };

  return (
    <div className="relative">
      <Ambient />
      <div className="relative z-10">
        <Card className="p-3">
          <div className="flex items-start gap-3">
            <div className="avatar-fallback">{(me.name || 'W').slice(0, 1).toUpperCase()}</div>
            <textarea value={text} onChange={(event) => { setText(event.target.value); setShieldMessage(null); }} rows={2} placeholder={t('whatsOnMind')} className="flex-1 bg-transparent outline-none resize-none text-sm pt-1" />
          </div>
          {shieldMessage === 'dirty' && <p className="text-red-400 text-xs mt-2">{t('shieldBlock')}</p>}
          {shieldMessage === 'clean' && <p className="text-xs mt-2 text-[var(--emerald)]">{t('shieldClean')}</p>}
          {imageUrl && <div className="relative mt-2"><img src={imageUrl} alt="" className="rounded-xl max-h-40 object-cover" /><button onClick={() => setImageUrl(null)} className="absolute top-2 end-2 icon-button"><X size={14} /></button></div>}
          <div className="mt-3 border-t border-[var(--line)] pt-2 flex flex-wrap items-center gap-2">
            <label className="icon-action"><ImageIcon size={17} />{t('image')}<input type="file" accept="image/*" className="hidden" onChange={(event) => { const file = event.target.files?.[0]; if (file) readImage(file, setImageUrl); }} /></label>
            <label className="icon-action"><Video size={17} />{t('video')}<input type="text" value={videoUrl} onChange={(event) => setVideoUrl(event.target.value)} placeholder={t('videoLink')} className="hidden" /></label>
            <input value={videoUrl} onChange={(event) => setVideoUrl(event.target.value)} placeholder={t('videoLink')} className="flex-1 min-w-28 surface rounded-lg px-2.5 py-1.5 bg-transparent outline-none text-xs" />
            <button onClick={publish} className="btn-primary rounded-lg px-4 py-1.5 text-xs font-semibold"><Send size={14} />{t('publish')}</button>
          </div>
        </Card>

        <div className="mt-3 flex gap-2">
          {([['all', 'all'], ['following', 'followersOnly'], ['plans', 'studyPlans']] as const).map(([key, dict]) => <button key={key} onClick={() => setFilter(key)} className={`filter-pill ${filter === key ? 'filter-active' : ''}`}>{t(dict)}</button>)}
        </div>

        <div className="mt-3 space-y-3 pb-4">
          {feed.length === 0 && <p className="text-soft text-sm py-8 text-center">{t('emptyFeed')}</p>}
          {feed.map((post) => {
            const liked = post.inspires.includes(me.id);
            const saved = post.saves.includes(me.id);
            const founder = post.author_id === FOUNDER_ID;
            const mine = post.author_id === me.id;
            const youtube = post.video_url?.match(/(?:youtu\.be\/|v=)([\w-]{11})/);
            return <Card key={post.id} className="p-4" id={`post-${post.id}`}>
              <div className="flex items-center gap-3">
                <div className="avatar-fallback">{post.author_name.slice(0, 1).toUpperCase()}</div>
                <div className="flex-1 min-w-0"><p className="text-sm font-semibold truncate">{post.author_name} {founder && <CheckCircle2 size={14} className="inline text-[var(--sapphire)] align-[-2px]" />}</p><p className="text-[11px] text-soft">{founder ? t('officialFounder') : t(TAG_DICT[post.tag])}</p></div>
                {!mine && <button onClick={() => toggleFollow(post.author_id)} className="icon-action">{store.follows.includes(post.author_id) ? <UserCheck size={15} /> : <UserPlus size={15} />}{store.follows.includes(post.author_id) ? t('following') : t('follow')}</button>}
                {mine && <div className="relative"><button onClick={() => setMenuPost(menuPost === post.id ? null : post.id)} className="icon-button"><MoreHorizontal size={18} /></button>{menuPost === post.id && <div className="menu-popover"><button onClick={() => { setEditPost(post); setMenuPost(null); }}><Pencil size={14} />{t('edit')}</button><button onClick={() => { setDeletePostId(post.id); setMenuPost(null); }} className="text-red-400"><Trash2 size={14} />{t('deletePost')}</button></div>}</div>}
              </div>
              <p className="mt-3 text-sm whitespace-pre-wrap">{post.content}</p>
              {post.image_url && <img src={post.image_url} alt="" className="mt-3 rounded-xl max-h-64 object-cover" />}
              {youtube && <div className="mt-3 rounded-xl overflow-hidden border border-[var(--line)]"><iframe src={`https://www.youtube.com/embed/${youtube[1]}`} title={post.id} className="w-full aspect-video" allowFullScreen loading="lazy" /></div>}
              <div className="mt-3 pt-2 border-t border-[var(--line)] flex items-center justify-between gap-1">
                <button onClick={() => toggleLike(post.id)} className={`feed-action ${liked ? 'feed-action-active' : ''}`}><ThumbsUp size={16} />{num(post.inspires.length)}</button>
                <button onClick={() => setOpenComments(openComments === post.id ? null : post.id)} className="feed-action"><MessageCircle size={16} />{num(post.comments.length)}</button>
                <button onClick={() => sharePost(post)} className="feed-action"><Share2 size={16} />{shareNotice === post.id ? t('shared') : num(post.shares)}</button>
                <button onClick={() => toggleSave(post.id)} className={`feed-action ${saved ? 'feed-action-active' : ''}`}><Bookmark size={16} />{saved ? t('saved') : t('save')}</button>
              </div>
              {openComments === post.id && <div className="mt-3 border-t border-[var(--line)] pt-3"><div className="space-y-2">{post.comments.map((comment) => <p key={comment.at} className="text-xs text-soft"><strong className="text-[var(--ink)]">{comment.author}</strong> — {comment.text}</p>)}</div><div className="flex gap-2 mt-3"><input value={commentDraft} onChange={(event) => setCommentDraft(event.target.value)} onKeyDown={(event) => event.key === 'Enter' && addComment(post.id)} placeholder={t('addComment')} className="flex-1 surface rounded-lg px-3 py-1.5 bg-transparent outline-none text-xs" /><button onClick={() => addComment(post.id)} className="btn-primary rounded-lg px-3"><Send size={14} /></button></div></div>}
            </Card>;
          })}
        </div>
      </div>

      {deletePostId && <div className="modal-backdrop"><div className="modal-card"><h3 className="font-semibold">{t('confirmDelete')}</h3><div className="flex justify-end gap-2 mt-5"><button onClick={() => setDeletePostId(null)} className="btn-secondary">{t('cancel')}</button><button onClick={() => { mutate((current) => ({ ...current, posts: current.posts.filter((post) => post.id !== deletePostId) })); setDeletePostId(null); }} className="btn-danger">{t('confirm')}</button></div></div></div>}
      {editPost && <div className="modal-backdrop"><div className="modal-card"><h3 className="font-semibold">{t('edit')}</h3><textarea value={editPost.content} onChange={(event) => setEditPost({ ...editPost, content: event.target.value })} rows={5} className="mt-3 w-full surface rounded-xl p-3 bg-transparent outline-none text-sm" /><div className="flex justify-end gap-2 mt-4"><button onClick={() => setEditPost(null)} className="btn-secondary">{t('cancel')}</button><button onClick={saveEdit} className="btn-primary">{t('confirm')}</button></div></div></div>}
    </div>
  );
}
