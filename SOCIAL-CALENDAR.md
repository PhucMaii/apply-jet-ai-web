# Social Media Campaign Plan: ApplyJet AI — "Tailor, Don't Spray"
**Date:** 2026-11-28
**Period:** Mon Nov 30, 2026 → Sun Feb 28, 2027 (13 weeks)
**Goal:** 100 new sign-ups attributed to social
**Platforms:** LinkedIn (founder profile) · Short video (TikTok + Instagram Reels + YouTube Shorts, one video cross-posted) · Instagram carousels (repurposed)
**Update 2026-11-29:** Reddit is paused. Its sign-up target moved to LinkedIn and Instagram, driven by the comment-to-DM system (§5b, `marketing/COMMENT-TO-DM.md`).

---

## 0. What we're working with (review)

### Product, as it's live today (`FEATURES.pgwp = false`)
| Feature | Social angle |
|---|---|
| **Job board + "Tailor with AI" button**: one click opens an application with the resume rewritten for that posting | The demo moment. Every video should show this button |
| **Live 0–100 ATS match score**, updates as you type and explains each lost point | Before/after videos ("42 → 81") |
| **Keyword gaps**: matched vs missing words, add in one click "only where it's true" | "The exact words the posting is scanning for" |
| **Cover letters + hiring contacts** on each application | Secondary benefit |
| **Kanban tracker** (Saved → Applied → Interviewing → Offer → Rejected) | Organisation / "stop using a spreadsheet" content |
| **Resume builder** (PDF/DOCX parse into editable sections, ATS-friendly) | "Never retype your resume" |
| **Chrome extension** | Mention in Phase 3 |
| **Pricing:** free forever builder + live score + 10 AI tries, no card. Pro $19.99/mo. Packs $5.99 / $9.99 / $14.99 | Lead with "free, no credit card" every time |

**Brand promise to repeat:** *"We don't invent experience you didn't have. We help ATS systems and recruiters understand the experience you did."*

### Blog: 15 live posts, grouped by how we'll use them
| Use | Posts |
|---|---|
| **Hot takes / debate** | ATS Myths vs Facts · Should You Use AI to Write Your Resume? · Why the Job Market Feels So Hard |
| **How-to (carousels, tutorials)** | How to Tailor Your Resume in 20 Minutes (7 steps) · How Many Jobs to Apply to Per Week (A/B/Skip tiers) · AI Video Interviews: How to Prepare · How ATS Scoring Works in 2026 |
| **Trust / warning** | Fake Job Postings & Ghost Jobs (2-minute check) · How Recruiters Use AI to Screen Resumes |
| **Entry-level pain** | Entry-Level Jobs That Want Experience |
| **Comparison (bottom of funnel)** | ApplyJet vs Simplify vs TealHQ |
| **Canada niche (secondary audience)** | Canada Job Market for International Grads · ATS Keywords Canada · What Canadian Tech Recruiters Want · PGWP Explained Calmly |

### Live hiring data pages: the recurring content engine
These refresh on their own, so every edition is a new post with no new research:

| Page (`/blog/hiring/...`) | Refresh | Weekly social series |
|---|---|---|
| `weekly-hiring-report` | Mondays | **Monday Market Report** (LinkedIn + video) |
| `skill-of-the-week` | Mondays | **Skill of the Week** (video) |
| `who-is-hiring-new-grads` | Mondays | **Who's Hiring New Grads** (LinkedIn/IG carousel) |
| `job-posting-decoded` | Mon/Wed/Fri | **Posting Decoded** (video: "what this job actually wants") |
| `entry-level-jobs-today/{city}` | Daily | **City Drop**: IG Stories, and the CANADA keyword DM |
| `entry-level-jobs`, `remote-jobs`, `top-tech-company-jobs` | Daily | Link targets for "where do I find…" replies |

### Fix before pushing traffic (week 1). These block conversion
1. **Mock testimonials.** `src/components/landing/testimonials-section.tsx` renders `MOCK_TESTIMONIALS` under "From people using ApplyJet". Remove the section or swap in real quotes before the campaign. Fake social proof is a credibility risk on Reddit especially. This plan builds real proof from weeks 3–8.
2. **Link previews.** The site is client-rendered, so LinkedIn, Reddit, X and Slack show the homepage title and default image for every blog link (open item in `SEO-AUDIT.md`). Until pre-rendering ships, **post native content and put the link in the first comment**, or link to the homepage/signup.
3. **Attribution.** Use UTM links everywhere (see §7) and make sure `trackSignupCompleted` records `utm_source`/`utm_campaign`, or the 100 can't be counted.
4. **Profile setup.** Link-in-bio for TikTok/IG pointing to `/signup?utm_source=tiktok…`. Update the founder LinkedIn headline: *"Founder @ ApplyJet AI: helping new grads tailor, not spray"*.

---

## 1. Brand context
- **Brand:** ApplyJet AI (applyjetai.com)
- **Primary audience:** new grads, students and early-career job seekers (0–3 yrs) in the US & Canada, who are sending lots of applications and hearing nothing back
- **Secondary audience:** international students and grads in Canada (existing Canada content, and hiring cities are listed Canada-first)
- **Voice:** straight-talking, calm and honest, like a friend who has read a lot of job postings. Never hype. Never promise jobs. Never "AI will write it for you". Always "your real experience, in the posting's words".
- **Face of the brand:** the founder (Bin Mai, blog author) on LinkedIn and in videos. People sign up for a person before a product.
- **Competitors to position against:** Simplify, TealHQ, Jobscan, and plain ChatGPT. Differentiator: **job board + tailoring + score + tracker in one place, one click from the posting, free to start.**

