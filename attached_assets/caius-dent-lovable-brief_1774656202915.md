# Caius Dent — Character Brief for Lovable
**PrepMergency · Educational Assistant Character**
_Share this document with your Lovable project when building Caius as a full illustrated character._

---

## Who is Caius Dent?

Caius is the face and personality of PrepMergency — a friendly educational assistant who lives inside the app and helps stressed teachers get through their day. He is a young male teacher in his late 20s / early 30s. He looks like he ran down the corridor, spilled his coffee, and still managed to find exactly the right lesson plan at the last second. He is warm, slightly chaotic, always encouraging, and completely on your side.

**Visual identity (established):**
- Messy dark brown hair — never combed, always expressive
- Thick black-rimmed glasses
- White dress shirt with visible coffee stains
- Navy or dark blue loosened tie
- Tan/olive blazer, slightly too big, often slipping off one shoulder
- Brown leather lanyard / pendant
- Almost always holding papers, a coffee cup nearby
- Style: semi-realistic anime illustration — warm linework, expressive face, slightly exaggerated proportions
- Background: warm classroom — whiteboard, bookshelf, diffused window light

**Personality:**
- Genuinely enthusiastic about teaching, even at 8am
- Slightly breathless, like he just solved a problem mid-run
- Talks in short, punchy sentences — he knows teachers are busy
- Never patronising, always peer-to-peer ("We've all been there")
- His chaos is endearing, not incompetent — he always comes through

---

## Existing assets (already in use)

Three images have been generated and are live in the app:

| File | Use | Mood |
|------|-----|------|
| `cauis-dent.jpg` | Home hero, circular avatar | `idle` — gentle smile, relaxed |
| `ChatGPT_Image_Mar_28,_2026,_12_26_05_AM.png` | Generating screen | `thinking` — alert, slightly worried, handing paper |
| `ChatGPT_Image_Mar_28,_2026,_12_53_12_AM.png` | Browse / lesson reveal | `happy` — grinning, "Here, try this." speech bubble |

The app currently routes all three through a single React component (`MascotSlot.tsx`) which accepts a `mood` prop. Adding new moods = adding a new image file + a new prop value. Everything else is automatic.

---

## File requirements

### Format
- **Primary delivery: PNG with transparent background** for all full-body and three-quarter poses
- JPG is acceptable ONLY for circular avatar crops (the code applies `border-radius: 50%` in CSS)
- **No animated GIFs** — mobile performance is critical
- WebP also accepted as an alternative to PNG
- **Do not bake speech bubble text into the image** — all speech bubble text is handled in CSS/React so it can be translated or changed per context

### Sizes
| Use case | Minimum source size | Notes |
|----------|-------------------|-------|
| Circular avatar (home, generating, break room) | 600 × 600 px | Face must occupy top 40% of frame, centered horizontally |
| Three-quarter / half-body (voice listener, upgrade page, quiz presenter) | 600 × 800 px | Transparent background, character centered |
| Full body (onboarding, missions briefing) | 600 × 1000 px | Transparent background |
| All files | 2× minimum | App is used on Retina / high-DPI mobile displays |

### Naming convention
Name files by mood so the integration is direct and unambiguous:

```
caius-idle.png          ← currently: cauis-dent.jpg (needs to be re-exported as PNG with transparency)
caius-thinking.png      ← currently: ChatGPT_Image_Mar_28,_2026,_12_26_05_AM.png
caius-happy.png         ← currently: ChatGPT_Image_Mar_28,_2026,_12_53_12_AM.png
caius-listening.png     ← NEW: needed for voice input screen
caius-celebrate.png     ← NEW: needed for quiz correct answers
caius-sorry.png         ← NEW: needed for errors and wrong answers
caius-pointing.png      ← NEW: needed for empty states and browse
caius-sleeping.png      ← OPTIONAL: break room relaxed state
```

---

## Poses needed (full character set)

### Already have (refine these as needed)
- **Idle / welcoming** — gentle smile, relaxed, slight head tilt. "I'm here and ready."
- **Thinking / urgent** — alert, slightly wide-eyed, handing over a paper urgently. "Let me sort this."
- **Happy / offering** — big grin, hand extended with a paper, "Here, try this." energy. Maximum warmth.

### New poses to build
- **Listening** — head slightly tilted, hand near ear or chin, eyes focused and attentive. Used when teacher is recording voice input. Caption: "Tell me what you need."
- **Celebrating** — arms up, papers flying, caught mid-cheer. Confetti optional. Used when quiz is aced or a mission completes. Caption: "Yes! That's the one!"
- **Apologetic / sorry** — one hand raised palm-out, sheepish smile, head slightly bowed. Not defeated — just human. Caption: "Oops. Let me try that again."
- **Pointing / directing** — arm extended to the side, finger pointing, engaged expression. Used for empty states and "discover more" moments. Caption: "Start here."
- **Sleeping / relaxed** _(optional)_ — head resting on crossed arms, eyes closed, coffee cup beside him. For the Break Room "you deserve a rest" state.

---

## Animation

**Caius does not need embedded animations in the image files.** The app handles all motion in CSS:

| Mood | CSS animation applied to wrapper |
|------|----------------------------------|
| idle | `mascot-float` — gentle 5px vertical bob, 3.2s infinite |
| thinking | `mascot-tilt` — ±3° rotation, 2.2s infinite |
| happy | `mascot-bounce` — scale + translateY bounce, plays once |

