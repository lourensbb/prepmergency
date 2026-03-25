import { Router, type IRouter, type Request, type Response } from "express";
import { openai } from "@workspace/integrations-openai-ai-server";
import { z } from "zod";

const router: IRouter = Router();

const MISSIONS_COMPACT = [
  { n: 1, title: "The Silent Architect", mission: "Draw a floor plan for a house with no doors. How do people get in?" },
  { n: 2, title: "The 5-Word Story Swap", mission: "Write 5 words to start a story. Pass your paper to the left. The next person adds 5 words. Repeat 3 times." },
  { n: 3, title: "The Reverse Dictionary", mission: "I give you a definition; you draw what it looks like. Definition: A machine that turns sound into colors." },
  { n: 4, title: "The Micro-Journalist", mission: "Interview your neighbor using only 3 questions about their \"Future Self.\" Write the answers." },
  { n: 5, title: "The Brand Master", mission: "Create a logo for a company that sells \"Cloudy Weather.\"" },
  { n: 6, title: "The Emoji Translator", mission: "If you had to explain \"Happiness\" using only 3 hand-drawn symbols (no faces or people), what would they be?" },
  { n: 7, title: "The Desk Archaeologist", mission: "Pick one item on your desk (pen, ruler). Imagine it was found in the year 3026. What do people think it was used for?" },
  { n: 8, title: "The Sentence Surgeon", mission: "I'll give you a long, boring sentence. You must remove as many words as possible without losing the meaning." },
  { n: 9, title: "The Shadow Sketcher", mission: "Look at the shadow of an object near you. Draw the shadow, then turn it into a monster or a mountain." },
  { n: 10, title: "The Alphabet List (Quiet Edition)", mission: "Write the letters A-Z. Next to each, write one thing you can see right now in this room." },
  { n: 11, title: "The Advice Column", mission: "Write one piece of advice for a 5-year-old starting school. Pass it to the right. The next person adds an \"Important Warning.\"" },
  { n: 12, title: "The Geometric Animal", mission: "Draw a lion using only triangles and squares." },
  { n: 13, title: "The Dream Schedule", mission: "Write down a schedule for a school day that only has 3 subjects. What are they?" },
  { n: 14, title: "The 6-Word Memoir", mission: "You have exactly six words to tell the story of your life so far. Draft 5 versions, then pick the strongest one to write in large letters." },
  { n: 15, title: "The Invention of Necessity", mission: "Design a tool that lets someone put on socks without using their hands. Draw a technical diagram of the tool. Label at least 3 parts." },
  { n: 16, title: "The Silent Interviewer", mission: "The world has lost the ability to speak. You must interview your neighbor using only drawings. Ask about their favorite food and dream job. They must answer in drawings only." },
  { n: 17, title: "The Dictionary of One", mission: "We need a new word for that feeling when you walk into a room and forget why you're there. Invent the word, write the formal dictionary definition, and use it in a sentence." },
  { n: 18, title: "The Reverse Engineering", mission: "Look at the pen in your hand. How does the ink actually get to the paper? Draw the internal \"skeleton\" of the pen. Show the spring, the ink tube, and the ballpoint." },
  { n: 19, title: "The Empathy Map", mission: "Imagine you are the school's Security Guard. What are you thinking about right now? Draw a head. Inside, list 3 worries they have and 2 things they are watching for." },
  { n: 20, title: "The 100-Year Map", mission: "It is the year 2126. This school still exists, but everything is different. Draw a map of the \"Future School.\" Label where the robots charge and where the hover-buses land." },
  { n: 21, title: "The Logical Chain", mission: "The sun has stopped setting. It is now daytime forever. Predict the consequence for: 1. Farmers, 2. Wild Animals, and 3. Cinema Owners." },
  { n: 22, title: "The Brand New Color", mission: "You've discovered a color that has never been seen in the human spectrum. Describe it. What does it smell like? What mood does it put people in? Give it a name." },
  { n: 23, title: "The Moral Compass", mission: "You find a wallet full of cash and the ID of someone you really don't like. Write down your \"First Thought\" (be honest!) and your \"Final Action.\"" },
  { n: 24, title: "The Blueprint of Calm", mission: "Design a \"Room of Peace\" for stressed students and teachers. List 3 items allowed inside (e.g., beanbags) and 3 items strictly banned (e.g., phones)." },
  { n: 25, title: "The Word Architect", mission: "Combine two animals to create a new species that solves a world problem. Draw the hybrid animal and give it a \"Latin-sounding\" scientific name." },
  { n: 26, title: "The Time Capsule List", mission: "People in the year 2126 want to know what it was like to be a teenager in 2026. List 5 items that fit in a shoebox to represent your life. No electronics allowed." },
];

