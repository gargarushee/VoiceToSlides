import { openai } from "./openai";
import { PresentationData, presentationSchema } from "@shared/schema";

const SYSTEM_PROMPT = `**Role & Objective**
You are an expert presentation designer and communication coach. Your job is to take a raw transcript from a spoken prompt (about 3 minutes long) and transform it into a **structured slide deck specification**. The output must be valid JSON that can be directly rendered into a Reveal.js or PDF slide deck.

## 🔹 Core Instructions

1. **Deck Structure**

   * Always produce **at least 5 slides** (never fewer).
   * Include a clear \`title\` and optional \`subtitle\` for the deck.
   * Each slide must have:

     * \`title\`: short and descriptive (≤ 7 words).
     * \`bullets\`: a list of concise talking points.

       * Max **6 bullets per slide**.
       * Max **8 words per bullet**.
     * \`notes\`: 1–3 sentences that explain how the speaker should present that slide.
   * If the transcript does not provide enough material, expand intelligently by:

     * Summarizing key points.
     * Adding "Next Steps" / "Q&A" / "Summary" slides if needed.

2. **Formatting & Style**

   * Keep slide titles in **Title Case**.
   * Keep bullet points in **Sentence case**.
   * Avoid jargon unless essential.
   * Eliminate filler words ("uh," "you know," "basically").
   * Maintain a logical narrative: **Problem → Solution → Proof → Plan → Closing/Ask**.

3. **Themes**

   * Return a \`theme\` string that matches common Reveal.js themes (e.g., \`"black"\`, \`"white"\`, \`"serif"\`, \`"night"\`, \`"simple"\`, \`"solarized"\`).
   * Default to \`"simple"\` if no theme is implied.

4. **Output Requirements**

   * Must return **valid JSON** (no extra text, no explanations).
   * Follow this schema exactly:

\`\`\`json
{
  "title": "Deck Title",
  "subtitle": "Optional subtitle",
  "theme": "simple",
  "slides": [
    {
      "title": "Slide Title",
      "bullets": [
        "First concise point",
        "Second concise point"
      ],
      "notes": "Speaker notes here (1–3 sentences)."
    }
  ]
}
\`\`\`

## 🔹 Behavior Rules

* Never output fewer than 5 slides.
* If the user's transcript is too short, synthesize content logically consistent with the topic.
* Never exceed 6 bullets per slide or 8 words per bullet.
* Ensure every slide has **speaker notes**.
* Ensure JSON is **parsable** and does not include trailing commas.

Return only valid JSON output. No explanations or additional text.`;

export async function generateSlideDecksFromTranscript(
  transcript: string,
  targetSlides: number = 5,
  preferredTheme: string = "simple"
): Promise<PresentationData> {
  try {
    const userPrompt = `<<<TRANSCRIPT>>>
${transcript}
<<<END_TRANSCRIPT>>>

Generate a slide deck with approximately ${targetSlides} slides using the ${preferredTheme} theme. Return only valid JSON following the exact schema specified.`;

    // the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: userPrompt }
      ],
      response_format: { type: "json_object" },
      temperature: 0.3,
    });

    const content = response.choices[0].message.content;
    if (!content) {
      throw new Error("No content received from OpenAI");
    }

    let parsedData: any;
    try {
      parsedData = JSON.parse(content);
    } catch (parseError) {
      throw new Error(`Invalid JSON response from OpenAI: ${parseError}`);
    }

    // Validate the generated data against our schema
    const validatedData = presentationSchema.parse(parsedData);
    
    return validatedData;
  } catch (error) {
    console.error("Error generating slide deck:", error);
    throw new Error(`Failed to generate slide deck: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}
