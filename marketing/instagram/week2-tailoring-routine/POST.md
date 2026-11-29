# IG Carousel: Week 2 — "Tailor Your Resume in 20 Minutes"
**Planned slot:** Wed Dec 9, 2026, ~6:00 PM ET (see SOCIAL-CALENDAR.md, Week 2)
**Source:** /blog/how-to-tailor-your-resume-to-a-job-description · **Format:** 10 slides, 1080×1350 (4:5)
**Files:** `slide-01.png` … `slide-10.png` (upload in order). To edit text, change `carousel.html` and re-render (command at bottom).

This is the first carousel with a product slide (slide 10). Slides 1–9 work without ApplyJet, so the post still earns saves from people who never click.

---

## Caption (paste as-is)

Tailoring your resume doesn't mean rewriting it from scratch for every job. It's 7 small changes, in the employer's own words. ✂️

1️⃣ Find the 5 must-haves in the posting
2️⃣ Write them in their exact words
3️⃣ Match your headline to the role
4️⃣ Move your strongest bullets up and add a result
5️⃣ Update skills, cut what doesn't fit
6️⃣ Could you back up every line in an interview?
7️⃣ Save it as Firstname-Lastname-Role-Company.pdf

20 minutes for your top-choice roles. 5 minutes (headline + skills) for the rest.

Save this 📌 for your next application, and send it to a friend who's still sending the same resume everywhere.

Which step do you usually skip? Drop the number 👇

Want the full step-by-step guide, plus a real job posting broken down with this exact method? Comment "TAILOR" and we'll DM you both 📩

(Or if you'd rather skip steps 2–5, ApplyJet does them in one click. Free, link in bio.)

## First comment (hashtags)
#resumetips #tailoredresume #atsresume #jobsearchtips #entryleveljobs #newgradjobs #resumehelp #careeradvice #jobhunting #jobsearch #careertips #TailorDontSpray

## When someone comments "TAILOR"
1. Reply publicly (rotate): `Sent! Check your DMs 📩` · `Just sent it 🙂` · `On its way!`
2. Send this DM:
```
Hey! Thanks for commenting. Here's the full 20-minute tailoring routine, step by step:
https://applyjetai.com/blog/how-to-tailor-your-resume-to-a-job-description?utm_source=instagram&utm_medium=dm&utm_campaign=tailor-dont-spray&utm_content=tailor

And here's the method on a real job posting (what they actually want, the keywords, and a tailored bullet):
https://applyjetai.com/blog/hiring/job-posting-decoded?utm_source=instagram&utm_medium=dm&utm_campaign=tailor-dont-spray&utm_content=tailor

P.S. If you'd rather not do it by hand, ApplyJet does steps 2–5 for you, free to start: https://applyjetai.com/signup?utm_source=instagram&utm_medium=dm&utm_campaign=tailor-dont-spray&utm_content=tailor

What role are you tailoring for right now?
```
Full playbook for all keywords: `marketing/COMMENT-TO-DM.md`.

## Alt text
Slide 1: "Tailor your resume in 20 minutes" cover listing 7 steps. Slides 2–8: one step per slide with an example: highlighted job requirements, the posting's wording vs yours, a headline and a bullet rewritten before and after, a skills list, a final checklist, and a file-naming example. Slide 9: don't keyword-stuff, with 20 minutes for top roles and 5 for the rest. Slide 10: ApplyJet does steps 2–5 in one click, free, or comment "TAILOR" for the full guide.

---

## Before posting
- **Bio link** (swap from Week 1):
  `https://applyjetai.com/signup?utm_source=instagram&utm_medium=social&utm_campaign=tailor-dont-spray&utm_content=ig-w2-tailoring`
- **Pairs with:** Thu Dec 10 video "Or… you could do steps 2 through 5 in one click" (calendar). Post the video the next day so carousel savers see the demo.

## First hour
- Reply to every comment. If someone says which step they skip, reply with one tip for that step.
- Share to your Story with a poll sticker: "How long do you spend tailoring? <5 min / 5–20 / 20+".
- DM to 5–10 friends who are job hunting.

## Compare against Week 1 at 48h and 7 days
| Signal | Week 1 (ATS myths) | Week 2 (this post) |
|---|---|---|
| Reach | | |
| Saves (% of reach) | | |
| Shares (% of reach) | | |
| Profile visits | | |
| Link clicks (`utm_content=ig-w2-tailoring`) | | |
| Swipe-through to slide 10 | | |

**What this tells you:**
- **Week 2 more saves, same clicks:** how-to content beats myth-busting. Make more step-by-step carousels.
- **Week 2 more clicks:** the product slide works. Keep a soft product slide at the end of how-to posts.
- **Week 2 lower reach:** the cover is weaker than Week 1's. Next time try a question cover ("Why does your resume get ignored?").

---

## Re-render after editing
```bash
cd marketing/instagram/week2-tailoring-routine
for n in $(seq 1 10); do
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --hide-scrollbars \
    --force-device-scale-factor=1 --window-size=1080,1350 --virtual-time-budget=8000 \
    --screenshot="$PWD/$(printf 'slide-%02d.png' $n)" "file://$PWD/carousel.html?n=$n"
done
```
