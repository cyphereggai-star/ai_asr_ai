import { offlineReply } from './aiEngine';
import type { Lang } from './i18n';

export type ChatTurn = { role: 'system' | 'user' | 'assistant'; content: string };

const ENDPOINT = 'https://text.pollinations.ai/openai';

// Free zero-key generative endpoint; instant local fallback on any failure.
export async function askAI(
  prompt: string,
  lang: Lang,
  history: ChatTurn[],
  profile: { name: string; goal: string }
): Promise<{ text: string; online: boolean }> {
  const system =
    lang === 'ar'
      ? `أنت مساعد WEXAPEX المركزي. اسم المستخدم ${profile.name || 'صديق'}${profile.goal ? ` وهدفه: ${profile.goal}` : ''}. أجب بعمق ووضوح وبأكثر من ١٠٠ كلمة عند الحاجة، وتحدث عن المعرفة والكتابة والبرمجة والعلوم والدراسة وأي سؤال مفتوح.`
      : `You are the WEXAPEX central assistant. The user is ${profile.name || 'a builder'}${profile.goal ? ` with the goal: ${profile.goal}` : ''}. Answer open-ended questions deeply, with 100+ words when useful, covering general knowledge, writing, coding, science and study.`;

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 15000);
    const messages = [{ role: 'system', content: system }, ...history.slice(-6), { role: 'user', content: prompt }];
    const res = await fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ model: 'openai', messages }),
      signal: controller.signal,
    });
    clearTimeout(timer);
    if (!res.ok) throw new Error(`status ${res.status}`);
    const text = await res.text();
    if (!text || text.trim().length < 2) throw new Error('empty');
    return { text: text.trim(), online: true };
  } catch {
    return { text: offlineReply(prompt, lang), online: false };
  }
}