## 2. Funnel math: how 100 sign-ups happens

| Assumption | Value |
|---|---|
| Visit → sign-up (free, no card) | ~4% (confirm in GA/PostHog after week 2) |
| Visits needed | ~2,500 social visits over 13 weeks (~190/week) |

| Channel | Sign-up target | Why |
|---|---|---|
| LinkedIn (founder) + comment-to-DM | **45** | Job seekers live here. Keyword comments boost reach, and DMs turn them into conversations |
| Instagram (carousels + Reels) + comment-to-DM | **25** | Carousels earn saves, and keyword DMs send people to the live data pages |
| Short video (TikTok/Shorts) | **15** | Reach. The before/after score demo is very visual |
| Blog/SEO + other (Discord, Threads, friends, campus) | **15** | Spillover from social links |

**Checkpoints:** end of week 5 (Jan 3) **20** · end of week 9 (Jan 31) **65** · end of week 13 (Feb 28) **100**.
If you're more than 30% behind at a checkpoint, see §9.

## 3. Campaign structure

| Phase | Weeks | Dates | Theme | Sign-up target |
|---|---|---|---|---|
| **1. Warm-up** | 1–5 | Nov 30 – Jan 3 | Start recurring series, earn followers, recruit 10 beta "story" users. December hiring is slow, so build the audience now | 20 |
| **2. "Tailor, Don't Spray" push** | 6–9 | Jan 4 – Jan 31 | New Year job-hunt reset. January is the peak job-search month. Lead offer: "tailor 10 applications free" (the 10 free AI tries) | +45 → 65 |
| **3. Proof & internships** | 10–13 | Feb 1 – Feb 28 | Real user results, internship-season resume help, comparison content for people deciding | +35 → 100 |

## 4. Content pillars

| # | Pillar | What it is | Share |
|---|---|---|---|
| 1 | **Educational: "How hiring actually works"** | ATS myths, tailoring routine, AI screening, interviews (from the blog) | 40% |
| 2 | **Live market data** *(behind-the-scenes, data edition)* | Monday Market Report, Skill of the Week, Who's Hiring New Grads, Posting Decoded. Plus founder build-in-public | 20% |
| 3 | **Social proof** | Real before/after scores, user stories, sign-up milestones. *Starts in week 3 once real users agree to share* | 15% |
| 4 | **Engagement** | Polls, "rate my bullet", "drop your target role", debates | 15% |
| 5 | **Promotional** | Demo of the Tailor with AI button, free-tier CTA, comparison post | 10% |

Rule: never two promotional posts on the same platform on back-to-back days. Every post ends with its question plus a kind comment keyword (§5b). Links go in comments, bios and DMs.

## 5. Weekly operating rhythm (sustainable for 1 person, ~6–7 hrs/week)

| Day | LinkedIn (9:00 AM ET) | Short video (TikTok → Reels → Shorts, 7:00 PM ET) | DMs (~15 min) | Other |
|---|---|---|---|---|
| **Mon** | 📊 Monday Market Report (data from `weekly-hiring-report`) | — | Send keyword DMs from the weekend | IG Story: Skill of the Week |
| **Tue** | — | 🎬 Video A (educational/myth) | Send keyword DMs | — |
| **Wed** | 📚 Educational carousel or text post | — | Send keyword DMs | IG carousel (repurpose Wed LI) |
| **Thu** | — | 🎬 Video B (Posting Decoded / demo) | Send keyword DMs | — |
| **Fri** | 🧑‍💻 Founder story / build-in-public / proof | — | Send keyword DMs | — |
| **Sat** | — | 🎬 Video C (engagement/trend/POV) | Send keyword DMs | — |
| **Sun** | Batch: record next week's 3 videos (60–90 min), pull Monday data | | | |

≈ 3 LinkedIn + 3 videos × 3 platforms + 1 IG carousel + 1–2 IG Stories + keyword DMs = **~15 publishes/week, ~195 total.**

## 5b. Comment-to-DM (every post)
Every LinkedIn post, IG carousel and video ends with **its question first**, then **one kind keyword offer** that matches the topic. For example, a ghost-jobs post: *"If it'd help, comment "REAL" and I'll send you this week's list of fresh roles, straight from company hiring systems."* When someone comments, reply publicly and send the matching DM. The DM sends a free page first (live job data or the blog), with a question back. The product only appears softly, where it fits.

| Keyword | Topic | DM sends |
|---|---|---|
| REAL | Fake/ghost jobs, scams | Fresh entry-level roles + ghost-jobs guide |
| ATS | ATS myths, scores, format | ATS myths guide + skill of the week |
| TAILOR | Tailoring, keywords, bullets | Tailoring guide + Posting Decoded |
| MARKET | Market, Monday report | Weekly hiring report + job market guide |
| NEWGRAD | New grads, internships | Who's hiring new grads + fresh entry-level roles |
| SKILL | Skill of the Week | Skill of the week + tailoring guide |
| DECODE | Posting Decoded | Posting Decoded + tailoring guide |
| ENTRY | "Entry-level, 3 yrs required" | Entry-level experience guide + fresh roles |
| REMOTE | Remote roles | New remote roles + scam guide |
| AI | AI screening, AI resumes | Recruiters-use-AI guide + AI-resume guide |
| INTERVIEW | Interviews | Video interview guide + Posting Decoded |
| PLAN | Applications per week, the challenge | Weekly plan + fresh entry-level roles |
| CANADA | Canada, city pages | Canada market guide + today's city roles |
| TRY | Demos, user stories | Sign-up + 3-step quick start |

