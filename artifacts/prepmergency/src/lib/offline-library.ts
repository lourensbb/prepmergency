import type { LessonPlan } from "@workspace/api-client-react";

export const OFFLINE_LIBRARY: LessonPlan[] = [
  {
    title: "The Newspaper Front Page",
    openingScript: "Right. I'm going to tell you something happened today — something big. Your job is to break the story. You're journalists. You've got 30 minutes. The world is watching. Let's go.",
    authorityTip: "Stand at the front, not behind the desk. Make eye contact with three students in the first 90 seconds and say their names. It establishes presence immediately.",
    teacherInstructions: [
      "Tell the class a fictional but plausible major event (e.g. 'Scientists have discovered a new continent' or 'All smartphones stopped working at midnight'). Keep it broad — no politics, no religion.",
      "Each student is a journalist for a different newspaper. Give them 2 minutes to decide: are they writing for a tabloid (dramatic, emotional) or a broadsheet (serious, factual)?",
      "Students write a front page: headline, sub-headline, first three paragraphs, and a quote from an 'eyewitness' they invent.",
      "After 15 minutes of writing, pair students up. Each reads their front page aloud. Their partner must ask one question a reader might ask.",
      "Call on 3–4 volunteers to read their headline only. Class votes on which headline they'd most want to read. No losers — just 'most dramatic' and 'most believable'.",
    ],
    timingBreakdown: [
      { duration: "3 min", phase: "Hook", activity: "Announce the fictional event. Give context. Get them interested." },
      { duration: "2 min", phase: "Setup", activity: "Students choose their newspaper style and write their name and paper's name at the top." },
      { duration: "15 min", phase: "Main Activity", activity: "Individual writing: headline, sub-headline, three paragraphs, one invented quote." },
      { duration: "7 min", phase: "Sharing", activity: "Pair up and read aloud. Partner asks one question." },
      { duration: "3 min", phase: "Debrief", activity: "Whole class: 3-4 headlines shared. Brief discussion: what makes a great headline?" },
    ],
    learnerOutput: "A hand-written newspaper front page with headline, sub-headline, opening paragraphs, and an invented eyewitness quote.",
    extension: "Ask early finishers to write a second article: 'the view from the other side' — what does the person most affected think about the event? Different voice, different angle.",
    whyItWorks: "Narrative writing with a clear role (journalist) removes the blank-page anxiety. The fictional constraint is low-stakes but creatively rich. Pair-sharing builds accountability without competition.",
  },
  {
    title: "The Moral Maze",
    openingScript: "I'm going to give you a problem. There's no right answer. There is a best answer — and you're going to have to defend it. Ready? Here's the situation...",
    authorityTip: "Before starting the main activity, set one rule out loud: 'When someone is speaking, everyone else is silent. That's the only rule.' Then enforce it once, visibly, and you won't need to again.",
    teacherInstructions: [
      "Present a moral dilemma that has no clear right answer. Example: 'A hospital has one bed left. Patient A is 70 years old but has always volunteered in the community. Patient B is 25 but has no family. Who gets the bed?' Use a scenario with no political, religious, or social sensitivity.",
      "Give students 5 minutes to write their individual answer and three reasons supporting it. Must write — no talking yet.",
      "Put students in groups of 3–4. Each person shares their answer. Group has 10 minutes to try to agree on one answer. If they can't agree, they must clearly state why.",
      "Each group appoints a spokesperson. Spokesperson presents the group's answer (or disagreement) in 60 seconds.",
      "Teacher facilitates: 'Who heard something that changed their mind even slightly? What was the strongest argument you heard?' No votes, no winners.",
    ],
    timingBreakdown: [
      { duration: "3 min", phase: "Hook", activity: "Present the dilemma. Give enough context. Do not share your own opinion." },
      { duration: "5 min", phase: "Individual Thinking", activity: "Students write their answer and three reasons. Silence." },
      { duration: "10 min", phase: "Group Discussion", activity: "Groups of 3–4 share and try to reach consensus." },
      { duration: "8 min", phase: "Sharing", activity: "Spokespersons present. 60 seconds each." },
      { duration: "4 min", phase: "Debrief", activity: "Teacher-facilitated reflection. What argument was most persuasive? Why is this hard?" },
    ],
    learnerOutput: "A written individual position statement plus participation in structured group debate.",
    extension: "Flip it: now argue the opposite of your original position. Write 3 reasons supporting the side you disagreed with. Perspective-taking exercise.",
    whyItWorks: "Individual writing before discussion ensures every student has something to say — eliminating the 'I don't know' default. The structured group role (spokesperson) creates accountability without singling anyone out.",
  },
  {
    title: "Story Relay",
    openingScript: "You're going to write a story together — except nobody knows where it's going. Each of you writes one sentence, then passes it on. The only rule: you cannot end the story. Let's build something strange.",
    authorityTip: "Seat students so they're clearly in chains of 5–6. Physical arrangement matters — it signals structure. If they're already seated in rows, relay down the row.",
    teacherInstructions: [
      "Organise students into chains of 5–6 (rows work perfectly). Each chain is one story.",
      "Give every student a blank piece of paper. Everyone writes the SAME opening sentence that you dictate: 'Nobody expected the door to open by itself — but it did.'",
      "Each student writes the NEXT sentence of the story only. Then passes the paper to the person behind or beside them. They cannot see what's coming next.",
      "Continue for 8–10 rounds (each person writes 8–10 sentences total on different papers). Keep a calm pace — no rushing.",
      "On the final round, students write an ending sentence. Papers return to the first person in each chain.",
      "First person in each chain reads the complete story aloud. Reactions only — no judging.",
    ],
    timingBreakdown: [
      { duration: "3 min", phase: "Hook", activity: "Explain the game. Dictate the opening sentence. Everyone writes it." },
      { duration: "18 min", phase: "Main Activity", activity: "Relay writing — 9–10 rounds of one sentence each, passing papers." },
      { duration: "7 min", phase: "Sharing", activity: "Each chain's first person reads the full story aloud." },
      { duration: "2 min", phase: "Debrief", activity: "What was the strangest moment? Which story surprised you most?" },
    ],
    learnerOutput: "A collaboratively written short story per group, read aloud in full.",
    extension: "Ask groups to give their story a title and a genre label (horror, comedy, romance, thriller). Then choose one sentence from the story to illustrate — quick sketch only, 1 minute.",
    whyItWorks: "The relay constraint removes writing anxiety — one sentence is achievable for anyone. The unpredictability of the story creates genuine entertainment and buy-in. Every student contributes equally.",
  },
  {
    title: "The Pitch",
    openingScript: "You've got an idea. Could be a product, could be a service, could be something that's never existed before. In 20 minutes you're going to turn it into a 60-second pitch. Then you're going to sell it to the room.",
    authorityTip: "Give very clear time warnings: '10 minutes left', '5 minutes left', '2 minutes left'. Predictable structure reduces anxiety and keeps the class on task without needing individual intervention.",
    teacherInstructions: [
      "Each student invents a product or service that solves a problem they actually have. It can be ridiculous or serious — both work. Give one example: 'An alarm clock that only turns off when you walk to another room.'",
      "Students have 15 minutes to plan their pitch using this structure — write each section as a heading: PROBLEM (what does it solve?), SOLUTION (what does it do?), CUSTOMER (who buys it?), PRICE (how much?), TAGLINE (one catchy sentence).",
      "After planning, every student stands and delivers their 60-second pitch to the whole class. Teacher keeps time visibly — call time at 60 seconds.",
      "After each pitch: the class gives one word of feedback on a piece of paper — pass it to the presenter. Anonymous and quick.",
    ],
    timingBreakdown: [
      { duration: "2 min", phase: "Hook", activity: "Set the scene. Give the example. Get them excited." },
      { duration: "15 min", phase: "Planning", activity: "Individual: write out all 5 pitch sections on paper." },
      { duration: "10 min", phase: "Pitching", activity: "Students stand and deliver 60-second pitches. Rotate quickly." },
      { duration: "3 min", phase: "Debrief", activity: "Which pitch made you most want to buy? What made it convincing?" },
    ],
    learnerOutput: "A structured written pitch plan and a live 60-second verbal presentation.",
    extension: "Add an investor Q&A round — after each pitch, two students ask one challenging question each. Presenter must answer on the spot.",
    whyItWorks: "The entrepreneurship frame makes creativity feel purposeful and adult. The strict 60-second format makes public speaking less intimidating. One-word anonymous feedback creates psychological safety.",
  },
  {
    title: "The Rules of the World",
    openingScript: "You've been given an island. No government exists. No laws. It's just people. Your job is to build the society from scratch. You've got 30 minutes before the first crisis hits.",
    authorityTip: "Assign specific roles within groups before they start: 'You're the scribe, you're the presenter, you're the timekeeper.' Named roles reduce conflict and increase participation.",
    teacherInstructions: [
      "Put students in groups of 4–5. Each group has one island with a different starting scenario. Assign scenarios: 'Your island has no natural resources', 'Your island has one freshwater spring', 'Your island gets 10 hours of sunlight a year'.",
      "Groups must write 5 laws for their society. Each law must include: the rule itself, the reason for it, and the consequence for breaking it.",
      "Groups then write a short constitution opening — one paragraph explaining what their society values above all else.",
      "Each group presents their top 2 laws and their constitution opening. Other groups can ask one challenge question.",
      "Whole class debrief: Which society would you most want to live in? Which law from another group was smartest?",
    ],
    timingBreakdown: [
      { duration: "3 min", phase: "Hook", activity: "Set the scene. Assign groups and island scenarios." },
      { duration: "15 min", phase: "Main Activity", activity: "Groups write 5 laws and one constitution paragraph." },
      { duration: "8 min", phase: "Sharing", activity: "Groups present top 2 laws and constitution opening." },
      { duration: "4 min", phase: "Debrief", activity: "Class discussion: best laws, best society, what would you change?" },
    ],
    learnerOutput: "A written set of 5 laws with reasons and consequences, plus a group constitution opening statement.",
    extension: "Crisis hits: introduce a new problem for their society (e.g. 'A group of 50 new arrivals want to join — but your resources are already stretched'). Groups must write an emergency law to handle it.",
    whyItWorks: "World-building taps into intrinsic motivation — it's imaginative but requires structured reasoning. The assigned roles ensure no one free-rides. Challenge questions create genuine intellectual engagement without competition.",
  },
  {
    title: "Hold the Room: The Silent Task",
    openingScript: "In a moment I'm going to give you an instruction. You will follow it without speaking. This is not a punishment — it is the activity. Ready?",
    authorityTip: "This is your hold-the-room activity for a genuinely difficult class. Do not raise your voice. Speak slowly and quietly — it forces the class to be quieter to hear you. If one student is disruptive, address them privately and quietly, not publicly.",
    teacherInstructions: [
      "Ask every student to take out a piece of paper and write their full name at the top. This is non-negotiable. Wait until everyone has done it.",
      "Give this instruction only: 'Write about a time you felt genuinely proud of something. It doesn't have to be at school. It doesn't have to be impressive. It just has to be real. 15 minutes. Silence.'",
      "Walk the room slowly and quietly. If a student isn't writing, crouch down to their level and say quietly: 'What are you proud of? Just start there.' Do not challenge or confront.",
      "At 15 minutes, give students a choice: 'You can share what you wrote, or you can fold your paper and keep it. Both are fine.' Nobody is forced.",
      "For those who choose to share — 3–4 volunteers only. Listen without comment. Thank them by name. End with: 'That took courage. Thank you.'",
    ],
    timingBreakdown: [
      { duration: "2 min", phase: "Setup", activity: "Names on paper. Complete silence. Wait for it." },
      { duration: "15 min", phase: "Main Activity", activity: "Reflective writing. Teacher walks the room quietly." },
      { duration: "8 min", phase: "Sharing", activity: "Optional sharing. 3–4 volunteers. No pressure." },
      { duration: "5 min", phase: "Close", activity: "Thank volunteers by name. Quiet transition to next task or end." },
    ],
    learnerOutput: "A personal reflective piece — private unless the student chooses to share.",
    extension: "Ask students to write a letter to their past self giving advice about whatever they were proud of. What would you tell yourself at that moment?",
    whyItWorks: "This is the 'hold the room' activity for a hostile or unresponsive class. Pride as a prompt is universally accessible and emotionally safe. Choice over sharing removes the fear of exposure. Quiet teacher presence — not confrontation — is the key authority move here.",
  },
];

export function getRandomOfflineLesson(): LessonPlan {
  const index = Math.floor(Math.random() * OFFLINE_LIBRARY.length);
  return OFFLINE_LIBRARY[index]!;
}
