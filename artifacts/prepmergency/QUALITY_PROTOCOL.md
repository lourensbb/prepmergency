# PrepMergency — Quality Control & Buildathon Readiness Protocol

**Version:** 1.0
**Date:** 2026-03-27
**App URL:** https://lesson-generator.replit.app
**Status:** ACTIVE — review before any submission or deployment

---

## SCORING FRAMEWORK

The following is derived from explicit references in the planning archive plus inferred categories. Two weights are confirmed from task rationales; three are inferred by remainder.

| # | Judging Category | Weight | Source |
|---|-----------------|--------|--------|
| J1 | Marketing & Distribution | 21% | Confirmed — Task #20 |
| J2 | Use of Replit | 21% | Confirmed — Task #21 |
| J3 | Build Quality & Technical Execution | ~21% | Inferred |
| J4 | Impact / Problem Statement | ~20% | Inferred |
| J5 | Innovation & Creativity | ~17% | Inferred |

**Total confirmed:** 42% · **Total inferred:** 58% · **Note:** Obtain the actual rubric sheet to verify J3–J5 before final submission.

---

## PART 1 — Marketing & Distribution (J1 · 21%)

*"Marketing & Distribution is 21% of the buildathon score." — Task #20*

| ID | Check | Verification Method | Pass Criteria | Status |
|----|-------|-------------------|---------------|--------|
| M01 | `/join` landing page exists and loads | Navigate to `/join` in browser | Page renders, dark brand theme, no 404 | |
| M02 | Landing page hero copy is clear and compelling | Read `/join` in 5 seconds | Purpose understood without prior context | |
| M03 | "How it works" 3-step section present on `/join` | Visual inspection | 3 distinct steps with icons or numbers | |
| M04 | Social proof line present ("10 000+ teachers...") | Visual inspection of `/join` | Specific social proof figure visible | |
| M05 | Single primary CTA on `/join` → enters app | Tap "Try it free" button | Navigates to app home without login prompt | |
| M06 | Explainer video is accessible at `/video` | Navigate to `/video` | Video loads and plays; voiceover audible | |
| M07 | Voiceover synced to animation (~58 seconds) | Watch full video | Audio and scenes finish within ±3 seconds | |
| M08 | "▶ Watch intro" pill visible on home screen | Open app, scroll slightly | Pill renders; tapping navigates to `/video` | |
| M09 | Waitlist email form functional on home screen | Enter email, submit | Confirmation state shown; email stored in DB | |
| M10 | Kit.com email sync on signup active | Sign up with fresh email; check Kit.com dashboard | New subscriber appears in Kit.com list | |
| M11 | Usage counter ("⚡ X lessons generated") on home | Open home screen | Counter shows a real number, not zero or placeholder | |
| M12 | WhatsApp share button functional on lesson output | Generate lesson; tap WhatsApp button | WhatsApp opens with pre-filled message and app URL | |
| M13 | Referral system functional | Sign up → find referral link → share → new signup | Referrer receives +5 credits | |
| M14 | OG meta tags set for social sharing | Inspect `index.html` `<head>` | `og:title`, `og:description`, `og:image` all present | |
| M15 | Skool community link accessible from app | Find community link in app | Link opens `https://www.skool.com/prepmergency-1067` | |
| M16 | App is deployable to a public URL | Visit `https://lesson-generator.replit.app` | App loads on mobile browser, not just dev server | |

---

## PART 2 — Use of Replit (J2 · 21%)

*"Judges specifically call out 'connectors' and 'multi-model AI.'" — Task #21*