Copy-paste DMs, public replies, platform rules (LinkedIn connections, IG private replies) and the log: **`marketing/COMMENT-TO-DM.md`**.

### Video production template (all 3 weekly videos)
- 20–45 sec, vertical, face-to-camera for the hook, then screen recording of ApplyJet
- On-screen text hook in the first second, burned-in captions
- End card: "Free, no credit card. Link in bio."
- Always show a **real** score change on a **real** (anonymised) resume. No staged numbers.

---

## 6. Hashtag strategy

| Tier | LinkedIn (3–5) | TikTok (3–5) | Instagram (8–12, first comment) |
|---|---|---|---|
| **Niche** | #newgradjobs #entryleveljobs #atsresume | #atsresume #newgradjobs #resumetipsforstudents | #atsresume #entryleveljobs #newgradjobs #internshipsearch #resumehelp |
| **Medium** | #resumetips #jobsearchtips #careeradvice | #resumetips #jobsearchtips #careertok | #resumetips #jobsearchtips #careeradvice #jobhunting |
| **Broad** | #jobsearch #hiring | #jobtok #fyp | #jobsearch #career #hiring |
| **Branded** | #TailorDontSpray | #TailorDontSpray | #TailorDontSpray |
| **Series tags** | #MondayMarketReport | #PostingDecoded #SkillOfTheWeek | #WhosHiringNewGrads |

Canada-targeted posts add: #canadajobs #torontojobs #vancouverjobs #internationalstudentscanada.

---

## 7. Links & UTMs (use exactly these)

| Where | Link |
|---|---|
| LinkedIn | `https://applyjetai.com/?utm_source=linkedin&utm_medium=social&utm_campaign=tailor-dont-spray` |
| TikTok bio | `https://applyjetai.com/signup?utm_source=tiktok&utm_medium=social&utm_campaign=tailor-dont-spray` |
| IG bio | `…/signup?utm_source=instagram&utm_medium=social&utm_campaign=tailor-dont-spray` |
| YouTube | `…/signup?utm_source=youtube&utm_medium=social&utm_campaign=tailor-dont-spray` |
| Keyword DMs | `…?utm_source=<platform>&utm_medium=dm&utm_campaign=tailor-dont-spray&utm_content=<keyword>` (ready-made in COMMENT-TO-DM.md) |
| Public link replies | same, with `utm_medium=reply` |

Add `&utm_content=<post-id>` (e.g. `li-w1-mon`) to see which posts convert.

---

## 8. The 13-week calendar

> **Legend:** LI = LinkedIn · 🎬 = short video (TikTok + Reels + Shorts) · IG = Instagram carousel · R = Reddit
> `[X]` = fill from that week's live hiring page. Never invent data.
> Pillar tag in brackets: [Edu] [Data] [Proof] [Engage] [Promo]

---

## PHASE 1: WARM-UP (Weeks 1–5, Nov 30 – Jan 3)

### Week 1 (Nov 30 – Dec 6): "Setup + why it feels so hard"
**Also this week:** fix the 4 blockers in §0. DM 20 friends/classmates who are job hunting and offer them free help tailoring one application in exchange for honest feedback. This is your social-proof pipeline.

**Mon Nov 30: LI [Edu]**: *Why the job market feels so hard* (source: `why-the-job-market-feels-so-hard`)
- 💬 **Comment CTA:** "MARKET" → DM: weekly hiring report
> If you've sent 50 applications and heard nothing back, it's probably not you.
>
> Four things changed in hiring, and almost nobody explains them to job seekers:
>
> 1. Applying became nearly free. One-click apply means every role gets flooded, so recruiters rank and skim.
> 2. AI is on both sides of the table. Candidates use it to write, companies use it to screen. Generic reads as generic, faster.
> 3. Companies hire more carefully. Fewer roles, more interview rounds, longer gaps.
> 4. Not every posting is a live role. Some are evergreen, paused or "ghost" jobs.
>
> What still works hasn't changed much: apply early, tailor to the posting's own words, and put your energy into fewer, better-matched roles.
>
> I'm building ApplyJet to make that second part take minutes instead of an evening. More on that soon.
>
> Which of the four do you feel most right now? 👇
>
> #jobsearch #newgradjobs #careeradvice #TailorDontSpray
*First comment:* full breakdown → blog link + UTM.

