# IG Carousel: Week 1 — "7 ATS Myths vs Facts"
**Planned slot:** Wed Dec 2, 2026, ~6:00 PM ET (see SOCIAL-CALENDAR.md, Week 1)
**Source:** /blog/ats-myths-vs-facts · **Format:** 10 slides, 1080×1350 (4:5)
**Files:** `slide-01.png` … `slide-10.png` (upload in order). To edit text, change `carousel.html` and re-render (command at bottom).

---

## Caption (paste as-is)

The ATS gets blamed for every rejection. But a lot of what you've heard about it is outdated, and a couple of "tips" can actively hurt your resume. 👀

Quick version:
❌ It mostly ranks resumes. It doesn't auto-delete them
❌ There's no magic "80% score"
⚠️ Design is fine. Columns, tables and text boxes are the real problem
❌ White-text keywords? Recruiters can see them
⚠️ PDFs are fine, as long as they're text-based
❌ One resume for every job won't rank well
⚠️ AI ranks candidates, but a person still decides

Save this for your next application 📌 and send it to the friend who's still hiding keywords in white text.

Which myth did you believe? Drop the number 👇

Want the full guide, plus the skill that showed up most in last week's real job postings? Comment "ATS" and we'll DM you both 📩

## First comment (hashtags)
#atsresume #resumetips #jobsearchtips #entryleveljobs #newgradjobs #resumehelp #careeradvice #jobhunting #jobsearch #internshipsearch #careertips #TailorDontSpray

## When someone comments "ATS"
1. Reply publicly (rotate): `Sent! Check your DMs 📩` · `Just sent it 🙂` · `On its way!`
2. Send this DM (Professional account: "Reply privately" from the comment, or automate with ManyChat):
```
Hey! Thanks for commenting. Here's the full ATS myths vs facts guide:
https://applyjetai.com/blog/ats-myths-vs-facts?utm_source=instagram&utm_medium=dm&utm_campaign=tailor-dont-spray&utm_content=ats

And this one shows what job postings are actually asking for right now, the skill that showed up most in last week's entry-level postings:
https://applyjetai.com/blog/hiring/skill-of-the-week?utm_source=instagram&utm_medium=dm&utm_campaign=tailor-dont-spray&utm_content=ats

The short version: one column, standard headings, and the posting's exact keywords wherever they're true for you.

Which myth surprised you most?
```
Full playbook for all keywords: `marketing/COMMENT-TO-DM.md`.

## Alt text (accessibility, set per slide if you have time)
Slide 1: "7 ATS rules you can stop believing" cover. Slides 2–8: one myth per slide with a verdict and what to do instead. Slide 9: checklist of what actually gets you through an ATS. Slide 10: save prompt, free match score, and "comment ATS" for the full guide.

---

## How to run the test

**Before posting:** set the bio link to
`https://applyjetai.com/signup?utm_source=instagram&utm_medium=social&utm_campaign=tailor-dont-spray&utm_content=ig-w1-ats-myths`

**First hour after posting (matters most for reach):**
- Reply to every comment. Ask a follow-up question ("which part tripped you up?").
- Share it to your Story with a poll sticker: "Did you believe any of these? Yes / No".
- DM it to 5–10 friends who are job hunting. Early saves and shares push it to non-followers.

**Read results at 48h and again at 7 days (Insights → this post):**

| Signal | What it tells you | Good for a small account |
|---|---|---|
| **Saves** | Content is useful. This is the main carousel signal | ≥ 3% of reach |
| **Shares** | People sent it to friends | ≥ 1% of reach |
| Reach from non-followers | The algorithm picked it up | ≥ 40% of reach |
| Swipe-through to slide 10 | The cover and pacing work | Check "sequence" drop-off by slide |
| Profile visits → link clicks | Interest in the product | Any clicks at all = a win for post #1 |
| Comments with a myth number | The engagement hook works | — |

**What to do next:**
- **High saves, low clicks:** the content works but the CTA doesn't. Next carousel: make slide 10 show a real screenshot of the match score.
- **Low reach overall:** the cover isn't stopping the scroll. Test a more personal hook next time ("I believed myth #4 for 2 years").
- **Strong on both (top post on your account):** boost it for $5/day for 3 days to job-seeker interests (18–30, US + Canada), sending traffic to the bio link above. Compare cost per sign-up against Reddit.

**Optional A/B for the cover** (post the second version as a Reel cover or in 2 weeks): "Your resume isn't getting rejected by a robot." vs the current "7 ATS 'rules' you can stop believing."

---

## Re-render after editing
```bash
cd marketing/instagram/week1-ats-myths
for n in $(seq 1 10); do
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --hide-scrollbars \
    --force-device-scale-factor=1 --window-size=1080,1350 --virtual-time-budget=8000 \
    --screenshot="$PWD/$(printf 'slide-%02d.png' $n)" "file://$PWD/carousel.html?n=$n"
done
```