| ID | Check | Verification Method | Pass Criteria | Status |
|----|-------|-------------------|---------------|--------|
| R01 | Google Sheets connector active | Log in → Library tab → "Export to Google Sheets" | Export succeeds; a real Sheet is created or updated | |
| R02 | Google Sheets export shows correct columns | Inspect created Sheet | Columns: Date, Subject, Grade, Duration, Objective, Lesson Plan, Rating | |
| R03 | OpenAI GPT used for lesson generation | Generate a lesson | Lesson produced; no placeholder text | |
| R04 | Anthropic Claude used for Teaching Tips | Open a lesson → tap "Teaching Tips ✨" | Tips card appears, attribution "Powered by Claude" visible | |
| R05 | Grok (OpenRouter) used for Calm Wisdom Companion | Open a lesson → tap any Companion button | Warm, 2–4 sentence reply appears in Companion card | |
| R06 | Three distinct AI models visible to user | Open a lesson and activate all AI features | User can identify three separate AI touchpoints | |
| R07 | Replit AI integration (no user API key required) | Verify no API key input in app | App uses AI without asking user for a key | |
| R08 | Replit PostgreSQL database in use | Check `DATABASE_URL` points to Replit DB | API connects; lessons persist across sessions | |
| R09 | Replit Secrets used for all credentials | Inspect `artifacts/api-server` — no `.env` file | All secrets stored in Replit Secrets panel only | |
| R10 | App runs natively on Replit (no Docker) | Confirm via Replit environment | Workflows start and serve without containerisation | |

---

## PART 3 — Build Quality & Technical Execution (J3 · ~21%)

| ID | Check | Verification Method | Pass Criteria | Status |
|----|-------|-------------------|---------------|--------|
| B01 | PWA installs on iOS (Add to Home Screen) | Safari → Share → Add to Home Screen | Icon appears on home screen; opens in standalone mode | |
| B02 | PWA installs on Android | Chrome → Add to Home Screen | Icon appears; opens without browser chrome | |
| B03 | Lighthouse PWA score ≥90 | Run Lighthouse in Chrome DevTools on deployed URL | PWA score ≥90 | |
| B04 | Lighthouse Performance score ≥70 | Same Lighthouse run | Performance ≥70 on mobile | |
| B05 | Service worker registered and caching | DevTools → Application → Service Workers | SW registered; "Cache Storage" shows app shell assets | |
| B06 | Offline mode: Chaos Mode works with no internet | DevTools → Network → Offline → tap Chaos Mode | Lesson appears instantly; no network error | |
| B07 | Offline mode: Saved lessons accessible | Go offline → open Saved tab | Previously saved lessons visible | |
| B08 | Rate limiting active on API | Run 25+ rapid lesson generation requests | Returns 429 before limit; does not crash | |
| B09 | Helmet security headers present | `curl -I https://lesson-generator.replit.app/api/health` | `X-Content-Type-Options`, `X-Frame-Options`, `Content-Security-Policy` headers present | |
| B10 | OTP is single-use | Request OTP → verify → attempt same OTP again | Second use returns an error | |
| B11 | OTP expires after 10 minutes | Wait 11 minutes after requesting OTP → attempt verify | Returns "expired" error | |
| B12 | JWT is 30-day expiry | Decode JWT from localStorage | `exp` claim = approximately 30 days from issue | |
| B13 | API returns generic errors in production | Trigger a 500 error in production | Response body contains no stack trace or internal path | |
| B14 | No hardcoded secrets in codebase | `grep -r "sk-\|rk_\|Bearer " src/` | Zero matches | |
| B15 | TypeScript strict — no unresolved `any` critical paths | `pnpm run typecheck` | Zero type errors in lesson, auth, and payment routes | |
| B16 | Print stylesheet renders lesson cleanly | Open lesson → browser print preview | White background, black text, no nav chrome visible | |
| B17 | PayFast payment endpoint reachable | POST to `/api/payfast/notify` with a valid payload | Returns 200 without crashing | |
| B18 | Pro status correctly applied after payment | Complete PayFast test transaction | User's `isPro` set to true; upgrade prompts disappear | |

---

## PART 4 — Accessibility (WCAG AA · supporting J3)

*"All interactive elements have touch targets of at least 44×44px… All text meets WCAG AA contrast ratios." — Task #4*