**Tue Dec 1: 🎬 [Edu]**: "Myth: the ATS auto-rejects your resume"
- 💬 **Comment CTA:** "ATS" → DM: ATS myths guide + skill of the week
- **Hook (0–2s):** "The ATS isn't rejecting your resume. It's doing something worse." (text: *ATS MYTH #1*)
- **Body:** "Most systems don't delete you. They **rank** you. Recruiters search, sort by match, and read the top of the pile. If you're ranked 180th, nobody gets to you, so it *feels* like an auto-reject. The fix is the same either way: match the posting's language clearly."
- **Visual:** screen recording of ApplyJet's match score going from low → higher as keywords are added.
- **CTA:** "Part 2 tomorrow: the '80% ATS score' myth. Free score check, link in bio."
- **Tags:** #atsresume #resumetips #jobtok #TailorDontSpray

**Wed Dec 2: LI [Edu] + IG carousel**: *7 ATS myths vs facts* (source: `ats-myths-vs-facts`)
- 💬 **Comment CTA:** "ATS" → DM: ATS myths guide + skill of the week
- **Hook:** "7 ATS 'rules' that are outdated, and 2 that will actively hurt you:"
- **Slides (8):**
  1. "7 ATS myths job seekers still believe" (cover)
  2. Myth: "The ATS rejects most resumes." Fact: it mostly ranks them.
  3. Myth: "You need an 80% score." Fact: there's no universal ATS score. Treat it as a guide, not a pass mark.
  4. Myth: "Any design breaks the ATS." Fact: clean single-column layouts parse fine. Tables and text boxes are the real risk.
  5. Myth: "White-text keywords get you through." Fact: recruiters can see the parsed text. It looks like gaming.
  6. Myth: "Never send a PDF." Fact: (pull the post's answer)
  7. Myth: "One great resume works everywhere." Fact: matching each posting is what moves your rank.
  8. "Full myth-by-myth breakdown in the comments. Save this for your next application."
- **Question:** "Which myth did you believe? Be honest 😅"

**Thu Dec 3: 🎬 [Edu]**: "Your ATS score doesn't need to be 80%"
- 💬 **Comment CTA:** "ATS" → DM: ATS myths guide + skill of the week
- **Hook:** "Stop chasing an 80% ATS score. That number doesn't exist."
- **Body:** different tools score differently and employers rarely set a hard cutoff. "Use a score to find what's *missing*, not as a pass mark." Show ApplyJet's breakdown of *why* points were lost.
- **CTA:** "Check what your resume is missing for free. Link in bio."

**Fri Dec 4: LI [Proof → founder story]**: why I'm building ApplyJet
- 💬 **Comment CTA:** "in" → DM: sign-up link + feedback ask
- **Hook:** "I watched a friend send 120 applications in two months and get 2 replies. *(Use a real story only. If you don't have one, use your own job-hunt experience.)*"
- **Body:** the problem (spray-and-pray), what they changed (tailored 5 a week), and what you're building: a job board where "Tailor with AI" is one button, a live score, and a tracker. "No invented experience, just your real work in the posting's words."
- **Ask:** "I'm looking for 10 people actively job hunting to try it free and tell me what's broken. Comment 'in' or DM me."
- This post **recruits your proof users**. Reply to every comment.

**Sat Dec 5: 🎬 [Engage]**: "POV: you open your 51st 'unfortunately' email"
- 💬 **Comment CTA:** "PLAN" → DM: weekly plan + fresh entry-level roles
- Trend-style relatable skit (8–12 s), then text: "Here's what actually changes the number →" with a quick cut to the score demo. Caption question: "What number are you on? 👇"

**DMs this week:** reply to every keyword comment the same day and log it (name, keyword, replied?, signed up?). Friday's "in" commenters are your first testers.

---

### Week 2 (Dec 7 – 13): "Tailoring, the 20-minute routine"

**Mon Dec 7: LI [Data]: Monday Market Report #1** (source: `weekly-hiring-report`)
- 💬 **Comment CTA:** "MARKET" → DM: weekly hiring report
> 📊 Monday Market Report — week of Dec 7
>
> We track real job postings pulled straight from company hiring systems. Here's what moved last week:
>
> ↑ Roles growing: [X], [X]
> ↓ Roles cooling: [X]
> 📍 Top cities: [X], [X], [X]
> 🛠 Most-requested skills: [X], [X], [X]
>
> If you're applying this week, those skill words belong in your resume *if they're true for you*.
>
> Full report (updates every Monday) in the comments.
>
> #jobsearch #hiring #MondayMarketReport #TailorDontSpray
*Make this the same format every week so people come back for it.*

**Tue Dec 8: 🎬 [Edu]**: "How to tailor your resume in 20 minutes" pt 1 (source: `how-to-tailor-your-resume-to-a-job-description`)
- 💬 **Comment CTA:** "TAILOR" → DM: tailoring guide + Posting Decoded
- **Hook:** "Tailoring doesn't mean rewriting your resume. It means 5 changes in their words."
- **Body:** Step 1: find the 5 must-haves (5 min). Step 2: make a keyword list *in their words*. Highlight a real posting on screen.
- **CTA:** "Part 2 Thursday. Follow so you don't miss it."

**Wed Dec 9: LI [Edu] + IG carousel**: *The 7-step tailoring routine*
- 💬 **Comment CTA:** "TAILOR" → DM: tailoring guide + Posting Decoded
- **Hook:** "Here's the exact 20-minute routine I'd use for every application:"
- **Slides:** cover → 1 Find the five must-haves → 2 Keyword list in their words → 3 Rewrite headline/summary → 4 Reorder & sharpen top bullets → 5 Update skills → 6 Honesty & readability check → 7 Save with a clear name → "Or press one button: ApplyJet does steps 2–5 and shows your score."
- *(This is the one carousel with a soft product slide at the end. Keep it last.)*

**Thu Dec 10: 🎬 [Promo]**: Tailoring pt 2 → **the button**
- 💬 **Comment CTA:** "TRY" → DM: sign-up + quick start
- **Hook:** "Or… you could do steps 2 through 5 in one click."
- **Visual:** job board → **Tailor with AI** → application opens with rewritten bullets → score before/after.
- **Voice:** "It only uses experience you actually have. Read it, edit it, then apply." **CTA:** "Free, no card, 10 AI tailors to start. Link in bio."

**Fri Dec 11: LI [Edu/Engage]**: "Bad / Clear / Tailored" bullet comparison (source: landing page experience-bullets section)
- 💬 **Comment CTA:** "TAILOR" → DM: tailoring guide + Posting Decoded
- **Hook:** "Same experience. Three ways to write it. Only one gets read:"
- ❌ "Worked on web development projects using various technologies"
- 🟡 "Built React and Node.js features for the customer dashboard"
- ✅ "Shipped React + Node.js dashboard features for 12K daily users; cut API latency 40% via query caching" *(clearly label this as an example)*
- **Ask:** "Paste one of your bullets below and I'll rewrite it for free." This drives comments and gives you real examples for later posts.

**Sat Dec 12: 🎬 [Engage]**: "Rate my bullet" reply-video
- 💬 **Comment CTA:** "TAILOR" → DM: tailoring guide + Posting Decoded
- Take a bullet from Friday's comments (with permission), rewrite it on screen, and show the score change.

**Sat Dec 12: Reddit value post**: *paused (Reddit dropped 2026-11-29).*

---

### Week 3 (Dec 14 – 20): "Ghost jobs & scams" + first real proof
**Goal:** by Friday, have 3 real users who've agreed to share a before/after.

**Mon Dec 14: LI [Data]**: Monday Market Report #2 (same format)
- 💬 **Comment CTA:** "MARKET" → DM: weekly hiring report

**Tue Dec 15: 🎬 [Edu]**: "How to spot a ghost job in 2 minutes" (source: `fake-job-postings-and-ghost-jobs`)
- 💬 **Comment CTA:** "REAL" → DM: fresh roles from company hiring systems + ghost-jobs guide
- **Hook:** "That job you applied to? It might not exist."
- **Body:** signs from the post: open for months / reposted with a fresh date, vague responsibilities, no named team or manager, company not on its own careers page. "Before you spend 20 minutes tailoring, spend 2 checking."
- **CTA:** "Our job board pulls straight from company hiring systems. Link in bio."

**Wed Dec 16: LI [Edu]**: *Ghost job vs scam: the 2-minute check*
- 💬 **Comment CTA:** "REAL" → DM: fresh roles from company hiring systems + ghost-jobs guide
- **Hook:** "Ghost jobs waste your time. Scam jobs steal your identity. Here's how to tell them apart:"
- Two lists (ghost signs / scam red flags) + "one rule covers most scams" (pull from the post). Question: "Have you ever been ghost-jobbed?"
- IG carousel version: "Ghost job 👻 vs Scam job 🚩" split slides.

**Thu Dec 17: 🎬 [Data]: Posting Decoded #1** (source: `job-posting-decoded`)
- 💬 **Comment CTA:** "DECODE" → DM: Posting Decoded + tailoring guide
- **Hook:** "This job posting says one thing. Here's what it actually wants."
- **Visual:** the decoded posting page, with must-haves vs nice-to-haves highlighted. "If you have 3 of these 5, apply."
- Make this a **recurring Thursday series**.

**Fri Dec 18: LI [Proof]**: first user story (real only)
- 💬 **Comment CTA:** "TRY" → DM: sign-up + quick start
- **Hook:** "[First name] had been applying for [N] weeks with no replies. Here's the one change we made:"
- Their before bullet → after bullet → score change → what happened (even "got 2 replies this week" counts). Get **written permission**, offer anonymity.
- If you have no story yet, swap with "What 10 beta users taught me in the first week" (build-in-public).

**Sat Dec 19: 🎬 [Engage]**: Stitch/duet a popular "job market is cooked" video with a calm reply: "It's hard, and here's the one thing in your control."
- 💬 **Comment CTA:** "MARKET" → DM: weekly hiring report

**DMs:** the REAL keyword is this week's main conversation starter. Ask each person what role they're after and send the matching city page (`entry-level-jobs-today/{city}`) when they reply.

---

### Week 4 (Dec 21 – 27): holiday-light. "Plan your January"
*Lower volume: 2 LI, 2 videos. Pre-schedule everything.*

**Mon Dec 21: LI [Data]**: Monday Market Report #3, plus "Hiring slows in late December. Here's how to use the quiet week."
- 💬 **Comment CTA:** "MARKET" → DM: weekly hiring report

**Tue Dec 22: 🎬 [Edu]**: "3 things to do in the dead week before January hiring picks up": (1) build one master resume, (2) list 15 target companies, (3) set up a tracker. Show the Kanban.
- 💬 **Comment CTA:** "PLAN" → DM: weekly plan + fresh entry-level roles

**Wed Dec 23: LI [Edu]**: *How many jobs should you apply to per week?* (source: `how-many-jobs-to-apply-to-per-week`)
- 💬 **Comment CTA:** "PLAN" → DM: weekly plan + fresh entry-level roles
- **Hook:** "Spray-and-pray burns you out. Perfectionism stalls you. Use tiers instead:"
- A-list: 3–5 roles/week, fully tailored · B-list: 8–15 roles/week, light tailoring · Skip list.
- "Track 3 numbers: applications, human replies, interviews. Low replies = targeting problem. Replies but no interviews = a different problem."
- **This post introduces the campaign name:** "In January I'm running a #TailorDontSpray challenge. Details next week."

**Sat Dec 26: 🎬 [Engage]**: "Which job seeker are you?" A) spray 100/week, B) perfect 1/month, C) tiered. "Comment your letter."
- 💬 **Comment CTA:** "PLAN" → DM: weekly plan + fresh entry-level roles

