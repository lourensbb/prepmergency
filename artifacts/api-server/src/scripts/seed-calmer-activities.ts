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
}

const CALMER_ACTIVITIES: LessonJson[] = [
  {
    title: "Calm Story Chain",
    category: "Storytelling",
    timeAvailable: "30",
    classSize: "medium",
    learningOutcome: "Learners will practise gentle creative writing and vocabulary building through quiet collaborative storytelling.",
    openingScript: "Take a calm breath everyone. Today's new words are resilient, imaginative, and thoughtful. Try to use one of them in your writing.",
    authorityTip: "Speak softly and smile when you praise. Keep passes calm and quiet — model the energy you want.",
    teacherInstructions: [
      "Ask everyone to take a calm breath and remind them of the three new words: resilient, imaginative, thoughtful.",
      "Give 3 minutes for each learner to start a calm adventure story with 2 sentences on their paper.",
      "Signal a quiet pass to the right — learners add 2 more sentences to the story they receive.",
      "Signal a second quiet pass — learners write the ending of the story they receive.",
      "Pairs read their finished story together.",
      "Each person tells their partner one thing they liked about the story.",
      "Praise the calm collaboration and close with finger rating.",
    ],
    timingBreakdown: [
      { duration: "3 min", phase: "Start", activity: "Write 2 opening story sentences" },
      { duration: "10 min", phase: "Two passes", activity: "Add 2 sentences, then add the ending" },
      { duration: "12 min", phase: "Read & praise", activity: "Read finished story in pairs and share one liked thing" },
      { duration: "5 min", phase: "Rating", activity: "Finger rating out of 5" },
    ],
    extension: "Read together and share one nice thing about the story.",
    materialsNeeded: "Paper and pens/pencils.",
    wordOfTheDay: "resilient",
    supportVariant: "Give learners a sentence starter: 'Once there was a person who felt...'",
    standardVariant: "Standard collaborative storytelling with two paper-passing rounds.",
    extensionVariant: "If learners finish early, give your story a title using one of the three new words.",
    closingRitual: "Show your rating out of 5 on your fingers.",
    learnerOutput: "A collaboratively written short story with a beginning, middle, and ending.",
    whyItWorks: "Passing work builds accountability and curiosity. Quiet collaboration lowers anxiety while maintaining creative engagement.",
  },
  {
    title: "Peaceful Invention Sketch",
    category: "Drawing",
    timeAvailable: "30",
    classSize: "medium",
    learningOutcome: "Learners will practise quiet innovation and descriptive language through collaborative sketching.",
    openingScript: "Let's stay calm and creative. Today's new words are innovative, useful, and gentle. Try to use one in your writing.",
    authorityTip: "Walk around quietly praising specific word use: 'I love how you used innovative in your description.'",
    teacherInstructions: [
      "Introduce the three new words: innovative, useful, gentle.",
      "Give 4 minutes for learners to sketch one simple invention that makes life easier and write 2 sentences about it.",
      "Signal a quiet pass to a neighbour — they add one improvement to the invention.",
      "Pass back — the original owner adds one more detail.",
      "Learners share their final invention quietly with the person next to them.",
      "Pairs give each other one kind comment.",
      "Praise: 'You did such thoughtful work.' Close with finger rating.",
    ],
    timingBreakdown: [
      { duration: "4 min", phase: "Sketch", activity: "Draw invention and write 2 sentences" },
      { duration: "10 min", phase: "Two additions", activity: "Add improvement, then add one more detail" },
      { duration: "11 min", phase: "Share", activity: "Share invention and give kind comment" },
      { duration: "5 min", phase: "Rating", activity: "Finger rating out of 5" },
    ],
    extension: "Share and say one nice thing about each other's invention.",
    materialsNeeded: "Paper and pens/pencils.",
    wordOfTheDay: "innovative",
    supportVariant: "Give learners a prompt: 'My invention helps people by...'",
    standardVariant: "Standard invention sketch with two collaborative additions.",
    extensionVariant: "If learners finish early, give your invention a name and write one sentence about who it would help most.",
    closingRitual: "Show your rating out of 5 on your fingers.",
    learnerOutput: "A sketched invention with a description, an improvement, and a kind peer comment.",
    whyItWorks: "Design thinking activates creative confidence. Short collaborative bursts maintain focus without overwhelming learners.",
  },
  {
    title: "Empathy Letter Pass",
    category: "Life Skills",
    timeAvailable: "30",
    classSize: "medium",
    learningOutcome: "Learners will practise empathy and calm writing through collaborative letter writing.",
    openingScript: "We're going to write kind letters today. Today's new words are empathetic, understanding, and supportive. Try to use one in your letter.",
    authorityTip: "Praise softly as you circulate: 'I can see how empathetic you are being in this letter.'",
    teacherInstructions: [
      "Introduce the three new words: empathetic, understanding, supportive.",
      "Give 4 minutes for each learner to write the start of a letter to a friend who feels worried.",
      "Signal a quiet pass — learners add 2 kind sentences to the letter they receive.",
      "Signal a second pass — learners finish the letter with a warm closing.",
      "Pairs read the finished letter together quietly.",
      "Each person shares one nice part of the letter.",
      "Praise: 'Great calm teamwork.' Close with finger rating.",
    ],
    timingBreakdown: [
      { duration: "4 min", phase: "Start", activity: "Begin kind letter to a worried friend" },
      { duration: "10 min", phase: "Additions", activity: "Add 2 kind sentences, then finish the letter" },
      { duration: "11 min", phase: "Read", activity: "Read letter together and share one nice part" },
      { duration: "5 min", phase: "Rating", activity: "Finger rating out of 5" },
    ],
    extension: "Read together and share one nice part of the finished letter.",
    materialsNeeded: "Paper and pens/pencils.",
    wordOfTheDay: "empathetic",
    supportVariant: "Give a sentence opener: 'I know you are feeling worried, and I want you to know...'",
    standardVariant: "Standard collaborative letter writing with two passing rounds.",
    extensionVariant: "If learners finish early, underline the most empathetic sentence in the letter and tell your partner why you chose it.",
    closingRitual: "Show your rating out of 5 on your fingers.",
    learnerOutput: "A collaboratively written empathy letter with an opening, supportive body, and warm closing.",
    whyItWorks: "Letter writing activates perspective-taking. Collaborative passing ensures every letter receives multiple caring voices.",
  },
  {
    title: "Vocabulary Vision Map",
    category: "Drawing",
    timeAvailable: "30",
    classSize: "medium",
    learningOutcome: "Learners will practise exploring new words through simple drawing and short descriptive writing.",
    openingScript: "Stay calm and creative. Today's new words are curious, focused, and kind. Try to use one on your map.",
    authorityTip: "Use a gentle voice when praising the maps — 'I love how you've made this place feel peaceful.'",
    teacherInstructions: [
      "Introduce the three new words: curious, focused, kind.",
      "Give 3 minutes for each learner to draw a small map of a peaceful place and label it with one new word.",
      "Signal a quiet pass — learners add one more word and a small picture to the map.",
      "Signal a second pass — learners add one short sentence describing part of the map.",
      "Pairs look at their map together.",
      "Each person shares one thing they like about the completed map.",
      "Praise the thoughtful work and close with finger rating.",
    ],
    timingBreakdown: [
      { duration: "3 min", phase: "Start", activity: "Draw map and label with one new word" },
      { duration: "10 min", phase: "Additions", activity: "Add one word and picture, then add one sentence" },
      { duration: "12 min", phase: "Share", activity: "Look at map together and share one liked thing" },
      { duration: "5 min", phase: "Rating", activity: "Finger rating out of 5" },
    ],
    extension: "Share one nice thing about the completed map with your neighbour.",
    materialsNeeded: "Paper and pens/pencils.",
    wordOfTheDay: "curious",
    supportVariant: "Give a place prompt: 'Draw a beach, forest, or garden.'",
    standardVariant: "Standard vocabulary map with two collaborative additions.",
    extensionVariant: "If learners finish early, give your map a name that uses one of the three new words.",
    closingRitual: "Show your rating out of 5 on your fingers.",
    learnerOutput: "A collaboratively built vocabulary map with labels, a picture, and a sentence.",
    whyItWorks: "Visual mapping activates spatial memory for new vocabulary. Quiet collaboration keeps energy grounded.",
  },
  {
    title: "Short Poem Builder",
    category: "Storytelling",
    timeAvailable: "30",
    classSize: "medium",
    learningOutcome: "Learners will practise calm poetry writing using new vocabulary in a collaborative format.",
    openingScript: "Let's write gentle poems together. Today's new words are serene, creative, and hopeful. Try to use one in your poem.",
    authorityTip: "Praise the quiet focus specifically: 'I notice how focused this room is — that's the kind of energy that produces beautiful work.'",
    teacherInstructions: [
      "Introduce the three new words: serene, creative, hopeful.",
      "Give 3 minutes for each learner to write 2 lines of a poem using one new word.",
      "Signal a quiet pass — learners add 2 more lines to the poem they receive.",
      "Signal a second pass — learners finish the poem with 2 final lines.",
      "Pairs read their poem quietly together.",
      "Each person says one line they really like from the poem.",
      "Praise: 'Beautiful calm work today.' Close with finger rating.",
    ],
    timingBreakdown: [
      { duration: "3 min", phase: "Start", activity: "Write 2 opening poem lines" },
      { duration: "10 min", phase: "Passes", activity: "Add 2 lines, then add 2 final lines" },
      { duration: "12 min", phase: "Read", activity: "Read poem together and share one favourite line" },
      { duration: "5 min", phase: "Rating", activity: "Finger rating out of 5" },
    ],
    extension: "Read and share one favourite line from the completed poem.",
    materialsNeeded: "Paper and pens/pencils.",
    wordOfTheDay: "serene",
    supportVariant: "Give a first line: 'In a quiet corner of the world...'",
    standardVariant: "Standard collaborative poem with two passing rounds.",
    extensionVariant: "If learners finish early, give the poem a title that uses one of the three new words.",
    closingRitual: "Show your rating out of 5 on your fingers.",
    learnerOutput: "A collaboratively written 6-line poem with a shared favourite line identified.",
    whyItWorks: "Poetry's short form lowers the fear of blank pages. Collaborative passing gives everyone a creative stake in the result.",
  },
  {
    title: "Reflective Day Planner",
    category: "Life Skills",
    timeAvailable: "30",
    classSize: "medium",
    learningOutcome: "Learners will practise planning and positive reflection through a collaborative calm-day design activity.",
    openingScript: "We'll plan a calm and perfect day together. Today's new words are balanced, grateful, and mindful. Try to use one in your plan.",
    authorityTip: "Praise positive language specifically: 'I love that you chose a grateful activity — that's a mindful choice.'",
    teacherInstructions: [
      "Introduce the three new words: balanced, grateful, mindful.",
      "Give 4 minutes for each learner to write 3 things they would do in a perfect calm day.",
      "Signal a quiet pass — learners add one more idea to the plan they receive.",
      "Pass back — learners add why that new activity feels good.",
      "Pairs share their plan quietly with each other.",
      "Each person gives one kind comment about the plan.",
      "Praise the thoughtful ideas and close with finger rating.",
    ],
    timingBreakdown: [
      { duration: "4 min", phase: "Plan", activity: "Write 3 calm day activities" },
      { duration: "10 min", phase: "Additions", activity: "Add one idea, then add why it feels good" },
      { duration: "11 min", phase: "Share", activity: "Share plan and give a kind comment" },
      { duration: "5 min", phase: "Rating", activity: "Finger rating out of 5" },
    ],
    extension: "Share and comment kindly on each other's calm day plan.",
    materialsNeeded: "Paper and pens/pencils.",
    wordOfTheDay: "balanced",
    supportVariant: "Give examples: 'A calm morning walk, a good meal, time with a friend.'",
    standardVariant: "Standard reflective planning with two collaborative additions.",
    extensionVariant: "If learners finish early, choose your favourite activity from the plan and write one sentence explaining why it matters to you.",
    closingRitual: "Show your rating out of 5 on your fingers.",
    learnerOutput: "A collaboratively built calm day plan with added ideas and a kind peer comment.",
    whyItWorks: "Positive future-planning activates wellbeing and goal-setting skills. Collaborative additions encourage empathy for others' values.",
  },
  {
    title: "Gentle Character Creator",
    category: "Drawing",
    timeAvailable: "30",
    classSize: "medium",
    learningOutcome: "Learners will practise empathy through simple character design and collaborative storytelling.",
    openingScript: "Let's create calm characters together. Today's new words are patient, brave, and caring. Try to use one when describing your character.",
    authorityTip: "Smile and praise caring details specifically: 'I notice your character helps others — that shows real empathy.'",
    teacherInstructions: [
      "Introduce the three new words: patient, brave, caring.",
      "Give 4 minutes for each learner to draw a simple character and write 2 sentences about them.",
      "Signal a quiet pass — learners add one new detail to the character they receive.",
      "Signal a second pass — learners write how this character helps others.",
      "Pairs talk quietly about their character: what makes them special?",
      "Each person says one nice thing about the character.",
      "Praise: 'Wonderful calm creativity.' Close with finger rating.",
    ],
    timingBreakdown: [
      { duration: "4 min", phase: "Create", activity: "Draw character and write 2 sentences" },
      { duration: "10 min", phase: "Additions", activity: "Add one detail, then add how they help others" },
      { duration: "11 min", phase: "Talk", activity: "Discuss character and say one nice thing" },
      { duration: "5 min", phase: "Rating", activity: "Finger rating out of 5" },
    ],
    extension: "Share one nice thing you noticed about your partner's character.",
    materialsNeeded: "Paper and pens/pencils.",
    wordOfTheDay: "caring",
    supportVariant: "Give a character prompt: 'Your character loves to help and is very patient.'",
    standardVariant: "Standard character design with two collaborative additions.",
    extensionVariant: "If learners finish early, write one challenge your character faces and how their best quality helps them overcome it.",
    closingRitual: "Show your rating out of 5 on your fingers.",
    learnerOutput: "A collaboratively developed character with a description, a detail, and a helping quality.",
    whyItWorks: "Character creation builds empathy and perspective-taking. Adding to someone else's character develops respect for others' creative choices.",
  },
  {
    title: "Word Wonder Journal",
    category: "Life Skills",
    timeAvailable: "30",
    classSize: "medium",
    learningOutcome: "Learners will practise exploring new words through short reflective writing and collaborative journalling.",
    openingScript: "Let's do calm journal entries together. Today's new words are wonder, peaceful, and discover. Try to use one in your entry.",
    authorityTip: "Praise thoughtful reflections specifically: 'I love the way you connected wonder to something personal.'",
    teacherInstructions: [
      "Introduce the three new words: wonder, peaceful, discover.",
      "Give 3 minutes for each learner to write what one new word means to them personally.",
      "Signal a quiet pass — learners add an example sentence using a new word.",
      "Signal a second pass — learners add a small drawing that represents one of the words.",
      "Pairs read their journal entry with their neighbour.",
      "Each person shares one part of the entry they liked.",
      "Praise: 'You did this so calmly.' Close with finger rating.",
    ],
    timingBreakdown: [
      { duration: "3 min", phase: "Start", activity: "Write what one new word means personally" },
      { duration: "10 min", phase: "Additions", activity: "Add an example sentence, then add a drawing" },
      { duration: "12 min", phase: "Read", activity: "Read entry with neighbour and share one liked part" },
      { duration: "5 min", phase: "Rating", activity: "Finger rating out of 5" },
    ],
    extension: "Read and share one part you liked from the journal entry.",
    materialsNeeded: "Paper and pens/pencils.",
    wordOfTheDay: "wonder",
    supportVariant: "Give a starter: 'Wonder means... to me because...'",
    standardVariant: "Standard vocabulary journal with two collaborative additions.",
    extensionVariant: "If learners finish early, write one more sentence connecting your word to something you saw or felt today.",
    closingRitual: "Show your rating out of 5 on your fingers.",
    learnerOutput: "A collaboratively built vocabulary journal entry with a personal definition, example sentence, and drawing.",
    whyItWorks: "Personal reflection deepens vocabulary retention. Drawing activates different memory pathways for word meaning.",
  },
  {
    title: "Quiet Future Scene",
    category: "Drawing",
    timeAvailable: "30",
    classSize: "medium",
    learningOutcome: "Learners will practise imaginative thinking and calm collaboration through a shared future scene drawing.",
    openingScript: "Draw a calm future scene. Today's new words are hopeful, connected, and calm. Try to use one when you describe your scene.",
    authorityTip: "Keep your voice soft throughout — model the calm you want the learners to feel.",
    teacherInstructions: [
      "Introduce the three new words: hopeful, connected, calm.",
      "Give 4 minutes for each learner to draw their peaceful future scene.",
      "Signal a quiet pass — learners add one object to the scene they receive.",
      "Signal a second pass — learners add one person to the scene.",
      "Pairs look at the finished scene together.",
      "Each person says what they like most about the completed scene.",
      "Praise: 'Such gentle teamwork.' Close with finger rating.",
    ],
    timingBreakdown: [
      { duration: "4 min", phase: "Draw", activity: "Draw peaceful future scene" },
      { duration: "10 min", phase: "Additions", activity: "Add one object, then add one person" },
      { duration: "11 min", phase: "Share", activity: "Look at completed scene and share what you like" },
      { duration: "5 min", phase: "Rating", activity: "Finger rating out of 5" },
    ],
    extension: "Share what you like most about the completed future scene.",
    materialsNeeded: "Paper and pens/pencils.",
    wordOfTheDay: "hopeful",
    supportVariant: "Give a scene prompt: 'A calm street where people look after each other.'",
    standardVariant: "Standard collaborative future scene with two addition passes.",
    extensionVariant: "If learners finish early, write 2 sentences describing what life feels like in the future scene.",
    closingRitual: "Show your rating out of 5 on your fingers.",
    learnerOutput: "A collaboratively built future scene drawing with an object and person added by peers.",
    whyItWorks: "Future visualisation activates optimism and social imagination. Adding to a peer's scene builds ownership and respect.",
  },
  {
    title: "Simple Gratitude Chain",
    category: "Life Skills",
    timeAvailable: "30",
    classSize: "medium",
    learningOutcome: "Learners will practise gratitude and positive language through a collaborative writing chain.",
    openingScript: "Let's write kind thanks together. Today's new words are grateful, appreciate, and positive. Try to use one in your writing.",
    authorityTip: "End with warm, genuine praise: 'I really appreciate how calmly and kindly you worked today.'",
    teacherInstructions: [
      "Introduce the three new words: grateful, appreciate, positive.",
      "Give 3 minutes for each learner to write one thing they are genuinely grateful for.",
      "Signal a quiet pass — learners add why that thing matters.",
      "Signal a second pass — learners add one more grateful thought to the chain.",
      "Pairs read the chain quietly together.",
      "Each person smiles and says thank you to their partner.",
      "Praise: 'I appreciate your calm work.' Close with finger rating.",
    ],
    timingBreakdown: [
      { duration: "3 min", phase: "Start", activity: "Write one thing you are grateful for" },
      { duration: "10 min", phase: "Additions", activity: "Add why it matters, then add one more grateful thought" },
      { duration: "12 min", phase: "Read", activity: "Read chain together and say thank you" },
      { duration: "5 min", phase: "Rating", activity: "Finger rating out of 5" },
    ],
    extension: "Read the gratitude chain together and thank your partner.",
    materialsNeeded: "Paper and pens/pencils.",
    wordOfTheDay: "grateful",
    supportVariant: "Give a starter: 'I am grateful for... because it makes me feel...'",
    standardVariant: "Standard gratitude chain with two collaborative additions.",
    extensionVariant: "If learners finish early, write one sentence of gratitude for something small they often overlook.",
    closingRitual: "Show your rating out of 5 on your fingers.",
    learnerOutput: "A collaboratively built gratitude chain with a personal note, a reason, and an extra grateful thought.",
    whyItWorks: "Gratitude practice has measurable wellbeing benefits. Collaborative chains show learners that appreciation resonates across people.",
  },
  {
    title: "Mindful Object Story",
    category: "Storytelling",
    timeAvailable: "30",
    classSize: "medium",
    learningOutcome: "Learners will practise mindful observation and calm collaborative storytelling about everyday objects.",
    openingScript: "Choose a simple object. Today's new words are mindful, ordinary, and special. Try to use one in your story.",
    authorityTip: "Praise mindful details specifically: 'I love how you noticed something small and made it feel important.'",
    teacherInstructions: [
      "Introduce the three new words: mindful, ordinary, special.",
      "Give 4 minutes for each learner to write a short story about an ordinary object nearby.",
      "Signal a quiet pass — learners add what happens next in the story.",
      "Signal a second pass — learners write the ending of the story.",
      "Pairs share their completed stories quietly.",
      "Each person says one calm moment in the story they liked.",
      "Praise: 'You made something beautiful out of something simple.' Close with finger rating.",
    ],
    timingBreakdown: [
      { duration: "4 min", phase: "Start", activity: "Write short story about an ordinary object" },
      { duration: "10 min", phase: "Passes", activity: "Add what happens next, then add the ending" },
      { duration: "11 min", phase: "Share", activity: "Share story and say one liked calm moment" },
      { duration: "5 min", phase: "Rating", activity: "Finger rating out of 5" },
    ],
    extension: "Share one calm moment you liked from the completed story.",
    materialsNeeded: "Paper and pens/pencils.",
    wordOfTheDay: "mindful",
    supportVariant: "Suggest objects: a pen, a chair, a window. Give a starter: 'Every day the [object] watched...'",
    standardVariant: "Standard object story with two collaborative passing rounds.",
    extensionVariant: "If learners finish early, retell the story in exactly 3 sentences — one for beginning, middle, and end.",
    closingRitual: "Show your rating out of 5 on your fingers.",
    learnerOutput: "A collaboratively written short story about an everyday object with a beginning, middle, and ending.",
    whyItWorks: "Object-based storytelling lowers the stakes — there's no wrong answer. Mindful observation connects learners to their immediate environment.",
  },
  {
    title: "Calm Dream Team Plan",
    category: "Group Game",
    timeAvailable: "30",
    classSize: "medium",
    learningOutcome: "Learners will practise calm collaboration by designing a gentle group goal together.",
    openingScript: "Plan something kind together. Today's new words are team, support, and achieve. Try to use one in your plan.",
    authorityTip: "End with genuine praise for the quiet focus: 'The fact that this room stayed this calm shows real teamwork.'",
    teacherInstructions: [
      "Introduce the three new words: team, support, achieve.",
      "Give 3 minutes for each learner to write one calm group goal they think everyone could work towards.",
      "Signal a quiet pass — learners add one way to help achieve that goal.",
      "Signal a second pass — learners add one happy result that would come from achieving the goal.",
      "Pairs read their team plan together.",
      "Each person tells their partner one thing they liked about the plan.",
      "Praise: 'Excellent calm teamwork.' Close with finger rating.",
    ],
    timingBreakdown: [
      { duration: "3 min", phase: "Goal", activity: "Write one calm group goal" },
      { duration: "10 min", phase: "Additions", activity: "Add one way to help, then add one happy result" },
      { duration: "12 min", phase: "Read", activity: "Read team plan and share one liked part" },
      { duration: "5 min", phase: "Rating", activity: "Finger rating out of 5" },
    ],
    extension: "Read the team plan and share one part you liked with your partner.",
    materialsNeeded: "Paper and pens/pencils.",
    wordOfTheDay: "achieve",
    supportVariant: "Give a goal example: 'Our group could support each other during busy times by...'",
    standardVariant: "Standard collaborative team planning with two addition passes.",
    extensionVariant: "If learners finish early, write one thing you personally would do this week to support the group goal.",
    closingRitual: "Show your rating out of 5 on your fingers.",
    learnerOutput: "A collaboratively built team plan with a goal, a way to help, and a positive outcome.",
    whyItWorks: "Goal-setting in groups builds collective efficacy. Collaborative planning gives every learner a visible stake in the team's success.",
  },
];

