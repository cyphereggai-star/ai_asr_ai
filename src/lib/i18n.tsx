import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

export type Lang = 'en' | 'ar';

type Entry = { en: string; ar: string };

export const DICT: Record<string, Entry> = {
  appName: { en: 'WEXAPEX', ar: 'WEXAPEX' },
  tagline: { en: 'One workspace for your next level.', ar: 'مساحة واحدة لمستواك القادم.' },
  freeBadge: { en: '100% Free Launch Edition', ar: 'نسخة الإطلاق المجانية' },
  bothBadge: { en: '100% Free Launch Edition | نسخة الإطلاق المجانية', ar: '100% Free Launch Edition | نسخة الإطلاق المجانية' },
  enter: { en: 'Enter', ar: 'ادخل' },
  chooseName: { en: 'Your display name', ar: 'اسم العرض' },
  startHint: { en: 'Offline-first. Your data stays with you.', ar: 'يعمل دون اتصال. بياناتك تبقى معك.' },

  themeDark: { en: 'Dark', ar: 'ليلي' },
  themeLight: { en: 'Light', ar: 'نهاري' },
  langLabel: { en: 'AR', ar: 'EN' },

  tabPlanner: { en: 'Life & Finance', ar: 'الحياة والمالية' },
  tabFocus: { en: 'Bio-Health', ar: 'الصحة' },
  tabPulses: { en: 'Pulses', ar: 'النبضات' },
  tabBuilder: { en: 'Builder', ar: 'المنجزون' },
  tabChat: { en: 'WEXAPEX Core', ar: 'المركز الذكي' },
  tabNotebook: { en: 'Notebook', ar: 'المفكرة' },
  tabProfile: { en: 'Era Profile', ar: 'قناتي' },

  week1: { en: 'Weekly Planner — Week 1', ar: 'المخطط الأسبوعي — الأسبوع 1' },
  addTask: { en: 'Add task', ar: 'أضف مهمة' },
  taskPlaceholder: { en: 'What will you build?', ar: 'ماذا ستبني؟' },
  domainScientific: { en: 'Scientific / Study', ar: 'علمي / دراسة' },
  domainSports: { en: 'Sports', ar: 'رياضة' },
  domainWork: { en: 'Work', ar: 'عمل' },
  domainCoding: { en: 'Coding', ar: 'برمجة' },
  domainLife: { en: 'Life', ar: 'حياة' },
  todayFocus: { en: "Today's Focus", ar: 'تركيز اليوم' },
  prioritiesClosed: { en: 'Priorities closed — well done', ar: 'الأولويات مغلقة — أحسنت' },
  prioritiesOpen: { en: 'Close your 3 priorities', ar: 'أغلق أولوياتك الثلاث' },
  done: { en: 'Done', ar: 'تم' },
  clearDone: { en: 'Clear finished', ar: 'أزل المنجز' },

  focus01: { en: 'FOCUS', ar: 'تركيز' },
  ready: { en: 'READY', ar: 'جاهز' },
  deepWork: { en: 'DEEP WORK', ar: 'عمل عميق' },
  start: { en: 'Start', ar: 'ابدأ' },
  pause: { en: 'Pause', ar: 'إيقاف مؤقت' },
  reset: { en: 'Reset', ar: 'تصفير' },
  sessionsToday: { en: 'sessions today', ar: 'جلسات اليوم' },
  stealthHint: { en: 'Stealth Eye: press Alt+B to hide instantly', ar: 'العين الخفية: اضغط Alt+B للإخفاء الفوري' },
  stealthOn: { en: 'Screen hidden — press Alt+B to return', ar: 'الشاشة مخفية — اضغط Alt+B للعودة' },

  wheelOfLife: { en: 'WHEEL OF LIFE', ar: 'عجلة الحياة' },
  developed: { en: 'developed', ar: 'مطوّر' },
  developedPct: { en: 'developed %', ar: 'نسبة التطور %' },
  dayChain: { en: 'day chain', ar: 'سلسلة الأيام' },
  days: { en: 'days', ar: 'يوم' },

  chronosPulses: { en: 'CHRONOS PULSES', ar: 'نبضات العصر' },
  pulsesHint: { en: 'Your energy across the 24 hours — ride the green peaks', ar: 'طاقتك عبر الساعات الأربع والعشرين — اركب القمم الخضراء' },
  now: { en: 'Now', ar: 'الآن' },

  shareCard: { en: 'Share card', ar: 'بطاقة المشاركة' },
  downloadCard: { en: 'Download card', ar: 'حمّل البطاقة' },
  personalPrinciple: { en: 'Personal principle', ar: 'مبدأ شخصي' },
  principlePlaceholder: { en: 'One line you live by…', ar: 'سطر واحد تؤمن به…' },
  rank: { en: 'Rank', ar: 'الرتبة' },
  rankNovice: { en: 'Novice Builder', ar: 'بانٍ مبتدئ' },
  rankDevoted: { en: 'Devoted Builder', ar: 'بانٍ ملتزم' },
  rankArchitect: { en: 'Time Architect', ar: 'مهندس الوقت' },
  rankMaster: { en: 'Master of Al-Asr', ar: 'سيّد العصر' },
  achievements: { en: 'Achievements', ar: 'الإنجازات' },
  achFirstTask: { en: 'First task closed', ar: 'أول مهمة مغلقة' },
  achHourglass: { en: '3 focus sessions', ar: '٣ جلسات تركيز' },
  achWeek: { en: '7-day chain', ar: 'سلسلة ٧ أيام' },
  achPublisher: { en: 'Published on the Channel', ar: 'نشر على القناة' },

  feedTitle: { en: 'BUILDER CHANNEL', ar: 'مسار الإنجاز' },
  feedHint: { en: 'A clean feed for builders. No noise, no trash.', ar: 'مسار نظيف للمنجزين. بلا ضجيج ولا حطام.' },
  postPlaceholder: { en: 'Share something constructive…', ar: 'شارك شيئًا يبني…' },
  videoLink: { en: 'Educational video link (optional)', ar: 'رابط فيديو تعليمي (اختياري)' },
  attachPlan: { en: 'Attach weekly plan', ar: 'أرفق خطة أسبوعية' },
  publish: { en: 'Publish', ar: 'انشر' },
  inspire: { en: 'Inspire', ar: 'يُلهمني' },
  clonePlan: { en: 'Clone Plan', ar: 'استنسخ الخطة' },
  planCloned: { en: 'Plan cloned into your week', ar: 'تم استنساخ الخطة إلى أسبوعك' },
  shieldBlock: { en: 'Anti-Trash Shield: keep it constructive — negativity is filtered.', ar: 'درع مكافحة الحطام: اكتب شيئًا يبني — السلبي تُصفّى.' },
  shieldClean: { en: 'Anti-Trash Shield: clean & constructive', ar: 'درع مكافحة الحطام: نظيف وبنّاء' },
  emptyFeed: { en: 'No posts yet — be the first builder.', ar: 'لا منشورات بعد — كن أول بانٍ.' },
  minRead: { en: 'min read', ar: 'دقائق قراءة' },
  video: { en: 'Video', ar: 'فيديو' },
  weeklyPlan: { en: 'Weekly plan', ar: 'خطة أسبوعية' },
  posted: { en: 'posted', ar: 'نشر' },
  myChannel: { en: 'My Era Channel', ar: 'قناة العصر الخاصة بي' },
  openProfile: { en: 'Era Channel', ar: 'قناة العصر' },

  chatTitle: { en: 'WEXAPEX Core', ar: 'المركز الذكي' },
  chatHint: { en: 'Attach text, files or images. Ask for an hour-by-hour weekly schedule.', ar: 'أرفق نصًا أو ملفات أو صورًا. اطلب جدولًا أسبوعيًا بالساعة.' },
  chatPlaceholder: { en: 'Ask for a weekly schedule or anything…', ar: 'اطلب جدولًا أسبوعيًا أو اسأل أي شيء…' },
  attach: { en: 'Attach', ar: 'إرفاق' },
  send: { en: 'Send', ar: 'أرسل' },
  generateSchedule: { en: 'Generate weekly schedule', ar: 'أنشئ جدولًا أسبوعيًا' },
  copyText: { en: 'Copy Text', ar: 'نسخ النص' },
  saveImage: { en: 'Save as HD Image (PNG)', ar: 'حفظ كصورة عالية الدقة (PNG)' },
  downloadPdf: { en: 'Download Clean PDF', ar: 'تحميل PDF نظيف' },
  copied: { en: 'Copied', ar: 'تم النسخ' },
  analyzing: { en: 'Analyzing…', ar: 'جارٍ التحليل…' },
  domainsLabel: { en: 'Domains', ar: 'المجالات' },

  notebookTitle: { en: 'WEXAPEX NOTEBOOK', ar: 'مفكرة WEXAPEX' },
  notebookHint: { en: 'Paste lecture notes or upload a text file — get a summary, flashcards and a quiz.', ar: 'الصق ملاحظات المحاضرة أو ارفع ملفًا نصيًا — ستحصل على ملخص وبطاقات واختبار.' },
  pasteNotes: { en: 'Paste your notes here…', ar: 'الصق ملاحظاتك هنا…' },
  uploadText: { en: 'Upload text file', ar: 'ارفع ملفًا نصيًا' },
  generate: { en: 'Generate study pack', ar: 'أنشئ حزمة الدراسة' },
  takeaways: { en: 'Key Takeaways', ar: 'الخلاصات الرئيسية' },
  flashcards: { en: 'Interactive Flashcards', ar: 'بطاقات تعليمية تفاعلية' },
  quiz: { en: '5-Question Self-Quiz', ar: 'اختبار ذاتي من ٥ أسئلة' },
  flip: { en: 'Flip', ar: 'اقلب' },
  yourAnswer: { en: 'Choose an answer', ar: 'اختر إجابة' },
  correct: { en: 'Correct', ar: 'صحيح' },
  wrong: { en: 'Try again', ar: 'حاول مجددًا' },
  score: { en: 'Score', ar: 'النتيجة' },
  emptyNotes: { en: 'Add some notes first.', ar: 'أضف بعض الملاحظات أولًا.' },

  notifAsk: { en: 'Enable smart notifications', ar: 'تفعيل الإشعارات الذكية' },
  notifOn: { en: 'Smart notifications on', ar: 'الإشعارات الذكية مفعّلة' },
  offlineReady: { en: 'Offline ready', ar: 'جاهز دون اتصال' },

  starter1: { en: 'Plan tomorrow in 10 minutes', ar: 'خطّط للغد في ١٠ دقائق' },
  starter2: { en: 'One deep-work session (25 min)', ar: 'جلسة عمل عميق واحدة (٢٥ دقيقة)' },
  starter3: { en: 'Move your body for 20 minutes', ar: 'حرّك جسمك ٢٠ دقيقة' },

  tabHome: { en: 'Home', ar: 'الرئيسية' },
  tabMyProfile: { en: 'My Profile', ar: 'صفحتي' },
  comment: { en: 'Comment', ar: 'تعليق' },
  addComment: { en: 'Write a comment…', ar: 'اكتب تعليقًا…' },
  share: { en: 'Share', ar: 'مشاركة' },
  shared: { en: 'Shared & copied', ar: 'تمت المشاركة والنسخ' },
  save: { en: 'Save', ar: 'حفظ' },
  savedItems: { en: 'Saved', ar: 'محفوظ' },
  avatar: { en: 'Avatar', ar: 'الصورة الشخصية' },
  cover: { en: 'Cover banner', ar: 'صورة الغلاف' },
  bio: { en: 'Bio', ar: 'نبذة' },
  bioPlaceholder: { en: 'One line about you…', ar: 'سطر واحد عنك…' },
  whatsOnMind: { en: "What's on your mind?", ar: 'بم تفكر اليوم؟' },
  editProfile: { en: 'Save profile', ar: 'حفظ الملف' },
  profileSaved: { en: 'Profile saved', ar: 'تم حفظ الملف' },
  myTimeline: { en: 'My timeline', ar: 'جدول منشوراتي' },
  emptyTimeline: { en: 'Nothing published yet — share your first build.', ar: 'لا شيء منشور بعد — شارك أول بناء لك.' },
  like: { en: 'Like', ar: 'إعجاب' },
  officialFounder: { en: 'Founder of WEXAPEX', ar: 'مؤسس WEXAPEX' },
  verified: { en: 'Verified', ar: 'موثّق' },
  all: { en: 'All', ar: 'الكل' },
  followersOnly: { en: 'Following', ar: 'متابعون' },
  studyPlans: { en: 'Study plans', ar: 'خطط دراسية' },
  whatsOnMind: { en: "What's on your mind?", ar: 'بم تفكر اليوم؟' },
  edit: { en: 'Edit', ar: 'تعديل' },
  confirmDelete: { en: 'Delete this post?', ar: 'هل تريد حذف هذا المنشور؟' },
  cancel: { en: 'Cancel', ar: 'إلغاء' },
  confirm: { en: 'Confirm', ar: 'تأكيد' },
  coreHint: { en: 'Your central workspace for tasks, money, health and study.', ar: 'مركزك الموحد للمهام والمال والصحة والدراسة.' },
  singleEntry: { en: 'Single-Entry Rule', ar: 'قاعدة الإدخال الواحد' },
  routeTask: { en: 'Task routed to Planner', ar: 'تم توجيه المهمة إلى المخطط' },
  routeExpense: { en: 'Expense routed to Finance', ar: 'تم توجيه المصروف إلى المالية' },
  routeHealth: { en: 'Health log routed to Bio-Health', ar: 'تم توجيه السجل الصحي إلى الصحة' },
  askAnything: { en: 'Ask anything…', ar: 'اسأل عن أي شيء…' },
  generateImage: { en: 'Generate image', ar: 'أنشئ صورة' },
  imagePrompt: { en: 'Describe an image…', ar: 'صف الصورة…' },
  finance: { en: 'Finance', ar: 'المالية' },
  expense: { en: 'Expense', ar: 'مصروف' },
  amount: { en: 'Amount', ar: 'المبلغ' },
  category: { en: 'Category', ar: 'الفئة' },
  addExpense: { en: 'Add expense', ar: 'أضف مصروفًا' },
  budget: { en: 'Monthly budget', ar: 'الميزانية الشهرية' },
  todayProgress: { en: "Today's progress", ar: 'تقدم اليوم' },
  healthCoach: { en: 'Preventive health coach', ar: 'مدرب الصحة الوقائية' },
  nutrition: { en: 'Nutrition', ar: 'التغذية' },
  hydrationReminder: { en: 'Hydrate and take a short rest.', ar: 'اشرب الماء وخذ استراحة قصيرة.' },
  fatigueAlert: { en: 'Fatigue alert: protect your sleep tonight.', ar: 'تنبيه إرهاق: احمِ نومك الليلة.' },
  profile: { en: 'Profile', ar: 'الملف الشخصي' },
  notes: { en: 'Notes', ar: 'المقالات والمفكرة' },
  saved: { en: 'Saved', ar: 'المحفوظات' },
  settings: { en: 'Settings & Privacy', ar: 'الإعدادات والخصوصية' },
  logOut: { en: 'Log out', ar: 'تسجيل الخروج' },
  appearance: { en: 'Appearance & Language', ar: 'المظهر واللغة' },
  account: { en: 'Account', ar: 'الحساب' },
  username: { en: 'Username', ar: 'اسم المستخدم' },
  officialChannels: { en: 'Official Channels', ar: 'القنوات الرسمية' },
  followWexapex: { en: 'Follow WEXAPEX for updates', ar: 'تابع WEXAPEX ليصلك كل جديد' },
  security: { en: 'Security & Privacy', ar: 'الأمان والخصوصية' },
  pin: { en: '4-digit PIN', ar: 'رمز PIN من ٤ أرقام' },
  enablePin: { en: 'Enable PIN lock', ar: 'تفعيل قفل PIN' },
  backupExport: { en: 'Export backup', ar: 'تصدير نسخة احتياطية' },
  backupImport: { en: 'Import backup', ar: 'استيراد نسخة احتياطية' },
  backupNote: { en: 'Your backup stays on this device.', ar: 'نسختك الاحتياطية تبقى على هذا الجهاز.' },
  close: { en: 'Close', ar: 'إغلاق' },
  search: { en: 'Search', ar: 'بحث' },
  progress: { en: 'Progress', ar: 'التقدم' },
  weeklyRadar: { en: 'Weekly Radar', ar: 'الرادار الأسبوعي' },
  expenses: { en: 'Expenses', ar: 'المصروفات' },
  noExpenses: { en: 'No expenses yet.', ar: 'لا مصروفات بعد.' },
  healthScore: { en: 'Health score', ar: 'درجة الصحة' },
  nutritionHint: { en: 'Log meals with the Core to keep your day balanced.', ar: 'سجّل وجباتك عبر المركز للحفاظ على توازن يومك.' },
  aiOnline: { en: 'Live AI — connected', ar: 'ذكاء حي — متصل' },
  aiOffline: { en: 'Offline mode — smart local answers', ar: 'وضع دون اتصال — إجابات محلية ذكية' },
  notebookToggle: { en: 'Notebook', ar: 'المفكرة' },
  chatMode: { en: 'Core chat', ar: 'دردشة المركز' },
  addTaskAi: { en: 'Add to My Tasks', ar: 'أضف إلى مهامي' },
  addedToTasks: { en: 'Added to tasks', ar: 'أُضيفت إلى المهام' },
  deletePost: { en: 'Delete post', ar: 'حذف المنشور' },
  following: { en: 'following', ar: 'يتابع' },
  followers: { en: 'followers', ar: 'متابعون' },
  posts: { en: 'posts', ar: 'منشورات' },
  editProfileBtn: { en: 'Edit profile', ar: 'تعديل الملف الشخصي' },
  shareProfile: { en: 'Share profile', ar: 'مشاركة الملف' },
  shareProfileDone: { en: 'Profile link copied', ar: 'تم نسخ رابط الملف' },
  filterAll: { en: 'All', ar: 'الكل' },
  filterPlans: { en: 'Plans', ar: 'الخطط' },
  filterVideos: { en: 'Videos', ar: 'الفيديو' },
  filterSaved: { en: 'Saved', ar: 'المحفوظات' },
  stealthToggle: { en: 'Stealth blur (Alt+B)', ar: 'تمويه سري (Alt+B)' },
  stealthOnHint: { en: 'Screen privacy blur enabled', ar: 'تم تفعيل تمويه الشاشة' },
  routedToday: { en: 'Routed today', ar: 'التوجيهات اليوم' },
  corePlaceholder: { en: 'Task, expense, sleep log, or any question…', ar: 'مهمة، مصروف، سجل نوم، أو أي سؤال…' }
};