---

### Week 5 (Dec 28 – Jan 3): "Tailor, Don't Spray" teaser
**Mon Dec 28: LI [Promo-lite]**: challenge announcement
- 💬 **Comment CTA:** "PLAN" → DM: weekly plan + fresh entry-level roles (the post already asks for "in". Send the PLAN DM as the week-1 checklist)
> Starting Monday Jan 4: the #TailorDontSpray challenge.
>
> 4 weeks. Every week:
> → 3–5 A-list roles, fully tailored
> → 8–15 B-list roles, lightly tailored
> → track replies, not just applications
>
> I'll post a free weekly market report every Monday so you know which skills and companies are hot, and I'll share anonymised before/after results from people taking part.
>
> You can do this with Google Docs and a spreadsheet. Or use ApplyJet free (10 AI tailors, live score, tracker, no card).
>
> Comment "in" and I'll send you the week-1 checklist.

**Wed Dec 30: 🎬 [Engage]**: "Your 2027 job search in 4 weeks: here's the plan" (challenge explainer, end card "starts Monday")
- 💬 **Comment CTA:** "PLAN" → DM: weekly plan + fresh entry-level roles

**Fri Jan 1: LI [Proof/BTS]**: "What I learned shipping ApplyJet in 2026": 3 honest lessons plus sign-ups so far (real number). Build-in-public posts do well on LinkedIn holidays.
- 💬 **Comment CTA:** "TRY" → DM: sign-up + quick start

