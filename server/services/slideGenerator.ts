import OpenAI from 'openai';
import { PresentationData, presentationSchema } from '@shared/schema';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export class SlideGeneratorService {
  private getSystemPrompt(includeSpeakerNotes: boolean = true): string {
    return `You are an expert presentation designer. Convert the given transcript into a professional slide deck.

REQUIREMENTS:
- Create at least 5 slides (more if content warrants)
- Each slide max 6 bullets, each bullet max 8 words
${includeSpeakerNotes ? `- Include conversational speaker notes (2-3 sentences per slide, max 100 words)
- Speaker notes should be written in a friendly, conversational tone as if talking to the audience
- Include 1 fun fact, example, or analogy when possible to make the content memorable
- Focus on practical insights and actionable takeaways the speaker can share` : '- Do not include speaker notes'}
- Choose appropriate theme based on content tone
- Structure: Problem/Context → Solution/Approach → Key Points → Conclusion/Next Steps

RESPONSE FORMAT: Valid JSON only, following this schema:
{
  "title": "Main presentation title",
  "subtitle": "Brief subtitle if needed",
  "theme": "simple|black|white|league|beige|night|serif|solarized",
  "slides": [
    {
      "title": "Slide title",
      "bullets": ["Bullet point 1", "Bullet point 2"]${includeSpeakerNotes ? ',\n      "speakerNotes": "Conversational speaker notes with examples or analogies. Keep it friendly and engaging, like you\'re talking to a colleague."' : ''}
    }
  ]
}`;
  }

  async generateSlides(transcript: string, options: { minSlides: number; theme?: string; includeSpeakerNotes?: boolean }): Promise<PresentationData> {
    if (!process.env.OPENAI_API_KEY) {
      throw new Error('OpenAI API key not configured');
    }

    const userPrompt = `Transcript to convert to slides:

"${transcript}"

Requirements:
- Minimum ${options.minSlides} slides
${options.theme ? `- Use theme: ${options.theme}` : '- Choose appropriate theme'}
- Focus on key insights and actionable takeaways
- Make it presentation-ready with clear flow`;

    try {
      const response = await openai.chat.completions.create({
        model: 'gpt-4o',
        messages: [
          { role: 'system', content: this.getSystemPrompt(options.includeSpeakerNotes) },
          { role: 'user', content: userPrompt }
        ],
        temperature: 0.3,
        max_tokens: 2000,
      });

      const content = response.choices[0]?.message?.content;
      if (!content) {
        throw new Error('No response from AI');
      }

      // Parse and validate JSON response
      let presentationData: any;
      try {
        presentationData = JSON.parse(content);
      } catch (parseError) {
        // Try to extract JSON from response if wrapped in other text
        const jsonMatch = content.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          presentationData = JSON.parse(jsonMatch[0]);
        } else {
          throw new Error('Invalid JSON response from AI');
        }
      }

      // Validate against schema
      const validatedData = presentationSchema.parse(presentationData);

      // Ensure minimum slides requirement
      if (validatedData.slides.length < options.minSlides) {
        this.addDefaultSlides(validatedData, options.minSlides, options.includeSpeakerNotes);
      }

      // Apply theme override if specified
      if (options.theme) {
        validatedData.theme = options.theme as any;
      }

      return validatedData;
    } catch (error) {
      console.error('Slide generation error:', error);
      throw new Error('Failed to generate slides');
    }
  }

  private addDefaultSlides(presentation: PresentationData, minSlides: number, includeSpeakerNotes: boolean = true): void {
    const currentCount = presentation.slides.length;
    const needed = minSlides - currentCount;

    const defaultSlides = [
      {
        title: "Key Takeaways",
        bullets: ["Main insights from discussion", "Critical action items", "Important considerations"],
        ...(includeSpeakerNotes && { speakerNotes: "Summarize the most important points from the presentation." })
      },
      {
        title: "Next Steps",
        bullets: ["Immediate actions required", "Timeline for deliverables", "Responsible parties"],
        ...(includeSpeakerNotes && { speakerNotes: "Clearly outline what needs to happen after this presentation." })
      },
      {
        title: "Questions & Discussion", 
        bullets: ["Open floor for questions", "Clarifications needed", "Additional input welcome"],
        ...(includeSpeakerNotes && { speakerNotes: "Encourage audience participation and address any concerns." })
      }
    ];

    for (let i = 0; i < needed && i < defaultSlides.length; i++) {
      presentation.slides.push(defaultSlides[i]);
    }
  }
}