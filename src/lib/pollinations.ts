import { offlineReply } from './aiEngine';
import type { Lang } from './i18n';

export type ChatTurn = { role: 'system' | 'user' | 'assistant'; content: string };

const ENDPOINT = 'https://text.pollinations.ai/';

// Free zero-key generative endpoint; instant local fallback on any failure.
export async function askAI(
  prompt: string,
  lang: Lang,
  history: ChatTurn[],
  profile: { name: string; goal: string }
): Promise<{ text: string; online: boolean }> {
  const system =
    lang === 'ar'
      ? `أنت "العصر AI"، مساعد إنتاجية ودراسة صارم وبنّاء. اسم المستخدم ${profile.name || 'صديق'}${profile.goal ? ` وهدفه: ${profile.goal}` : ''}. أجب بإيجاز ووضوح بخطوات قابلة للتنفيذ، واربط الإجابة بقيمة الوقت.`
      : `You are "AL-ASR AI", a strict, constructive productivity & study assistant. The user is ${profile.name || 'a builder'}${profile.goal ? ` with the goal: ${profile.goal}` : ''}. Answer briefly with actionable steps, always tied to the value of time.`;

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