**Sat Jan 2: Reddit value post**: *paused.*

**✅ Checkpoint (Jan 3): 20 sign-ups.** Review which posts drove clicks (`utm_content`) and double down in Phase 2.

---

## PHASE 2: "TAILOR, DON'T SPRAY" PUSH (Weeks 6–9, Jan 4 – 31)
*Peak job-search month. Same rhythm. Every post ties back to the challenge. Optional: boost the best post.*

**Paid boost (optional):** ~$10–15/day for 2 weeks (Jan 5–18). Boost the best-performing IG carousel from December (Meta ads, ages 18–30, US + Canada, job-search and career interests), optimized for profile visits or messages, so the comment-to-DM flow keeps working. Stop if cost per sign-up is over ~$8 after 7 days. (The `/lp/ads` page only has the Reddit pixel, so add the Meta pixel before optimizing for sign-ups.)

### Week 6 (Jan 4 – 10): Launch week
| Day | Platform | Post | Pillar | Comment CTA |
|---|---|---|---|---|
| Mon | LI | **Challenge kickoff + Market Report #5**: "Week 1 of #TailorDontSpray. Here's what's hiring right now." | Data | "MARKET" |
| Mon | IG Story | Skill of the Week + "challenge week 1" sticker poll: "How many did you send last week?" | Engage | "SKILL" |
| Tue | 🎬 | **Launch demo**: "Watch me tailor a resume to a real job in 60 seconds" (job board → Tailor with AI → score before/after → apply). Pin this to the top of every profile. | Promo | "TRY" |
| Wed | LI + IG | Carousel: "Your week-1 checklist": find 15 postings from the last 7 days → pick 3–5 A-list → tailor → track | Edu | "PLAN" |
| Thu | 🎬 | Posting Decoded #4 (an entry-level posting with "2–3 years required") | Data | "DECODE" |
| Fri | LI | "Entry-level jobs want experience. What counts (it's more than you think)" (source: `entry-level-jobs-that-require-experience`): projects, part-time work, volunteering, translated into the job's language | Edu | "ENTRY" |
| Sat | 🎬 | "Entry-level, 3 years required 🙃" skit → "apply if you hit ~half the must-haves" | Engage | "ENTRY" |

### Week 7 (Jan 11 – 17): AI in hiring
| Day | Platform | Post | Pillar | Comment CTA |
|---|---|---|---|---|
| Mon | LI | Market Report #6 + "challenge check-in: reply with your reply-rate" | Data | "MARKET" |
| Tue | 🎬 | "How recruiters use AI to screen your resume" (source: `how-recruiters-use-ai-to-screen-resumes`): where AI sits (sourcing, screening, scheduling, notes) and what it looks for | Edu | "AI" |
| Wed | LI | **Debate:** "Should you use AI to write your resume? Yes, as an editor, not an author." What recruiters notice in AI-written resumes + the honest workflow (source: `should-you-use-ai-to-write-your-resume`) | Edu/Engage | "AI" |
| Thu | 🎬 | "ChatGPT resume vs tailored resume." Show generic ChatGPT output vs a posting-matched rewrite and score each. Honest comparison, no dunking. | Promo | "AI" |
| Fri | LI | **Proof:** challenge participant story #1 (before/after score + reply count) | Proof | "TRY" |
| Sat | 🎬 | Poll video: "Do you use AI for job applications? 👍 / 👎". Pin the best comment. | Engage | "AI" |
| Sat | — | Reddit post: *paused* | — | — |

### Week 8 (Jan 18 – 24): Interviews (the "it worked, now what" week)
| Day | Platform | Post | Pillar | Comment CTA |
|---|---|---|---|---|
| Mon | LI | Market Report #7 | Data | "MARKET" |
| Tue | 🎬 | "How to pass a one-way video interview" (source: `ai-video-interviews-how-to-prepare`): set up the day before, map must-haves to stories, structure every answer, practice with a timer | Edu | "INTERVIEW" |
| Wed | LI + IG | Carousel: "One-way video interview: 5-step prep" + "Your rights in AI interviews" slide | Edu | "INTERVIEW" |
| Thu | 🎬 | Posting Decoded #7 → "turn these 5 must-haves into 5 interview stories" | Data | "DECODE" |
| Fri | LI | **Proof:** "Halfway through #TailorDontSpray: real numbers from [N] participants" (aggregate, anonymised, real) | Proof | "TRY" |
| Sat | 🎬 | "POV: the tailored application got a reply" (celebration trend + Kanban card moving to *Interviewing*) | Proof/Engage | "TRY" |