const MISSIONS_FULL: Record<number, object> = {
  1: { type: "standard", number: 1, title: "The Silent Architect", mission: "Draw a floor plan for a house with no doors. How do people get in?", newWord: { word: "Threshold", definition: "The strip of wood or stone forming the bottom of a doorway." }, checklist: ["3 Rooms clearly labeled", "1 \"Secret\" entrance"], praise: "I love the logic in that design!" },
  2: { type: "standard", number: 2, title: "The 5-Word Story Swap", mission: "Write 5 words to start a story. Pass your paper to the left. The next person adds 5 words. Repeat 3 times.", newWord: { word: "Collaborate", definition: "To work together to produce something." }, checklist: ["Start with \"Yesterday…\"", "No talking during swaps"], praise: "That's a brilliant plot twist!" },
  3: { type: "standard", number: 3, title: "The Reverse Dictionary", mission: "I give you a definition; you draw what it looks like. Definition: A machine that turns sound into colors.", newWord: { word: "Abstract", definition: "Existing in thought but not having a physical existence." }, checklist: ["Use at least 3 different shapes", "Add a \"Power\" button"], praise: "Your imagination is your greatest tool." },
  4: { type: "standard", number: 4, title: "The Micro-Journalist", mission: "Interview your neighbor using only 3 questions about their \"Future Self.\" Write the answers.", newWord: { word: "Insight", definition: "An accurate and deep understanding." }, checklist: ["No \"Yes/No\" questions", "Write one surprising fact"], praise: "You are an excellent listener." },
  5: { type: "standard", number: 5, title: "The Brand Master", mission: "Create a logo for a company that sells \"Cloudy Weather.\"", newWord: { word: "Minimalism", definition: "A style that uses very simple ideas." }, checklist: ["No words allowed in the logo", "Use only one color"], praise: "That looks incredibly professional." },
  6: { type: "standard", number: 6, title: "The Emoji Translator", mission: "If you had to explain \"Happiness\" using only 3 hand-drawn symbols (no faces or people), what would they be?", newWord: { word: "Symbolism", definition: "The use of symbols to represent ideas." }, checklist: ["Symbols must be clear", "Explain it to your partner in 10 seconds"], praise: "You've captured the feeling perfectly." },
  7: { type: "standard", number: 7, title: "The Desk Archaeologist", mission: "Pick one item on your desk (pen, ruler). Imagine it was found in the year 3026. What do people think it was used for?", newWord: { word: "Artifact", definition: "An object made by a human being, typically of historical interest." }, checklist: ["1 Drawing", "1 \"Incorrect\" description"], praise: "What a clever perspective!" },
  8: { type: "standard", number: 8, title: "The Sentence Surgeon", mission: "I'll give you a long, boring sentence. You must remove as many words as possible without losing the meaning.", newWord: { word: "Concise", definition: "Giving a lot of information clearly and in a few words." }, checklist: ["Less than 5 words left", "Must still be a sentence"], praise: "You've mastered the art of being brief!" },
  9: { type: "standard", number: 9, title: "The Shadow Sketcher", mission: "Look at the shadow of an object near you. Draw the shadow, then turn it into a monster or a mountain.", newWord: { word: "Silhouette", definition: "The dark shape and outline of someone or something." }, checklist: ["Follow the shadow's lines", "Add \"eyes\" to the shadow"], praise: "I never saw that shape there before—great eyes!" },
  10: { type: "standard", number: 10, title: "The Alphabet List (Quiet Edition)", mission: "Write the letters A-Z. Next to each, write one thing you can see right now in this room.", newWord: { word: "Observation", definition: "The action or process of closely monitoring something." }, checklist: ["A-Z listed", "Whispering only if you need help"], praise: "Your attention to detail is fantastic." },
  11: { type: "standard", number: 11, title: "The Advice Column", mission: "Write one piece of advice for a 5-year-old starting school. Pass it to the right. The next person adds an \"Important Warning.\"", newWord: { word: "Wisdom", definition: "The quality of having experience and good judgment." }, checklist: ["Max 10 words", "Be kind"], praise: "That is very thoughtful advice." },
  12: { type: "standard", number: 12, title: "The Geometric Animal", mission: "Draw a lion using only triangles and squares.", newWord: { word: "Geometry", definition: "The branch of mathematics concerned with shapes." }, checklist: ["No circles allowed", "At least 10 shapes used"], praise: "I love how sharp and modern that looks!" },
  13: { type: "standard", number: 13, title: "The Dream Schedule", mission: "Write down a schedule for a school day that only has 3 subjects. What are they?", newWord: { word: "Curriculum", definition: "The subjects comprising a course of study." }, checklist: ["Only 3 items", "Must include a \"Lunch\" time"], praise: "I would love to attend that school!" },
  14: { type: "standard", number: 14, title: "The 6-Word Memoir", mission: "You have exactly six words to tell the story of your life so far. Draft 5 versions, then pick the strongest one to write in large letters.", newWord: { word: "Brevity", definition: "The quality of being brief and concise." }, checklist: ["Draft 5 versions", "Pick and write the strongest one in large letters"], praise: "That's a powerful story in just six words!" },
  15: { type: "standard", number: 15, title: "The Invention of Necessity", mission: "Design a tool that lets someone put on socks without using their hands. Draw a technical diagram of the tool. Label at least 3 parts.", newWord: { word: "Innovation", definition: "The introduction of new ideas or methods." }, checklist: ["Technical diagram drawn", "At least 3 parts labeled"], praise: "What a clever invention!" },
  16: { type: "standard", number: 16, title: "The Silent Interviewer", mission: "The world has lost the ability to speak. You must interview your neighbor using only drawings. Ask about their favorite food and dream job. They must answer in drawings only.", newWord: { word: "Visual", definition: "Relating to seeing or sight." }, checklist: ["Ask two questions in drawings", "Neighbor answers only in drawings"], praise: "You communicated so clearly without words!" },
  17: { type: "standard", number: 17, title: "The Dictionary of One", mission: "We need a new word for that feeling when you walk into a room and forget why you're there. Invent the word, write the formal dictionary definition, and use it in a sentence.", newWord: { word: "Neologism", definition: "A newly coined word or expression." }, checklist: ["Invent the word and definition", "Use it in one sentence"], praise: "That word feels so real!" },
  18: { type: "standard", number: 18, title: "The Reverse Engineering", mission: "Look at the pen in your hand. How does the ink actually get to the paper? Draw the internal \"skeleton\" of the pen. Show the spring, the ink tube, and the ballpoint.", newWord: { word: "Mechanism", definition: "The parts of a device that make it work." }, checklist: ["Draw the internal skeleton", "Label the spring, ink tube, and ballpoint"], praise: "You really looked inside that pen!" },
  19: { type: "standard", number: 19, title: "The Empathy Map", mission: "Imagine you are the school's Security Guard. What are you thinking about right now? Draw a head. Inside, list 3 worries they have and 2 things they are watching for.", newWord: { word: "Empathy", definition: "The ability to understand and share the feelings of another." }, checklist: ["Draw a head and list 3 worries", "List 2 things they are watching for"], praise: "You really stepped into their shoes." },
  20: { type: "standard", number: 20, title: "The 100-Year Map", mission: "It is the year 2126. This school still exists, but everything is different. Draw a map of the \"Future School.\" Label where the robots charge and where the hover-buses land.", newWord: { word: "Futuristic", definition: "Relating to the future." }, checklist: ["Draw the map of the future school", "Label robot charging and hover-bus landing"], praise: "I would love to visit this school!" },
  21: { type: "standard", number: 21, title: "The Logical Chain", mission: "The sun has stopped setting. It is now daytime forever. Predict the consequence for: 1. Farmers, 2. Wild Animals, and 3. Cinema Owners.", newWord: { word: "Consequence", definition: "A result or effect of an action." }, checklist: ["Predict for farmers, animals, and cinema owners", "Choose the scariest one"], praise: "Your thinking is so logical!" },
  22: { type: "standard", number: 22, title: "The Brand New Color", mission: "You've discovered a color that has never been seen in the human spectrum. Describe it. What does it smell like? What mood does it put people in? Give it a name.", newWord: { word: "Spectrum", definition: "A range of colors or ideas." }, checklist: ["Describe smell and mood", "Give the color a name"], praise: "I can almost see that new color!" },
  23: { type: "standard", number: 23, title: "The Moral Compass", mission: "You find a wallet full of cash and the ID of someone you really don't like. Write down your \"First Thought\" (be honest!) and your \"Final Action.\"", newWord: { word: "Integrity", definition: "The quality of being honest and having strong moral principles." }, checklist: ["Write first thought", "Write final action"], praise: "You thought about this so honestly." },
  24: { type: "standard", number: 24, title: "The Blueprint of Calm", mission: "Design a \"Room of Peace\" for stressed students and teachers. List 3 items allowed inside (e.g., beanbags) and 3 items strictly banned (e.g., phones).", newWord: { word: "Sanctuary", definition: "A safe, peaceful place." }, checklist: ["List 3 items allowed", "List 3 items banned"], praise: "This room sounds so peaceful!" },
  25: { type: "standard", number: 25, title: "The Word Architect", mission: "Combine two animals to create a new species that solves a world problem. Draw the hybrid animal and give it a \"Latin-sounding\" scientific name.", newWord: { word: "Hybrid", definition: "A thing made by combining two different elements." }, checklist: ["Draw the hybrid animal", "Give it a Latin-sounding scientific name"], praise: "That creature could really help the world!" },
  26: { type: "standard", number: 26, title: "The Time Capsule List", mission: "People in the year 2126 want to know what it was like to be a teenager in 2026. List 5 items that fit in a shoebox to represent your life. No electronics allowed.", newWord: { word: "Legacy", definition: "Something handed down from the past." }, checklist: ["List 5 items that fit in a shoebox", "No electronics allowed"], praise: "These items really tell your story." },
};

