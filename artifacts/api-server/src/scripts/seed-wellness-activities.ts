import { db, lessons } from "@workspace/db";
import { eq } from "drizzle-orm";

interface TimingSegment {
  duration: string;
  phase: string;
  activity: string;
}

interface LessonJson {
  title: string;
  category: string;
  timeAvailable: string;
  classSize: string;
  learningOutcome: string;
  openingScript: string;
  authorityTip: string;
  teacherInstructions: string[];
  timingBreakdown: TimingSegment[];
  extension: string;
  materialsNeeded: string;
  wordOfTheDay: string;
  supportVariant: string;
  standardVariant: string;
  extensionVariant: string;
  closingRitual: string;
  learnerOutput: string;
  whyItWorks: string;
  isDualMode: true;
  baseMode: string;
  techUpgrade: string;
}

const WELLNESS_ACTIVITIES: LessonJson[] = [
  {
    title: "The Box Breathing Game",
    category: "Wellness",
    timeAvailable: "15",
    classSize: "medium",
    learningOutcome: "Learners will practise a simple breathing technique to reset their nervous system and improve calm focus.",
    openingScript: "We're going to use our breath to reset right now. Follow my hand signal exactly. This is a competition — who can look the calmest for 3 full cycles?",
    authorityTip: "Use slow, deliberate movements for your hand signal. Your calm confidence is the anchor the class will follow.",
    teacherInstructions: [
      "Tell the class this is a calm competition — who maintains the most peaceful expression for 3 full cycles.",
      "Raise your hand slowly upward: 'Inhale for 4 seconds.' Count silently while your hand rises.",
      "Hold your hand still at the top: 'Hold for 4 seconds.'",
      "Lower your hand slowly: 'Exhale for 4 seconds.'",
      "Hold your hand still at the bottom: 'Hold for 4 seconds.'",
      "Repeat for 3 full cycles without speaking — only use your hand.",
      "After 3 cycles, ask: 'How do you feel compared to 2 minutes ago?' Take 2-3 quiet answers.",
    ],
    timingBreakdown: [
      { duration: "2 min", phase: "Setup", activity: "Explain the breathing pattern and the calm competition" },
      { duration: "6 min", phase: "3 Cycles", activity: "Lead box breathing with hand signals (4-4-4-4 rhythm)" },
      { duration: "4 min", phase: "Reflection", activity: "Ask how they feel — 2-3 quiet responses" },
      { duration: "3 min", phase: "Closing", activity: "Name the technique and when to use it" },
    ],
    extension: "If a student has their phone, one volunteer becomes the Timekeeper — they watch the stopwatch and call 'Switch!' exactly every 4 seconds to keep the rhythm for the whole class.",
    materialsNeeded: "Nothing required. Optional: phone stopwatch for the Tech Upgrade.",
    wordOfTheDay: "regulate",
    supportVariant: "No-Tech: Teacher leads with hand signal only. Inhale (hand up 4 sec) → Hold (hand still 4 sec) → Exhale (hand down 4 sec) → Hold (hand still 4 sec). Three full cycles in silence. Mission: who maintains the calmest expression?",
    standardVariant: "Teacher-led box breathing (4-4-4-4) using hand signals. Students compete to hold the calmest expression for 3 complete cycles, then briefly share how they feel.",
    extensionVariant: "Tech Upgrade: One student volunteers as Timekeeper using their phone's stopwatch. They call 'Switch!' every 4 seconds while the class breathes — the class must stay silent and follow the rhythm until the 3 cycles are done.",
    closingRitual: "Thumb up if you feel calmer than when we started.",
    learnerOutput: "Students complete 3 full box-breathing cycles and verbally identify a shift in how they feel.",
    whyItWorks: "Box breathing activates the parasympathetic nervous system within 60 seconds. The 'competition' framing gives permission to engage without embarrassment.",
    isDualMode: true,
    baseMode: "Teacher leads the class using a hand signal. Inhale for 4 seconds (hand goes up), Hold for 4 (hand stays), Exhale for 4 (hand goes down), Hold for 4. The mission: Who can maintain the calmest expression for 3 full cycles?",
    techUpgrade: "The teacher uses their phone's stopwatch. One student is the 'Timekeeper' and shouts 'Switch!' exactly every 4 seconds to keep the rhythm for the class.",
  },
  {
    title: "The Failure Resume",
    category: "Wellness",
    timeAvailable: "15",
    classSize: "medium",
    learningOutcome: "Learners will reframe a personal setback as a growth lesson by separating the mistake from its insight.",
    openingScript: "Every successful person has a failure resume. Today you're going to build one entry. This is completely private — no one will see it unless you choose to share.",
    authorityTip: "Emphasise privacy before they begin. Students write more honestly when they trust the activity is truly for them.",
    teacherInstructions: [
      "Tell students this activity is fully private — no sharing is required.",
      "Ask them to fold a piece of paper in half lengthwise to create two columns.",
      "Label the left column 'Big Mistake' and the right column 'Lesson Learned'.",
      "Give 6 minutes to write one specific mistake from the past month in the left column.",
      "Then write what they actually learned from it in the right column.",
      "Optional reflection: ask 1-2 brave volunteers to share their 'Lesson Learned' only (not the mistake).",
      "Close by naming 3 famous people who had well-documented failures before succeeding.",
    ],
    timingBreakdown: [
      { duration: "2 min", phase: "Setup", activity: "Explain the activity, emphasise privacy, fold paper" },
      { duration: "6 min", phase: "Write", activity: "Write Big Mistake (left) and Lesson Learned (right)" },
      { duration: "4 min", phase: "Reflection", activity: "Optional: share Lesson Learned only, teacher names famous failures" },
      { duration: "3 min", phase: "Closing", activity: "Students keep or bin their paper — their choice" },
    ],
    extension: "Students use their phone's Notes app to write the mistake, then use the Emoji keyboard to pick 3 symbols that represent their growth from that mistake — no words needed.",
    materialsNeeded: "Paper and pens/pencils.",
    wordOfTheDay: "resilience",
    supportVariant: "No-Tech: Students fold paper in half. Left column: one 'Big Mistake' from this month. Right column: one 'Lesson Learned' from it. Fully private — no sharing required.",
    standardVariant: "Private dual-column paper activity separating mistake from lesson learned. Optional sharing of lessons only (never the mistake itself).",
    extensionVariant: "Tech Upgrade: Students type their mistake in their phone's Notes app, then choose 3 emojis from the Emoji keyboard that represent their growth journey from that mistake — replacing words with symbols.",
    closingRitual: "Keep your paper or bin it — your choice. The lesson stays with you either way.",
    learnerOutput: "A private two-column entry separating one specific mistake from its personal growth lesson.",
    whyItWorks: "Separating 'what happened' from 'what I learned' breaks the shame cycle. The privacy guarantee is what allows honest engagement.",
    isDualMode: true,
    baseMode: "Students fold a paper in half. On the left, write one 'Big Mistake' they made this month. On the right, write one 'Lesson Learned' from it. This is a private mission—no sharing required.",
    techUpgrade: "Students use their phone's 'Notes' app to write the mistake, then use the 'Emoji' keyboard to pick 3 symbols that represent their growth from that mistake.",
  },
  {
    title: "The 5-Sense Grounding",
    category: "Wellness",
    timeAvailable: "15",
    classSize: "medium",
    learningOutcome: "Learners will use sensory awareness to interrupt anxiety and return to the present moment.",
    openingScript: "When our brain is overwhelmed, it needs an anchor. We're going to use our five senses to pull us back to right now. Total silence for the next 8 minutes.",
    authorityTip: "Enforce total silence firmly but warmly. The silence is the intervention — any noise breaks the grounding effect.",
    teacherInstructions: [
      "Ask for total silence — explain that silence is what makes this work.",
      "Write on the board: 5 See | 4 Feel (texture) | 3 Hear | 2 Smell | 1 Taste/Positive Emotion.",
      "Students write down their observations for each sense quietly.",
      "Circulate silently. Do not speak — model the calm.",
      "After 8 minutes, give students 2 minutes to write one sentence: 'Right now I feel ___.'",
      "Optional: ask 2-3 students to share their 'Right now I feel' sentence.",
      "Name the technique: '5-4-3-2-1 Grounding — use it any time anxiety spikes.'",
    ],
    timingBreakdown: [
      { duration: "1 min", phase: "Setup", activity: "Explain 5-4-3-2-1 and write on board, establish silence" },
      { duration: "8 min", phase: "Grounding", activity: "Students silently observe and write for each sense" },
      { duration: "3 min", phase: "Sentence", activity: "Write 'Right now I feel ___' and optional sharing" },
      { duration: "3 min", phase: "Closing", activity: "Name the technique and when to use it" },
    ],
    extension: "Teacher plays a 'White Noise' or 'Rain Sound' clip from their phone to help students focus specifically on the '3 things they hear' part of the grounding sequence.",
    materialsNeeded: "Paper and pens/pencils. Optional: phone for white noise or rain sounds.",
    wordOfTheDay: "grounded",
    supportVariant: "No-Tech: In total silence, students find and write: 5 things they see, 4 things they can feel (texture), 3 things they hear, 2 things they smell, 1 thing they can taste or a positive emotion.",
    standardVariant: "The full 5-4-3-2-1 sensory grounding sequence in silence. Students observe and record, then write one 'Right now I feel' sentence.",
    extensionVariant: "Tech Upgrade: Teacher plays a 'White Noise' or 'Rain Sound' audio clip on their phone to heighten focus during the '3 things they hear' stage of the sequence.",
    closingRitual: "Write one word on your paper that describes how you feel right now compared to when we started.",
    learnerOutput: "A completed 5-4-3-2-1 grounding sheet and a one-sentence present-moment check-in.",
    whyItWorks: "The 5-4-3-2-1 technique is a clinically validated anxiety interrupt. Directing attention outward (to senses) breaks the internal rumination loop.",
    isDualMode: true,
    baseMode: "In total silence, students must find and write down: 5 things they see, 4 things they can feel (texture), 3 things they hear, 2 things they smell, and 1 thing they can taste (or a positive emotion).",
    techUpgrade: "The teacher plays a 'White Noise' or 'Rain Sound' clip from their phone to help the class focus on the '3 things they hear' part of the mission.",
  },
  {
    title: "The Gratitude \"Three Good Things\"",
    category: "Wellness",
    timeAvailable: "15",
    classSize: "medium",
    learningOutcome: "Learners will practise evidence-based gratitude journalling by linking positive events to personal agency.",
    openingScript: "This is a technique used by psychologists to train the brain to notice the good. It's called 'Three Good Things' — and it works best when you go small and specific.",
    authorityTip: "Model a small, specific example first: 'I am grateful that my coffee was hot this morning, because I remembered to make it the night before.' Specificity is the key.",
    teacherInstructions: [
      "Explain the technique: three small positive things from the last 24 hours, plus why each happened.",
      "Model with your own example — make it small and specific, not grand.",
      "Give 7 minutes for students to write their three things and the reason each happened.",
      "Encourage specificity: 'I liked my lunch' is better than 'I am grateful for food.'",
      "Pair-share optional: students tell a neighbour one of their three things.",
      "Discuss: 'Why does adding the reason make this more powerful?'",
      "Close: 'This works best when done every day before bed.'",
    ],
    timingBreakdown: [
      { duration: "2 min", phase: "Setup", activity: "Explain and model with your own small example" },
      { duration: "7 min", phase: "Write", activity: "Students write 3 good things + reason for each" },
      { duration: "3 min", phase: "Share", activity: "Optional pair-share of one item" },
      { duration: "3 min", phase: "Closing", activity: "Discuss why adding 'why' matters" },
    ],
    extension: "Students use their phone camera to photograph one object in the room they are grateful for (a pen, a window, a jacket), then show their photo and explain why to their neighbour.",
    materialsNeeded: "Paper and pens/pencils. Optional: phone camera.",
    wordOfTheDay: "gratitude",
    supportVariant: "No-Tech: Students write three small things that went well in the last 24 hours (e.g., 'I liked my lunch,' 'A friend waved'). For each one, they write why it happened.",
    standardVariant: "Three-good-things journalling: three specific positive events from the past 24 hours, each with a 'why it happened' explanation. Optional pair-share.",
    extensionVariant: "Tech Upgrade: Students take a photo of one object in the room they are grateful for, then show the photo to their neighbour and explain why they chose it.",
    closingRitual: "Circle your favourite of your three good things before you close your book.",
    learnerOutput: "A written list of three specific positive events, each linked to a reason it occurred.",
    whyItWorks: "'Three Good Things' is one of the most replicated positive psychology interventions. Adding causality (the 'why') shifts gratitude from passive noticing to active agency.",
    isDualMode: true,
    baseMode: "Students write down three small things that went well in the last 24 hours (e.g., 'I liked my lunch,' 'A friend waved'). For each one, they must write why it happened.",
    techUpgrade: "Students take a photo of one object in the room that they are grateful for (e.g., their pen, a window, a jacket) and show it to their neighbor.",
  },
  {
    title: "The Digital Balance Blueprint",
    category: "Wellness",
    timeAvailable: "15",
    classSize: "medium",
    learningOutcome: "Learners will reflect on phone use habits and design one concrete boundary for digital balance.",
    openingScript: "A sanctuary is a place where you feel safe and restored. Today you're designing one — and it has a strict phone policy.",
    authorityTip: "Keep the tone curious and non-judgmental. You're exploring design, not shaming phone use.",
    teacherInstructions: [
      "Ask: 'What is a sanctuary? Where do you feel most restored?'",
      "Tell students to draw a simple floor plan for a 'No-Phone Sanctuary' — any room, any space.",
      "They must label at least two zones: where people sit to talk, and where the 'Phone Lockbox' is.",
      "Give 7 minutes for drawing and labelling.",
      "Pair-share: explain your sanctuary to a neighbour in 30 seconds.",
      "Whole-class: 'What features kept coming up in everyone's sanctuaries?'",
      "Close: 'What would it feel like to have a 30-minute sanctuary in your real life today?'",
    ],
    timingBreakdown: [
      { duration: "1 min", phase: "Setup", activity: "Define sanctuary, introduce the floor plan task" },
      { duration: "7 min", phase: "Design", activity: "Draw and label No-Phone Sanctuary floor plan" },
      { duration: "4 min", phase: "Share", activity: "30-second pair explanation, then whole-class patterns" },
      { duration: "3 min", phase: "Closing", activity: "Reflect on applying a sanctuary moment today" },
    ],
    extension: "Students check their phone's Screen Time settings and write down which app they want to reduce by 10 minutes tomorrow and why that specific reduction matters to them.",
    materialsNeeded: "Paper and pens/pencils. Optional: phone for Screen Time check.",
    wordOfTheDay: "boundary",
    supportVariant: "No-Tech: Students draw a floor plan for a 'No-Phone Sanctuary.' They label where people sit to talk and where the 'Phone Lockbox' is located.",
    standardVariant: "Design a personal No-Phone Sanctuary floor plan with labelled zones (conversation area + Phone Lockbox). Pair-share and identify common design patterns.",
    extensionVariant: "Tech Upgrade: Students open Screen Time on their phones, find their most-used app, and write which app they will reduce by 10 minutes tomorrow and the specific reason why.",
    closingRitual: "Put a star on the part of your sanctuary design that matters most to you.",
    learnerOutput: "A labelled floor plan of a personal No-Phone Sanctuary with at least two named zones.",
    whyItWorks: "Design thinking gives students agency over digital balance. Making the 'Phone Lockbox' visible and spatial makes the boundary tangible rather than abstract.",
    isDualMode: true,
    baseMode: "Students draw a floor plan for a 'No-Phone Sanctuary.' They must label where people sit to talk and where the 'Phone Lockbox' is located.",
    techUpgrade: "Students check their 'Screen Time' settings on their phones. They must write down which app they want to reduce by 10 minutes tomorrow and why.",
  },
  {
    title: "The Compliment Circle",
    category: "Wellness",
    timeAvailable: "15",
    classSize: "medium",
    learningOutcome: "Learners will practise giving specific, character-based compliments and experience being genuinely appreciated.",
    openingScript: "There are two rules: compliments must be about character — not looks. And they must be genuine — not generic. 'You're nice' doesn't count. 'You always notice when someone is left out' does.",
    authorityTip: "Model the difference between a generic and a specific character compliment before they start — this is what determines the activity's quality.",
    teacherInstructions: [
      "Explain the two rules: character-based and genuinely specific (not looks, not generic).",
      "Model a strong example: 'You're the kind of person who remembers what other people said last week.'",
      "Each student writes their name at the top of their paper.",
      "On your signal, pass the paper to the right.",
      "The neighbour writes one genuine character compliment, folds the paper down to hide it, then passes again.",
      "Repeat for 3 passes total, then return the paper to its owner.",
      "Students read their compliments privately. Ask: 'Did anything surprise you?'",
    ],
    timingBreakdown: [
      { duration: "2 min", phase: "Setup", activity: "Explain rules and model a strong character compliment" },
      { duration: "7 min", phase: "Three passes", activity: "Write name, pass right x3 with one compliment each time" },
      { duration: "3 min", phase: "Read", activity: "Read compliments privately, brief whole-class reflection" },
      { duration: "3 min", phase: "Closing", activity: "Discuss: why does specificity make a compliment land better?" },
    ],
    extension: "Students use their phone's front camera to record a private 10-second positive affirmation for themselves (e.g., 'I am capable of handling today's stress'), then save it to their favourites or camera roll.",
    materialsNeeded: "Paper and pens/pencils. Optional: phone front camera.",
    wordOfTheDay: "affirmation",
    supportVariant: "No-Tech: Students write their name at the top of a paper. They pass it right. The neighbour writes one genuine character compliment (not looks). Pass it 3 times, then return to the owner.",
    standardVariant: "Three-pass compliment circle with character-based, specific compliments written for peers. Students read privately and reflect on what surprised them.",
    extensionVariant: "Tech Upgrade: Students use their phone's front camera to record a 10-second positive affirmation for themselves (e.g., 'I am capable of handling today's stress'), then save it to their favourites.",
    closingRitual: "Fold your compliment paper and keep it somewhere you'll see it tomorrow.",
    learnerOutput: "A paper with three genuine, character-based compliments written by peers.",
    whyItWorks: "Receiving specific compliments about character (not appearance) activates identity-level positive self-regard. The act of writing for others strengthens prosocial thinking.",
    isDualMode: true,
    baseMode: "Students write their name at the top of a paper. They pass it to the right. The neighbor writes one genuine compliment (about character, not looks). Pass it 3 times, then return to the owner.",
    techUpgrade: "Students use their phone's front camera to record a 10-second 'Positive Affirmation' for themselves (e.g., 'I am capable of handling today's stress'), then save it to their favorites.",
  },
  {
    title: "The Focus Bubble",
    category: "Wellness",
    timeAvailable: "15",
    classSize: "medium",
    learningOutcome: "Learners will practise sustained deep focus through a teacher-set silent work challenge.",
    openingScript: "I'm setting a Silence Goal right now. You have [X] minutes. Pick a task — drawing or writing. The mission: zero noise, zero eye contact with anyone else. You are in your own Focus Bubble.",
    authorityTip: "Announce the time publicly and hold it firmly. If you extend it, tell them — otherwise trust breaks. Your credibility depends on keeping the time promise.",
    teacherInstructions: [
      "Announce the Silence Goal clearly (8 minutes recommended for a first session).",
      "Students choose their own deep work task: drawing or writing — no phones, no talking.",
      "Explain the rules: zero noise, zero eye contact with others, stay in your own bubble.",
      "Start the timer visibly or verbally confirm the start time.",
      "Circulate in silence — do not speak or nod. Model the bubble.",
      "Give a 1-minute warning quietly (raise one finger).",
      "After time, ask: 'What did you make or write? How does deep focus feel different from normal work?'",
    ],
    timingBreakdown: [
      { duration: "1 min", phase: "Setup", activity: "Announce Silence Goal and the rules of the Focus Bubble" },
      { duration: "8 min", phase: "Deep Work", activity: "Silent individual drawing or writing with no eye contact" },
      { duration: "1 min", phase: "Warning", activity: "1-minute silent warning (raised finger)" },
      { duration: "5 min", phase: "Reflection", activity: "Share output and discuss how deep focus felt" },
    ],
    extension: "Teacher puts their phone in Do Not Disturb or Focus Mode and holds it up to show the class. The mission: the class must match the phone's energy — zero noise, zero distraction — until the teacher's timer ends.",
    materialsNeeded: "Paper and pens/pencils. Optional: phone for Do Not Disturb demonstration.",
    wordOfTheDay: "focus",
    supportVariant: "No-Tech: Teacher sets a 'Silence Goal' (e.g., 8 minutes). Students do a 'Deep Work' task — drawing or writing — with zero eye contact or noise. No phones.",
    standardVariant: "Teacher-led silent deep work session with a public Silence Goal. Students choose drawing or writing. No talking, no eye contact — full personal focus bubble.",
    extensionVariant: "Tech Upgrade: Teacher activates Do Not Disturb or Focus Mode on their phone and holds it up for the class to see. The class must match the phone's energy for the full duration of the goal.",
    closingRitual: "Hold up what you made or wrote — no comment needed. Just show it.",
    learnerOutput: "A completed piece of individual drawing or writing produced in a sustained silence session.",
    whyItWorks: "Short deep work sessions train attention muscles that are chronically under-exercised. Making the silence a 'goal' gives students ownership of the challenge.",
    isDualMode: true,
    baseMode: "The teacher sets a 'Silence Goal' (e.g., 8 minutes). Students must do a 'Deep Work' task (drawing or writing) with zero eye contact or noise.",
    techUpgrade: "The teacher puts their phone in 'Do Not Disturb' or 'Focus Mode' and shows the class. The mission: The class must match the phone's energy until the timer ends.",
  },
  {
    title: "The Worry Warrior",
    category: "Wellness",
    timeAvailable: "15",
    classSize: "medium",
    learningOutcome: "Learners will practise a symbolic externalisation exercise to reduce the weight of a specific worry.",
    openingScript: "We're going to do something that sounds simple but actually works: we're going to physically get a worry out of your head and into a place where it has less power.",
    authorityTip: "Prepare the Worry Box before class — even a shoebox will work. The physical ritual is what makes this effective. Do not skip it.",
    teacherInstructions: [
      "Place the Worry Box at the front of the room before class.",
      "Give each student a small scrap of paper — ideally a torn corner, not a full sheet.",
      "Ask them to write one specific worry (not vague — a real, named worry).",
      "They crumple the paper tightly — using both hands, pressing hard.",
      "On your command ('Dispose'), they walk up calmly and place it in the Worry Box.",
      "Optional discussion: 'What made the crumpling feel good? What does the box represent?'",
      "Close: 'The box holds it now. You don't have to.'",
    ],
    timingBreakdown: [
      { duration: "2 min", phase: "Setup", activity: "Explain the activity and introduce the Worry Box" },
      { duration: "4 min", phase: "Write", activity: "Write one specific worry on a small scrap of paper" },
      { duration: "3 min", phase: "Crumple", activity: "Crumple tightly with both hands on teacher's signal" },
      { duration: "3 min", phase: "Dispose", activity: "Walk to Worry Box and place worry inside" },
      { duration: "3 min", phase: "Reflect", activity: "Brief discussion of what the ritual means" },
    ],
    extension: "Students type their worry into a draft message on their phone (not sent — draft only), then deliberately delete the draft to symbolise letting the worry go digitally.",
    materialsNeeded: "Small scraps of paper, pens/pencils, and a Worry Box (any container). Optional: phone for Tech Upgrade.",
    wordOfTheDay: "release",
    supportVariant: "No-Tech: Students write one specific worry on a tiny scrap of paper, crumple it tightly, then — on the teacher's command — place it in the Worry Box at the front.",
    standardVariant: "Physical worry externalisation ritual: write, crumple, and dispose in the class Worry Box. Brief reflection on what the physical act represents.",
    extensionVariant: "Tech Upgrade: Students type their worry into a draft message on their phone (not sent — draft only), then delete the draft deliberately to symbolise letting it go digitally.",
    closingRitual: "Touch the Worry Box on the way out as a reminder — it's holding what you left there.",
    learnerOutput: "One worry externalised through physical ritual (crumple + dispose), and a brief verbal reflection on what the act means.",
    whyItWorks: "Physical externalisation of anxiety activates the body's sense of agency. The act of crumpling and disposal signals 'release' to the nervous system in a way that thinking alone cannot.",
    isDualMode: true,
    baseMode: "Students write one specific worry on a tiny scrap of paper. They crumple it up tightly. On the teacher's command, they 'dispose' of the worry by placing it in a designated 'Worry Box' at the front.",
    techUpgrade: "Students type their worry into a draft message on their phone, then delete the draft to symbolize letting it go.",
  },
  {
    title: "The Kindness Ripple",
    category: "Wellness",
    timeAvailable: "15",
    classSize: "medium",
    learningOutcome: "Learners will plan one specific, actionable act of kindness and commit to executing it before the end of the school day.",
    openingScript: "The best part about kindness is that it travels. One act affects the person who receives it, changes the mood of the person who gives it, and is often witnessed by a third person who then pays it forward. Today we plan our ripple.",
    authorityTip: "The specificity of the plan is everything. 'Be kind' doesn't work. 'Pick up the pen that someone drops in the corridor' does. Push for the concrete.",
    teacherInstructions: [
      "Explain the ripple effect: one act changes three people's day.",
      "Students silently plan one Secret Act of Kindness they will perform before they go home today.",
      "The act must be specific and doable (e.g., holding a door, picking up a dropped item, saying 'well done' to a peer).",
      "They write their plan down: What? When? For whom (anonymous is fine)?",
      "No sharing of plans — the 'secret' element adds motivation.",
      "Close: 'Tomorrow, I'm going to ask who followed through.'",
      "Optional: create accountability by letting students silently commit with a thumbs-up.",
    ],
    timingBreakdown: [
      { duration: "2 min", phase: "Intro", activity: "Explain the kindness ripple effect" },
      { duration: "7 min", phase: "Plan", activity: "Silently plan and write one specific act of kindness" },
      { duration: "3 min", phase: "Commit", activity: "Silent accountability signal (thumbs-up)" },
      { duration: "3 min", phase: "Closing", activity: "Close with the follow-up commitment for tomorrow" },
    ],
    extension: "Students use their phone's calendar to set a 'Kindness Reminder' alert for 3:00 PM today to ensure they follow through on their planned act before going home.",
    materialsNeeded: "Paper and pens/pencils. Optional: phone calendar.",
    wordOfTheDay: "intentional",
    supportVariant: "No-Tech: Students silently plan one 'Secret Act of Kindness' to perform before going home today (e.g., picking up a dropped pen, holding a door). They write their specific plan down.",
    standardVariant: "Specific, private kindness planning exercise. Students write what, when, and for whom — then commit silently with a thumbs-up. Teacher follows up tomorrow.",
    extensionVariant: "Tech Upgrade: Students set a 'Kindness Reminder' in their phone's calendar for 3:00 PM today to ensure they follow through on their planned act before the school day ends.",
    closingRitual: "Thumbs-up if you know exactly when and where your act of kindness will happen.",
    learnerOutput: "A written plan for one specific, executable act of kindness with a named moment (what, when, for whom).",
    whyItWorks: "Implementation intentions (if-then plans) dramatically increase follow-through compared to vague intentions. Adding a time-anchored reminder increases action rates further.",
    isDualMode: true,
    baseMode: "Students must silently plan one 'Secret Act of Kindness' they will perform before they go home today (e.g., picking up a dropped pen, holding a door). Write the plan down.",
    techUpgrade: "Students use their phone's calendar to set a 'Kindness Reminder' for 3:00 PM today to ensure they follow through on their mission.",
  },
  {
    title: "The Strength Finder",
    category: "Wellness",
    timeAvailable: "15",
    classSize: "medium",
    learningOutcome: "Learners will identify their primary personal strength and connect it to a real memory through a one-sentence Origin Story.",
    openingScript: "Every superhero has an origin story — the moment they discovered their power. Today you're writing yours. And before you argue with me: yes, you have one.",
    authorityTip: "Write the 5 Super-Qualities on the board before class. When students struggle to choose, say: 'Think of the last time someone needed help and you showed up. Which quality was driving you?'",
    teacherInstructions: [
      "Write the 5 Super-Qualities on the board: Patience, Bravery, Logic, Humour, Kindness.",
      "Give students 1 minute to silently choose the quality that best describes them.",
      "Ask: 'When did you last use this quality? Think of a specific moment — not a feeling, a moment.'",
      "Students write their 1-sentence Origin Story: 'The moment I knew I had [quality] was when I...'",
      "Give 5 minutes for writing — encourage specificity over length.",
      "Volunteers share their Origin Story. Respond with: 'That's your power. Use it on purpose.'",
      "Close by asking: 'How could you use this strength intentionally this week?'",
    ],
    timingBreakdown: [
      { duration: "2 min", phase: "Setup", activity: "Write 5 qualities on board, students silently choose theirs" },
      { duration: "5 min", phase: "Write", activity: "Write one-sentence Origin Story using the sentence frame" },
      { duration: "5 min", phase: "Share", activity: "Volunteers share — teacher affirms each strength" },
      { duration: "3 min", phase: "Closing", activity: "Discuss intentional strength use this week" },
    ],
    extension: "Students use their phone's Voice-to-Text feature to dictate their Origin Story aloud, then edit the transcribed text for perfect grammar — turning their spoken memory into a polished written sentence.",
    materialsNeeded: "Paper and pens/pencils. Optional: phone Voice-to-Text.",
    wordOfTheDay: "strength",
    supportVariant: "No-Tech: Teacher lists 5 Super-Qualities on the board (Patience, Bravery, Logic, Humour, Kindness). Students pick the one that best describes them and write a 1-sentence Origin Story of when they used it.",
    standardVariant: "Students choose one of five Super-Qualities, identify a specific moment when they used it, and write a one-sentence Origin Story. Volunteers share; teacher affirms each strength.",
    extensionVariant: "Tech Upgrade: Students use their phone's Voice-to-Text feature to dictate their Origin Story aloud, then edit the transcribed text for perfect grammar — combining speech and writing.",
    closingRitual: "Say your quality out loud once as you leave: 'I am [Patience / Bravery / Logic / Humour / Kindness].'",
    learnerOutput: "One chosen Super-Quality and a specific one-sentence Origin Story connecting it to a real personal memory.",
    whyItWorks: "Character strengths identification is a core intervention in positive psychology. Connecting a strength to a specific memory makes it personally real rather than aspirationally abstract.",
    isDualMode: true,
    baseMode: "The teacher lists 5 'Super-Qualities' on the board (Patience, Bravery, Logic, Humor, Kindness). Students must pick the one that best describes them and write a 1-sentence 'Origin Story' of when they used it.",
    techUpgrade: "Students use their phone's 'Voice-to-Text' feature to dictate their origin story, then edit the text for perfect grammar.",
  },
];

async function seed() {
  console.log("Seeding 10 Wellness & Growth (Dual-Mode) activities...");
  let inserted = 0;
  let skipped = 0;

  for (const activity of WELLNESS_ACTIVITIES) {
    const existing = await db
      .select({ id: lessons.id })
      .from(lessons)
      .where(eq(lessons.title, activity.title))
      .limit(1);

    if (existing.length > 0) {
      console.log(`  SKIP  "${activity.title}" (already exists)`);
      skipped++;
      continue;
    }

    await db.insert(lessons).values({
      title: activity.title,
      category: activity.category,
      source: "community",
      authorUserId: null,
      fullLessonJson: activity,
      status: "active",
      timeAvailable: activity.timeAvailable,
      classSize: activity.classSize,
      instructions: activity.teacherInstructions.join("\n"),
    });
    console.log(`  INSERT "${activity.title}" (${activity.category})`);
    inserted++;
  }

  console.log(`\nDone: ${inserted} inserted, ${skipped} skipped.`);
  process.exit(0);
}

seed().catch(err => {
  console.error("Seed failed:", err);
  process.exit(1);
});