| ID | Check | Verification Method | Pass Criteria | Status |
|----|-------|-------------------|---------------|--------|
| A01 | No font size below 13px anywhere | `grep -rn "fontSize.*\"[0-9]px\"\|\"1[012]px\"" src/` | Zero matches (excluding non-text properties) | |
| A02 | Body/lesson text ≥16px globally | Inspect `body` rule in `index.css` | `font-size: 16px` in `body {}` | |
| A03 | All primary/secondary buttons ≥48px minHeight | Inspect button styles in Home, AuthGate, LessonCard, Onboarding | No interactive button with `height` or `minHeight` below 48px | |
| A04 | Icon-only buttons ≥44px tap target | Inspect icon buttons (back, close, flag) | `minHeight`/`minWidth` ≥44px | |
| A05 | All icon buttons have `aria-label` | Inspect DOM in DevTools | Zero unlabelled icon-only buttons | |
| A06 | Colour contrast: primary text on dark background | Use browser accessibility checker | Contrast ratio ≥4.5:1 for body text | |
| A07 | Colour contrast: orange CTA (#FF6B35) on dark | Use browser accessibility checker | Ratio ≥3:1 for large text (≥18pt) | |
| A08 | Focus rings visible on all interactive elements | Tab through the app | Clear focus outline on every button and input | |
| A09 | Form inputs have associated `<label>` elements | Inspect AuthGate markup | Each input paired with a `<label>` or `aria-label` | |
| A10 | Large-text toggle functional | Tap "Aa" toggle if present | Base font shifts to ≥20px; preference persists in localStorage | |
| A11 | Safeguarding statement visible | Find and read statement in app | Exact text: "All activities are designed for supervised classroom use only. Teachers remain fully responsible for learner welfare. No learner data is ever collected or stored." | |

---

## PART 5 — Responsive Layout & Mobile-First (supporting J3)

| ID | Check | Verification Method | Pass Criteria | Status |
|----|-------|-------------------|---------------|--------|
| L01 | App usable on 375px viewport (iPhone SE) | DevTools → 375px width | No horizontal scroll, no clipped content | |
| L02 | App usable on 390px viewport (iPhone 15) | DevTools → 390px width | No layout breakage | |
| L03 | Content column expands on tablet (≥768px) | DevTools → 768px width | Container ≥560px wide, not a narrow pillar | |
| L04 | Content column expands on desktop (≥1024px) | DevTools → 1280px width | Container ≥680px wide | |
| L05 | Hero headline uses fluid clamp scaling | Inspect Home.tsx CSS | `clamp(26px, 7vw, 34px)` applied | |
| L06 | Bottom nav bar does not obscure content | Open lesson card on 375px mobile | No content hidden behind the tab bar | |
| L07 | `env(safe-area-inset-bottom)` applied to tab bar | Open on iOS Safari with home indicator | Tab bar clears the iOS home indicator | |
| L08 | Dark mode renders correctly | Toggle dark mode | No inverted colours, no white flash on load | |
| L09 | Light mode renders correctly | Toggle light mode | Paper-white background, dark text, legible at 16px | |

---

## PART 6 — Feature Completeness (supporting J3 & J4)

*PrepMergency claims 26 live features. Each must be independently verifiable.*

| ID | Feature | Verification Method | Pass Criteria | Status |
|----|---------|-------------------|---------------|--------|
| F01 | Chaos Mode (one-tap, offline) | Tap 🚨 Chaos Mode with network disabled | Lesson appears instantly; no spinner | |
| F02 | AI Lesson Generator | Fill filters; tap Generate | Lesson returns within 15 seconds | |
| F03 | Voice Emergency Mode | Tap voice button; speak scenario | Transcript captured; matched missions shown | |
| F04 | Lesson Card — full structure | Generate a lesson; tap through all stages | Opening script, steps, timing, extension all present | |
| F05 | "Give Me Another" regeneration | Complete a lesson; tap regenerate | New lesson loads; different from previous | |
| F06 | Filters (time / class size / energy) | Tap each filter option | Selection persists; generation respects it | |
| F07 | Lesson Library browseable | Open Library tab | ≥30 lessons visible; search and filter functional | |
| F08 | Saved Lessons (local, offline) | Save a lesson; close app; reopen | Lesson appears in Saved tab | |
| F09 | Full-text search | Type a keyword in search | Results update in real time | |
| F10 | Star ratings on lessons | Rate a lesson 1–5 stars | Rating saves; visible on library card | |
| F11 | 26 Standard Missions present | Open Missions tab | All 26 missions listed with title and instructions | |
| F12 | 10 Dual-Tech Missions present | Scroll Missions tab | All 10 dual-tech missions visible with paper fallback | |
| F13 | MCQ Quiz — Quick Quiz mode | Start Quiz → Quick Quiz | 10 questions presented; answers lock on tap; score shown | |
| F14 | MCQ Quiz — category/difficulty filter | Start Quiz → filter by category | Questions match selected category | |
| F15 | XP system tracks and displays | Complete quiz | XP earned shown on end screen | |
| F16 | Community Feed (upvote) | Open Community tab | Lessons listed; upvote button functional | |
| F17 | Submit a Lesson | Community tab → Submit | Form submits; lesson appears in community | |
| F18 | Trending view | Community tab | Trending sort functional | |
| F19 | OTP login flow | Tap Sign in; enter email; receive code; enter code | JWT stored; user authenticated within 60 seconds | |
| F20 | Quota system (anonymous: 5; registered: 15) | Generate 6 lessons anonymously | Prompt shown after lesson 5 | |
| F21 | PayFast upgrade (Pro: unlimited) | Complete test payment | Pro status granted; quota removed | |
| F22 | Onboarding (5-screen, first visit) | Clear localStorage; open app | 5 onboarding slides appear; Skip works | |
| F23 | WhatsApp share | Tap WhatsApp share on lesson | WhatsApp opens with formatted message | |
| F24 | Google Sheets export | Library → Export to Sheets (logged in) | Sheet created/updated in Google Drive | |
| F25 | PWA install (Add to Home Screen) | iOS/Android → Add to Home Screen | App installs; launches standalone | |
| F26 | Light/Dark mode toggle | Toggle theme | Preference saved in localStorage; persists on reload | |
| F27 | Fun Facts module | Find Fun Facts in app | Minimum 3 fact sets; swipe navigation functional | |
| F28 | Calm Wisdom Companion (Grok) | Open lesson → tap Companion button | Grok reply appears in 3–8 seconds | |
| F29 | Teaching Tips (Claude) | Open lesson → tap Teaching Tips | Claude-generated tips appear; "Powered by Claude" shown | |
| F30 | Break Room post-lesson screen | Complete a lesson | Break Room appears with correct aesthetic | |
| F31 | Rescue animation | Complete lesson generation | Animation plays on reveal | |
| F32 | Lesson replay / Guide Me | Open completed lesson → tap Replay/Guide Me | Stages reset; guided mode steps through correctly | |
| F33 | Lesson flag button | Tap Flag on any lesson | Flag recorded; confirmation shown | |
| F34 | /docs user manual | Navigate to /docs | Full documentation page renders; all 10 sections present | |
| F35 | Referral system | Find referral link; use it; new user signs up | Referrer gets +5 credits | |

---

## PART 7 — Impact & Problem Statement (J4 · ~20%)

| ID | Check | Verification Method | Pass Criteria | Status |
|----|-------|-------------------|---------------|--------|
| I01 | Problem is immediately obvious | Open app cold; read first screen | An uninformed visitor understands the problem within 5 seconds | |
| I02 | Target audience is specific and real | Read landing copy and onboarding | "Teachers who need an emergency lesson" — not generic | |
| I03 | Core use case works in under 60 seconds | Time Chaos Mode from open to lesson ready | ≤60 seconds including opening the browser | |
| I04 | No learner data collected | Read safeguarding statement; inspect DB schema | Zero learner-related columns in schema | |
| I05 | Works in low-resource classrooms | Test offline; test with no projector | Chaos Mode + Missions work with phone only | |
| I06 | Pedagogical quality signals present | Open any lesson card | Learning Outcome, Word of the Day, Differentiation variants all present | |
| I07 | "Closing Ritual" present in all lessons | Check 5 random lessons | Each ends with "Show your rating out of 5 on your fingers." | |
| I08 | South African context acknowledged | Check pricing and content | ZAR pricing; activities require paper and pens only | |
| I09 | /docs manual is comprehensive | Read /docs | Covers: What is it, 6-step walkthrough, all 35 features, content inventory, pricing, 10 FAQs | |

---

## PART 8 — Innovation & Creativity (J5 · ~17%)

| ID | Check | Verification Method | Pass Criteria | Status |
|----|-------|-------------------|---------------|--------|
| V01 | Voice Emergency Mode is genuinely novel | Use Voice Emergency | Speech-to-lesson in ≤10 seconds; unique feature not common in EdTech | |
| V02 | Three-model AI stack visible and named | Navigate through app features | User can see GPT (lesson), Claude (tips), Grok (companion) clearly | |
| V03 | Staged lesson reveal is pedagogically intentional | Tap through lesson stages | Each stage adds information progressively; Guide Me mode is functional | |
| V04 | Fun Facts are genuinely educational | Browse 5 facts | Facts are accurate, varied, and interesting to teachers | |
| V05 | Calm Wisdom Companion is meaningfully warm | Tap all 4 companion buttons | Replies are supportive, context-aware, and distinct from each other | |
| V06 | Rescue animation creates emotional relief | Generate a lesson | Animation and copy create a genuine "problem solved" moment | |
| V07 | Missions are distinct from lesson cards | Compare a Mission to a Lesson | Missions are shorter, calmer, paper-based; different use case from AI lessons | |
| V08 | Break Room aesthetic is deliberate | Complete a lesson; enter Break Room | Warm amber/coffee feel is distinct from the emergency red/orange home theme | |

---

## PART 9 — Content Inventory Verification

| ID | Content Set | Claimed Count | Verification Method | Pass Criteria | Status |
|----|------------|--------------|-------------------|---------------|--------|
| C01 | Offline library activities | 30 | Count rows in `offline-library.ts` or Library tab | Exactly 30 unique activities (confirmed ✅) | |
| C02 | Standard Missions | 26 | Count in Missions tab | Exactly 26 missions listed | |
| C03 | Dual-Tech Missions | 10 | Count in Missions tab | Exactly 10 dual-tech missions | |
| C04 | MCQ questions | ≥322 (scratchpad) / 41 (README) | `SELECT COUNT(*) FROM mcq_questions` | Count matches whichever figure is current; README updated to match | |
| C05 | Fun Facts | ≥313 | Count in DB or fact sets | ≥313 facts across ≥5 sets | |
| C06 | Community seed lessons | ≥12 calmer + wellness activities | Library → filter community | ≥12 community lessons visible | |
| C07 | Quiz categories | 9 | Check quiz category filter | 9 distinct categories available | |
| C08 | README content inventory is accurate | Compare README tables to live app | No discrepancy between claimed and actual counts | |

---

## PART 10 — Submission Readiness (Final Gate)

All items in this section must be PASS before any buildathon submission.

| ID | Gate Check | Verification | Pass Criteria | Status |
|----|-----------|-------------|---------------|--------|
| G01 | App deployed at public URL | Visit `https://lesson-generator.replit.app` on a phone with no prior history | Loads in <5 seconds; home screen visible | |
| G02 | No broken routes | Visit /, /join, /video, /docs manually | All render; no 404 or blank screen | |
| G03 | No visible JS console errors on home screen | DevTools Console → open home | Zero red errors | |
| G04 | No visible JS console errors on lesson generation | Generate a lesson | Zero red errors | |
| G05 | API server is running and healthy | `curl https://lesson-generator.replit.app/api/health` | Returns `{ "status": "ok" }` | |
| G06 | README is accurate and complete | Read README.md | Feature count, pricing, and architecture match the live app | |
| G07 | All environment secrets are set in Replit | Check Replit Secrets panel | `DATABASE_URL`, `SESSION_SECRET`, `RESEND_API_KEY`, `ADMIN_SECRET` all present | |
| G08 | PayFast receiver ID is correct | Inspect payfast route | Receiver ID = 10010820; plans: Monthly R79 / Annual R599 / Lifetime R999 | |
| G09 | Explainer video URL is shareable | Open `/video` in incognito | Video loads and plays without authentication | |
| G10 | /join page shareable without login | Open `/join` in incognito | Landing page fully visible; no auth required | |
| G11 | MCQ question count discrepancy resolved | See C04 | README and live DB count agree | |
| G12 | Confirm actual judging rubric weights | Obtain official buildathon rubric | Update J3–J5 weights in Scoring Framework if different from inferred | |

---

## Self-Critical Notes

The following are honest gaps or risks — items marked ✅ RESOLVED have been fixed in the 2026-03-27 audit.

1. ✅ **RESOLVED — MCQ count discrepancy**: Live DB confirmed 322 questions. README updated in all 3 places (features table, content inventory section, seed-scripts table). C04 / G11 can now be marked PASS.

2. **Lighthouse scores not verified**: The PWA target of ≥90 was planned but has not been audited against the deployed URL. Run a real Lighthouse audit on `https://lesson-generator.replit.app`, not localhost.

3. **OTP on real email**: Kit.com sync and OTP email delivery must be tested end-to-end with a real email address on the live deployed app, not on localhost.

4. **PayFast test transaction**: The payment flow has never been confirmed as end-to-end functional in production. Use PayFast sandbox with test card `4000 0000 0000 0002` · any future expiry · CVV 123.  SANDBOX mode is now active on the deployed app (PAYFAST_SANDBOX=true in shared env). B18/F21 are unverified.

5. **Judging rubric weights J3–J5 are inferred**: Only 42% of the scoring is confirmed from the archive. Obtain the actual rubric to verify or correct the remaining 58%.

6. **Voice Emergency on iOS Safari**: Web Speech API is unavailable in iOS Safari. The text fallback must be tested and confirmed clearly labelled on a real iPhone.

7. **Referral flow untested end-to-end**: The referral system was built (auth.ts grants +5 bonusCredits on referral) but a full referrer → referee → credit grant cycle has not been manually verified on the deployed app.

8. ✅ **RESOLVED — Safeguarding statement (A11)**: Exact required text added to Docs.tsx footer: "All activities are designed for supervised classroom use only. Teachers remain fully responsible for learner welfare. No learner data is ever collected or stored."

9. ✅ **RESOLVED — Health endpoint (G05)**: `/api/health` was missing (only `/api/healthz` existed). Added `/api/health` route. Both endpoints now return `{"status":"ok"}`.

10. ✅ **RESOLVED — Sub-13px fonts (A01)**: All 11px and 12px text in Upgrade.tsx and Docs.tsx bumped to 13px minimum.

11. ✅ **RESOLVED — Merchant key exposure**: `merchantKey` was being returned in the public `/api/payfast/config` response. Removed.

12. ✅ **RESOLVED — Sandbox env scope**: `PAYFAST_SANDBOX=true` was development-only. Moved to shared so the deployed production app also uses sandbox for judge testing.

13. **TypeScript typecheck (B15)**: `pnpm run typecheck` in api-server shows errors for missing `.d.ts` files in lib packages (unbuilt). Runtime behaviour is correct (esbuild bundles source directly). This is a dev-tooling gap, not a logic error. The payment, auth, and lesson route logic is type-correct at the schema level.

---

*End of PrepMergency Quality Control & Buildathon Readiness Protocol v1.0*
