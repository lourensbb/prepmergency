import { Router, type IRouter } from "express";
import { GenerateLessonBody } from "@workspace/api-zod";
import { openai } from "@workspace/integrations-openai-ai-server";

const router: IRouter = Router();

router.post("/generate-lesson", async (req, res) => {
  const parsed = GenerateLessonBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request body" });
    return;
  }

  const { ageGroup, energyLevel } = parsed.data;

  const ageDescriptions: Record<string, string> = {
    "10-12": "10-12 year olds (primary/elementary, concrete thinkers, love games and movement)",
    "13-15": "13-15 year olds (early secondary, curious, can handle abstract ideas, benefit from structured tasks)",
    "16-18": "16-18 year olds (senior secondary, capable of critical thinking, appreciate purpose and challenge)",
  };

  const energyDescriptions: Record<string, string> = {
    calm: "calm and settled (they need quiet, focused, or reflective tasks)",
    moderate: "moderate energy (they can handle collaborative group work and some movement)",
    high: "high energy (they need activities that channel their enthusiasm productively with clear structure)",
  };

  const systemPrompt = `You are an expert educator who specializes in emergency lesson planning. 
You create engaging, well-structured classroom activities that require ONLY paper and pens - no technology, no special materials.
Activities must be realistic for a real classroom, maintain teacher control, and keep students genuinely engaged.
Always respond with valid JSON matching the exact schema provided.`;

  const userPrompt = `Create a 30-minute emergency classroom activity for ${ageDescriptions[ageGroup]}.
The class is currently ${energyDescriptions[energyLevel]}.

The activity must:
- Require ONLY paper and pens (absolutely nothing else)
- Be engaging and interactive
- Help the teacher maintain control of the class
- Work for a full class of students
- Be realistic and immediately usable

Respond with a JSON object with this exact structure:
{
  "title": "Activity Title (catchy and memorable)",
  "openingScenario": "A dramatic, engaging opening scenario the teacher reads aloud to hook students. Should create immediate curiosity or urgency. 2-4 sentences.",
  "teacherInstructions": [
    "Step 1: ...",
    "Step 2: ...",
    ...
  ],
  "timingBreakdown": [
    { "duration": "X minutes", "activity": "What happens in this phase" },
    ...
  ],
  "learnerOutput": "A clear statement of what students will have created, written, or produced by the end.",
  "whyItWorks": "A brief explanation of the pedagogical principle behind this activity and why it works for this age and energy level."
}

Requirements:
- teacherInstructions must have 5-8 clear, specific steps
- timingBreakdown must have 3-5 segments that total exactly 30 minutes
- All language must be appropriate for ${ageGroup} year olds`;

  try {
    const response = await openai.chat.completions.create({
      model: "gpt-5.2",
      max_completion_tokens: 8192,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
      response_format: { type: "json_object" },
    });

    const content = response.choices[0]?.message?.content;
    if (!content) {
      res.status(500).json({ error: "No response from AI" });
      return;
    }

    let lessonPlan;
    try {
      lessonPlan = JSON.parse(content);
    } catch {
      req.log.error({ content }, "Failed to parse AI response as JSON");
      res.status(500).json({ error: "Failed to parse AI response" });
      return;
    }

    res.json(lessonPlan);
  } catch (err) {
    req.log.error({ err }, "Error generating lesson");
    res.status(500).json({ error: "Failed to generate lesson" });
  }
});

export default router;
