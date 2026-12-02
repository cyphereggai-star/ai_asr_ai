import type { Domain } from './planner';

export type ScheduleItem = { hour: string; label: string; domain: Domain };

const DOMAIN_BLOCKS: Record<Domain, { en: string; ar: string }[]> = {
  scientific: [
    { en: 'Deep study block (hardest subject first)', ar: 'دراسة عميقة (أصعب مادة أولًا)' },
    { en: 'Review + flashcards', ar: 'مراجعة + بطاقات تعليمية' },
    { en: 'Practice problems / past papers', ar: 'حل مسائل وامتحانات سابقة' },
    { en: 'Summarize notes in your own words', ar: 'لخّص الملاحظات بكلماتك' },
  ],
  sports: [
    { en: 'Warm-up + mobility', ar: 'إحماء + ليونة' },
    { en: 'Main training session', ar: 'التمرين الرئيسي' },
    { en: 'Walk / light cardio', ar: 'مشي / كارديو خفيف' },
  ],
  work: [
    { en: 'Deep work: top priority task', ar: 'عمل عميق: أهم مهمة' },
    { en: 'Emails & communication batch', ar: 'الردود والتواصل دفعة واحدة' },
    { en: 'Meetings / collaboration', ar: 'اجتماعات وتعاون' },
  ],
  coding: [
    { en: 'Build feature — no distractions', ar: 'ابني ميزة — بلا تشتيت' },
    { en: 'Debug & refactor', ar: 'إصلاح الأخطاء وتحسين الكود' },
    { en: 'Learn new concept + small project', ar: 'تعلّم مفهوم جديد + مشروع صغير' },
  ],
  life: [
    { en: 'Family & relationships time', ar: 'وقت العائلة والعلاقات' },
    { en: 'Rest / nature / breathing', ar: 'راحة / طبيعة / تنفّس' },
    { en: 'Personal principle review', ar: 'مراجعة المبدأ الشخصي' },
  ],
};

export function hourByHourWeek(domain: Domain, lang: 'en' | 'ar'): ScheduleItem[][] {
  const dayStart = 6;
  const dayEnd = 22;
  const blocks = DOMAIN_BLOCKS[domain];
  const week: ScheduleItem[][] = [];
  for (let d = 0; d < 7; d++) {
    const day: ScheduleItem[] = [];
    let bi = (d + d * 2) % blocks.length;
    for (let h = dayStart; h < dayEnd; h++) {
      const isBreak = h % 4 === 3;
      const label = isBreak
        ? lang === 'ar'
          ? 'استراحة وتنفّس'
          : 'Break & breathe'
        : blocks[bi % blocks.length][lang === 'ar' ? 'ar' : 'en'];
      if (!isBreak && h % 2 === 0) bi++;
      day.push({ hour: `${String(h).padStart(2, '0')}:00`, label, domain: isBreak ? 'life' : domain });
    }
    week.push(day);
  }
  return week;
}

export function scheduleToText(week: ScheduleItem[][], dayNames: string[]): string {
  return week
    .map((day, i) => `${dayNames[i]}\n${day.map((s) => `  ${s.hour} — ${s.label}`).join('\n')}`)
    .join('\n\n');
}

// Heuristic offline "AI" analysis: extracts topics, generates a reply.
export function offlineReply(prompt: string, lang: 'en' | 'ar'): string {
  const p = prompt.toLowerCase();
  const ar = lang === 'ar';
  const topic = prompt.trim().slice(0, 80);
  if (/schedule|plan|week|جدول|خطة|أسبوع/.test(p)) {
    return ar
      ? `إليك زمنك مقسومًا بالساعة. اضغط «أنشئ جدولًا أسبوعيًا» لجدول كامل لكل مجال.\n\nالمبادئ: أصعب مهمة أولًا، استراحة كل ٤ ساعات، نوم ثابت، ومراجعة يومية ١٠ دقائق.`
      : `Here is your time, hour by hour. Press "Generate weekly schedule" for a full plan per domain.\n\nPrinciples: hardest task first, a break every 4 hours, fixed sleep, and a 10-minute nightly review.`;
  }
  if (/focus|productiv|تركيز|إنتاجية/.test(p)) {
    return ar
      ? `قانون العصر للتركيز: ٢٥ دقيقة عمل عميق، ٥ دائقνη راحة، كل ٤ جلسات خذ ٣٠ دقيقة. أخفض كل الإشعارات واكتب مهمة واحدة فقط على ورقة أمامك.\n\nسؤالك: ${topic}`
      : `The Al-Asr focus law: 25 minutes deep work, 5 minutes rest, and every 4 sessions take 30. Silence notifications and keep ONE task written in front of you.\n\nYour question: ${topic}`;
  }
  if (/study|learn|exam|دراسة|تعلم|امتحان/.test(p)) {
    return ar
      ? `خطة المذاكرة: ١) اقرأ للفهم العام ٢) لخّص بكلماتك ٣) بطاقات تعليمية ٤) اختبر نفسك. الذاكرة تُبنى بالاسترجاع لا بإعادة القراءة.\n\nسؤالك: ${topic}`
      : `Study loop: 1) read for the gist 2) summarize in your own words 3) flashcards 4) self-quiz. Memory is built by retrieval, not re-reading.\n\nYour question: ${topic}`;
  }
  return ar
    ? `تحليل محلي دون اتصال: قسّمتُ طلبك إلى خطوات — ١) حدّد النتيجة المطلوبة بدقة ٢) اجعل أول خطوة صغيرة جدًا تُنجز في ١٠ دقائق ٣) اربطها بجرعة تركيز ٢٥ دقيقة.\n\nنصّك: ${topic}`
    : `Offline local analysis: I split your request into steps — 1) define the exact outcome 2) make the first step tiny (10 minutes) 3) attach it to one 25-minute focus dose.\n\nYour text: ${topic}`;
}