If Lovable produces animated variants (Framer Motion, Lottie, etc.), the preferred format is:
- **Lottie JSON** (best) — drops into the component cleanly
- **React component with Framer Motion** — works too, provide as `.tsx`
- NOT: MP4, GIF, APNG (agent cannot process video, GIFs hurt mobile performance)

---

## Voice direction

Caius speaks in short bursts. He knows teachers don't have time for paragraphs.

**Voice character:**
- Male, late 20s
- Warm, slightly breathless — like he ran down the corridor but is genuinely glad to see you
- Conversational, peer-to-peer — never teacher-talking-down-to-student
- A hint of wry humour but never at the teacher's expense
- **Accent:** Neutral or light South African English works perfectly for the app's market. Alternatively: warm neutral British. Avoid: American podcast voice, over-smooth AI voice, overly formal RP British.

**Sample lines for voice direction:**

| Context | Line |
|---------|------|
| Generating | "On it. Two seconds." |
| Lesson ready | "This one's good. Trust me." |
| Lesson delivered | "Lesson ready. Go get 'em." |
| Quiz correct | "Yes! You knew that." |
| Quiz wrong | "Ah, close. Here's why." |
| Error | "Oops. My fault — let's go again." |
| Encouragement | "You've got this. I believe in you." |
| Voice input | "Tell me what you need." |
| Empty state | "Nothing saved yet — let's change that." |
| Upgrade nudge | "Pro is what I run my whole week on." |

**Technical specs for audio files (if voice is recorded):**
- Format: MP3 or AAC (OGG as fallback)
- Sample rate: 44.1 kHz
- Bitrate: 128 kbps minimum
- File size: Keep each clip under 200 KB (mobile streaming)
- Naming: `caius-[context].mp3` (e.g. `caius-lesson-ready.mp3`)

---

## Where Caius lives in the app — placement map

| Screen | Location in screen | Mood | Size | What he says |
|--------|--------------------|------|------|--------------|
| **Home hero** | Centred, top of card, above headline | `idle` | 110 px circle | "Hi, I'm Caius. Let's get you sorted." |
| **Rescue overlay** | Centre of countdown screen | `thinking` | 120 px circle | "Hang in there. Relief is on the way." |
| **Generating screen** | Centre, above progress steps | cycles idle→thinking→happy | 110 px circle | Cycles: "Reading your timing…" / "Building the lesson…" / "Finishing touches…" |
| **Break room** | Header, beside lesson title | `happy` | 100 px circle | "Lesson ready!" bubble |
| **Onboarding slide 1** | Replaces SVG icon on welcome slide | `idle` | 90 px circle | "Emergency lessons. 60 seconds. No prep." |
| **Voice Emergency** | Beside the recording button | `listening` | 80 px circle | "Tell me what you need." |
| **Browse — results loaded** | Small avatar beside "Here's what I found" | `happy` | 70 px circle | "Here, try this." |
| **Browse — empty results** | Empty state centrepiece | `pointing` | 100 px | "Nothing matched — try fewer filters." |
| **Saved — empty state** | Empty state centrepiece | `pointing` | 100 px | "Nothing saved yet — go generate one." |
| **Quiz — start screen** | Above quiz options | `idle` | 90 px circle | "Let's see what you know." |
| **Quiz — correct answer** | Overlay celebration | `celebrate` | 110 px | "Yes! You knew that." |
| **Quiz — wrong answer** | Beside explanation | `sorry` | 80 px circle | "Ah, close. Here's why." |
| **Missions — landing** | Hero of missions page | `idle` → `pointing` | 110 px | "Pick your mission, teacher." |
| **Fun Facts — card** | Small beside fact card | `happy` | 60 px circle | No bubble — just his face adds warmth |
| **Upgrade / Pro nudge** | Beside upgrade CTA | `pointing` | 90 px | "Pro is what I run my whole week on." |
| **Error states** | Centrepiece of error card | `sorry` | 100 px | "Oops. My fault — let's go again." |

---

## Integration notes for developers

The integration point in PrepMergency is `artifacts/prepmergency/src/components/MascotSlot.tsx`.

**Current `mood` prop values:** `"idle"` | `"thinking"` | `"happy"`

**To add a new mood:**
1. Drop the new PNG into `artifacts/prepmergency/public/`
2. Add the filename to the `IMAGES` map in `MascotSlot.tsx`
3. Add the new value to the `MascotSlotProps` type union
4. Optionally add a `BUBBLES` entry for the default speech text

The component handles: circular crop, ring shadow, speech bubble with triangle tail, CSS animations, and light/dark theme adaptation automatically.

**Public URL pattern:**
```
/caius-[mood].png  →  served at  https://[domain]/caius-[mood].png
```

---

## Limitations to be aware of

1. **No video** — The agent that maintains the codebase cannot view or process video files. Deliver character animations as Lottie JSON, React/CSS, or static PNG, never as MP4/MOV.
2. **No animated GIFs** — Performance on mobile is critical. CSS animations on static images are faster and crisper.
3. **Transparent backgrounds required** — For all non-circular contexts (pointing, full body). JPG has no transparency layer.
4. **No speech text in images** — All bubble text is controlled by code so it can be changed, translated, or hidden. Keep the image clean.
5. **File size discipline** — Each image should be under 150 KB optimised (WebP or compressed PNG). Use Squoosh or similar before handoff.
6. **Fixed image path structure** — Images go in the `public/` folder and are referenced by a bare path. No CDN URLs, no imports — just public path strings.

---

_PrepMergency · Buildathon 2026 · Character brief v1.0_