async function seed() {
  console.log("Seeding 12 calmer activities...");
  let inserted = 0;
  let updated = 0;

  for (const activity of CALMER_ACTIVITIES) {
    const existing = await db
      .select({ id: lessons.id })
      .from(lessons)
      .where(eq(lessons.title, activity.title))
      .limit(1);

    const instructionsText = activity.teacherInstructions.join("\n");

    if (existing.length > 0) {
      await db
        .update(lessons)
        .set({
          fullLessonJson: activity,
          instructions: instructionsText,
          category: activity.category,
          timeAvailable: activity.timeAvailable,
          classSize: activity.classSize,
        })
        .where(eq(lessons.id, existing[0].id));
      console.log(`  UPDATE "${activity.title}" (${activity.category})`);
      updated++;
    } else {
      await db.insert(lessons).values({
        title: activity.title,
        category: activity.category,
        source: "community",
        authorUserId: null,
        fullLessonJson: activity,
        status: "active",
        timeAvailable: activity.timeAvailable,
        classSize: activity.classSize,
        instructions: instructionsText,
      });
      console.log(`  INSERT "${activity.title}" (${activity.category})`);
      inserted++;
    }
  }

  console.log(`\nDone: ${inserted} inserted, ${updated} updated.`);
  process.exit(0);
}

seed().catch(err => {
  console.error("Seed failed:", err);
  process.exit(1);
});