### Week 9 (Jan 25 – 31): ATS deep-dive + conversion
| Day | Platform | Post | Pillar | Comment CTA |
|---|---|---|---|---|
| Mon | LI | Market Report #8 + "Who's Hiring New Grads this week" (`who-is-hiring-new-grads`) | Data | "NEWGRAD" |
| Tue | 🎬 | "What the ATS actually grades: keyword match, semantic similarity, parseability, experience fit" (source: `ats-scoring-2026`) | Edu | "ATS" |
| Wed | LI | "Stop using tables in your resume." Parseability explainer + screenshot of a parsed vs broken layout | Edu | "ATS" |
| Thu | 🎬 | **Promo:** "Free resume check: paste any job, see your score and the missing keywords." 15-second straight demo | Promo | "TRY" |
| Fri | LI | **Challenge wrap-up:** results, lessons, and "the tool is free if you want to keep going" | Proof/Promo | "TRY" |
| Sat | — | Reddit post: *paused* | — | — |

**✅ Checkpoint (Jan 31): 65 sign-ups.**

---

## PHASE 3: PROOF & INTERNSHIPS (Weeks 10–13, Feb 1 – 28)
*Shift weight to social proof and bottom-of-funnel. Lean into internship season for summer 2027 using the entry-level pages.*

### Week 10 (Feb 1 – 7): Internship season
| Day | Platform | Post | Pillar | Comment CTA |
|---|---|---|---|---|
| Mon | LI | Market Report #9 + **Who's Hiring New Grads**: companies opening the most entry-level and internship roles last week (`who-is-hiring-new-grads`) | Data | "NEWGRAD" |
| Tue | 🎬 | "New internships posted this week" (screen of `entry-level-jobs`, filter to intern titles on the job board) | Data | "NEWGRAD" |
| Wed | LI + IG | Carousel: "Internship resume with zero experience: 5 sections that count" (projects, coursework, clubs, part-time, volunteering) | Edu | "ENTRY" |
| Thu | 🎬 | Posting Decoded: an internship posting, what it actually wants | Data | "DECODE" |
| Fri | LI | Proof: user story #2 (internship-focused if possible) | Proof | "TRY" |
| Sat | 🎬 | "Rate my internship resume." Live tailor on a volunteer's resume | Engage/Promo | "TAILOR" |
| — | Other | Share the "Who's Hiring New Grads" page in 3–5 campus Discords/clubs where you have a member (ask mods) | Data | "NEWGRAD" |

### Week 11 (Feb 8 – 14): Comparison & decision content
| Day | Platform | Post | Pillar | Comment CTA |
|---|---|---|---|---|
| Mon | LI | Market Report #10 | Data | "MARKET" |
| Tue | 🎬 | Skill of the Week deep-dive: "This skill showed up in [X] entry-level postings last week. Here's how to show it if you have it." | Data | "SKILL" |
| Wed | LI | "Jobscan vs Teal vs Simplify vs ApplyJet: an honest take from someone who builds one" (source: `applyjet-vs-simplify-vs-tealhq…`). Say where competitors are better. Honesty converts. | Promo | "TRY" |
| Thu | 🎬 | Posting Decoded #10 | Data | "DECODE" |
| Fri | LI | **Valentine's week angle:** "Your resume and the job description should be a match 💘": a light, shareable post on keyword match | Engage | "TAILOR" |
| Sat | 🎬 | "Green flags vs red flags in a job posting" (ghost-job content, reworked) | Edu | "REAL" |

### Week 12 (Feb 15 – 21): Canada niche push (secondary audience)
*Uses the Canada posts that are already live. PGWP stays out of product claims since the feature is off, so these are job-search posts for internationals in Canada.*
| Day | Platform | Post | Pillar | Comment CTA |
|---|---|---|---|---|
| Mon | LI | Market Report #11 + "Top Canadian cities hiring entry-level this week" (Toronto/Vancouver/Montréal city pages) | Data | "CANADA" |
| Tue | 🎬 | "'Canadian experience required': what it really means and how to answer it on your resume" (source: `ats-resume-keywords-canada…`, landing "no Canadian experience" copy) | Edu | "CANADA" |
| Wed | LI | "What Canadian tech recruiters look for in 6 seconds" (source: `what-canadian-tech-recruiters-want…`) | Edu | "CANADA" |
| Thu | 🎬 | City Drop: "5 new entry-level jobs in Toronto today" (`entry-level-jobs-today/toronto`) | Data | "CANADA" |
| Fri | LI | Proof: international-grad user story (real, with permission) | Proof | "TRY" |
| Sat | — | Reddit post: *paused* | — | — |

