# Project memory

## Product intent & audience

- "AL-ASR AI": bilingual (Arabic/English) personal productivity/study life-app for students and self-improvers ("builders").
- Core pillars: weekly planning (Radar + Today's Focus), AI assistant + study notebook, focus tools (Pomodoro, Web Audio, Bio-Lab health tracking), social "Era Feed" community, achievements Vault (pulses, skill tree, rewards).
- Strictly local-first: localStorage persistence only, no backend/Supabase, zero-API-key AI via `https://text.pollinations.ai/` with offline fallback. Free, no paid services.
- Existing 7-tab app was consolidated in-place into exactly 5 tabs (Planner / AI & Notebook / Focus / Era Feed / Vault).

## Brand personality & voice

- Identity: "AL-ASR AI" strictly everywhere (index.html, headers, manifest); the old "Life OS" name was removed.
- Motivational, discipline/era-themed tone ("pulses", "chronos waves", "builders").
- Bilingual AR/EN; when Arabic selected, ALL UI strings and starter tasks are Arabic — only "AL-ASR AI" stays in English. Entry requires Name + Email (+ optional goal) stored in localStorage.

## Visual design & UX direction

- 5-tab navigation must fit one screen with zero horizontal scrolling (fixed 5-column bar).
- Entry/hero screen: `h-screen overflow-hidden`, single viewport, small logo (`w-12 h-12 object-contain`).
- PWA manifest: 512×512 zoomed transparent SVG hourglass icon, `"background_color": "transparent"`; Open Graph tags (`og:title="AL-ASR AI"`, `og:image="/logo.png"`).
- Dark/Light toggle uses `document.startViewTransition` with circular `clip-path` ripple animation; faint (5% opacity) slow "chronos waves" background.
- AI chat is ChatGPT-style with file/image/video-link input; actions: Add to My Tasks, Copy, HD PNG export, Clean PDF. Notebook toggle offers Key Summary, flip flashcards, 5-question quiz.
- Focus tab includes Bio-Lab (water glasses, movement minutes, sleep hours → daily score). Vault shows pulses, per-domain skill tree, locked/unlocked achievements.
- View transitions and animated toggles are part of the app's signature feel; keep bundle lean (dead Supabase files/screens were removed; bundle shrank ~1/3).

## Decisions, constraints & rationale

- No Supabase setup — tokens stay low, existing screens preserved; all data in localStorage.
- AI is client-fetched from pollinations (zero-key) with 15s timeout and instant offline fallback labeled "Live AI / Offline mode"; chat context includes user name/goal from localStorage.
- Era Feed ranking: "For You" scores posts by goal match, followed creators, inspiration, freshness; "Latest" is chronological. Categories: Study/Science, Coding, Sports, Discipline, Business. Offline "Anti-Trash" positivity filter blocks negativity. "Clone Plan" copies a post into weekly tasks.
- Follows and follower counts tracked locally.
- Language toggle via a provider listening for the header toggle event.

## Open questions & assumptions

- LocalStorage-only community means followers/posts don't sync between users — acceptable for now (assumed single-device demo scope).
- Pollinations reliability/limits unverified long-term; fallback exists but UX degradation path may need polish.
- HD PNG / Clean PDF export implemented client-side; exact quality/print styling may need iteration.
- Goal field is optional at entry; whether AI/feed ranking should prompt for a goal if missing is undecided.