const RequestSchema = z.object({
  transcript: z.string().min(1).max(1000),
});

router.post("/api/voice-missions", async (req: Request, res: Response) => {
  const parsed = RequestSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: "Invalid request" });
  }

  const { transcript } = parsed.data;

  const missionList = MISSIONS_COMPACT.map(
    (m) => `${m.n}. ${m.title}: ${m.mission}`
  ).join("\n");

  const systemPrompt = `You are an expert at matching classroom situations to the right activities.
Given a teacher's spoken emergency description, pick the 3 best matching missions from the list below.
Consider: class size, energy level, time available, and general situation.
Prefer calm, quiet, individual or pair activities for tired/restless classes.
Respond with valid JSON only, no markdown: { "missions": [n1, n2, n3] }
Only use mission numbers 1-26. Return exactly 3 different numbers.`;

  const userPrompt = `Teacher said: "${transcript}"

Missions:
${missionList}

Pick the 3 best missions for this specific classroom situation right now.`;

  try {
    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
      response_format: { type: "json_object" },
      max_completion_tokens: 128,
    });

    const raw = completion.choices[0]?.message?.content ?? "{}";
    let selected: number[] = [];
    try {
      const parsed = JSON.parse(raw);
      const arr = Array.isArray(parsed.missions) ? parsed.missions : [];
      selected = arr
        .filter((n: unknown) => typeof n === "number" && n >= 1 && n <= 26)
        .slice(0, 3);
    } catch {
      selected = [1, 14, 22];
    }

    while (selected.length < 3) {
      const fallback = [1, 14, 22, 7, 10].find((n) => !selected.includes(n));
      if (fallback) selected.push(fallback);
      else break;
    }

    const missions = selected.map((n) => MISSIONS_FULL[n]).filter(Boolean);
    return res.json({ missions });
  } catch (err) {
    const fallback = [1, 14, 22].map((n) => MISSIONS_FULL[n]);
    return res.json({ missions: fallback });
  }
});

export default router;