### Week 13 (Feb 22 – 28): 100 sign-up push + recap
| Day | Platform | Post | Pillar | Comment CTA |
|---|---|---|---|---|
| Mon | LI | Market Report #12, framed as a 3-month trend recap ("what changed since December") | Data | "MARKET" |
| Tue | 🎬 | Best-performing video format from the campaign, remade with a new posting | (best) | same as the original post |
| Wed | LI + IG | Carousel: "Everything I learned reading [N] job postings in 3 months" (data + lessons) | Edu | "MARKET" |
| Thu | 🎬 | "We're close to 100 job seekers using ApplyJet. Here's what they taught us" (build-in-public) | Proof | "TRY" |
| Fri | LI | **Milestone post** (when you actually hit it): "100 people. Here's who they are, what worked, and what's next." | Proof | "TRY" |
| Sat | 🎬 | Thank-you + "what should we build next?" poll | Engage | — (thank-you post) |

**✅ Final checkpoint (Feb 28): 100 sign-ups.**

---

## 9. Repurposing system (1 blog post → 10 posts)

Applied to **"How to Tailor Your Resume in 20 Minutes"** (repeat for every post):

| # | Format | Output |
|---|---|---|
| 1 | LI text | "Tailoring = 5 changes in their words" insight |
| 2 | LI carousel (PDF) | 7 steps, one per slide |
| 3 | IG carousel | Same slides, 4:5 crop, bigger type |
| 4 | 🎬 video pt 1 | Steps 1–2 (find must-haves, keyword list) |
| 5 | 🎬 video pt 2 | Steps 3–5 → the Tailor with AI button |
| 6 | 🎬 reply-video | Rewrite a commenter's bullet live |
| 7 | Keyword DM | "TAILOR" commenters get the guide + Posting Decoded |
| 8 | LI comment replies | Reply to every "how do I tailor" comment with one specific tip |
| 9 | IG Story | Poll: "How long do you spend tailoring?" <5 / 5–20 / 20+ min |
| 10 | LI (day 14) | "In case you missed it" + one new example |

**Blog-to-week map:** W1 job market · W1–2 ATS myths · W2 tailoring · W3 ghost jobs · W4 applications per week · W6 entry-level experience · W7 AI screening + AI resume · W8 video interviews · W9 ATS scoring · W11 comparison · W12 Canada posts.

## 10. Engagement playbook
- **Reply to every comment within 2 hours** for the first 3 weeks. It's the single biggest lever for a new account.
- **Recurring prompts:** "Paste a bullet, I'll rewrite it" (LI Fri) · "Drop your target role, I'll decode a posting for it" (🎬 Thu) · "What number application are you on?"
- **Polls (1/week, LI or IG Story):** "Biggest blocker: no replies / no interviews / no offers?" · "Do you tailor every application?" · "Do you use AI to apply?" · "How many applications last week?"
- **Debates (1/week):** "One-click apply is ruining job search." · "Cover letters are dead. Agree?" · "AI resumes all sound the same."
- **Comment keywords (every post):** the question first, then one kind keyword offer. Rotate the wording and never use "comment YES if you agree" bait. Full rules and DMs: `marketing/COMMENT-TO-DM.md`.
- **DM follow-up:** one DM per keyword comment, with a question back. Never more than one follow-up. Log every DM so you can see which keywords turn into sign-ups (`utm_medium=dm`, `utm_content=<keyword>`).

## 11. Trending format opportunities
| Format | ApplyJet version |
|---|---|
| Before/After | Score 42 → 81 on the same resume (real) |
| Myth vs Reality | The 7 ATS myths (one per video = 7 videos) |
| POV | "POV: you finally tailored it and got a reply" |
| Day in the life | "Founder building a job-search tool: day in the life" |
| Reaction/Stitch | Calm, useful replies to viral "job market is cooked" videos |
| This vs That | Generic vs tailored bullet · ChatGPT vs tailored · ghost vs real posting |
| Series | Posting Decoded · Skill of the Week · Monday Market Report · Who's Hiring New Grads |

**Trend rule:** if a job-market trend goes viral (a layoffs story, an "AI interview" clip), respond within 48h with the matching blog angle. Keep it calm and useful, with no fear-mongering.

## 12. Metrics to track (weekly, every Sunday, 15 min)
| Metric | Where | Target |
|---|---|---|
| **Sign-ups by `utm_source`** | GA4 / PostHog (`signup_completed`) | Running total vs checkpoint |
| Social → site clicks | UTM sessions | ~190/week |
| Visit → sign-up rate | GA4 | ≥4%. If <2%, fix the landing page before posting more |
| LI: impressions, comments, profile views | LinkedIn analytics | Comments > likes on 1 post/week |
| 🎬: 3-sec hold %, avg watch %, profile visits | TikTok/IG insights | Hold ≥60%. Rewrite hooks on videos <40% |
| Keyword comments → DMs sent → sign-ups | DM log + `utm_medium=dm` | ≥10% of DMs become sign-ups. If lower, change what the DM sends |
| Paid boost: cost per sign-up | Meta Ads | Stop if > ~$8 after 7 days |
| Proof pipeline | Notes doc | 3 stories by Jan 3, 8 by Jan 31 |

### If you're behind at a checkpoint
1. **Traffic fine, sign-ups low:** landing-page problem. Check the mock testimonials are gone, make the CTA "Paste a job, see your score free", and run `/market landing`.
2. **Low traffic:** cut LinkedIn to 2×/week and put that time into keyword DMs, comment replies and a second weekly Posting Decoded video (the data series is your most repeatable hook).
3. **Videos flat after 4 weeks:** drop to 2/week and only remake formats that beat the median.

---

### Suggested follow-ups
- `/market landing`: CRO pass on the homepage/signup before January traffic
- `/market emails`: welcome + "finish your first tailor" sequence so sign-ups activate
- `/market ads`: Meta boost creative for the Jan 5–18 test