type I18nCtx = { lang: Lang; setLang: (l: Lang) => void; t: (k: string) => string; dir: 'ltr' | 'rtl' };

const Ctx = createContext<I18nCtx>({ lang: 'en', setLang: () => {}, t: (k) => k, dir: 'ltr' });

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(() => (localStorage.getItem('asr-lang') === 'ar' ? 'ar' : 'en'));

  const setLang = (l: Lang) => {
    localStorage.setItem('asr-lang', l);
    setLangState(l);
  };

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  }, [lang]);

  useEffect(() => {
    const onToggle = () => setLangState((cur) => (cur === 'ar' ? 'en' : 'ar'));
    window.addEventListener('asr-toggle-lang', onToggle);
    return () => window.removeEventListener('asr-toggle-lang', onToggle);
  }, []);

  const t = (k: string) => {
    const e = DICT[k];
    if (!e) return k;
    return lang === 'ar' ? e.ar : e.en;
  };

  return <Ctx.Provider value={{ lang, setLang, t, dir: lang === 'ar' ? 'rtl' : 'ltr' }}>{children}</Ctx.Provider>;
}

export const useI18n = () => useContext(Ctx);

export function toArDigits(s: string) {
  const ar = '٠١٢٣٤٥٦٧٨٩';
  return s.replace(/[0-9]/g, (d) => ar[Number(d)]);
}
