import { storage } from '../storage';
import type { SlackEvent } from '@/shared/schema';
import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export class SlackService {
  private emojiMappings = new Map<string, { sentiment: number; category: string }>();

  constructor() {
    this.initializeEmojiMappings();
  }

  private async initializeEmojiMappings() {
    const mappings = await storage.getEmojiMappings();
    mappings.forEach(mapping => {
      this.emojiMappings.set(mapping.emoji, {
        sentiment: parseFloat(mapping.sentiment),
        category: mapping.category || 'neutral'
      });
    });
  }

  async analyzeSentiment(message: string, language = 'en'): Promise<{
    sentiment: number;
    confidence: number;
    keywords: Array<{ word: string; sentiment: number }>;
    emotions: Record<string, number>;
    toxicityScore: number;
  }> {
    if (!process.env.OPENAI_API_KEY) {
      // Fallback analysis without OpenAI
      return this.fallbackSentimentAnalysis(message);
    }

    try {
      const prompt = `Analyze the sentiment and content of this message. Return detailed analysis as JSON:

Message: "${message}"
Language: ${language}

Provide analysis with:
1. sentiment: number from -1.0 (very negative) to 1.0 (very positive)
2. confidence: number from 0.0 to 1.0
3. keywords: array of {word, sentiment} pairs for key terms
4. emotions: object with joy, anger, sadness, fear, surprise percentages
5. toxicityScore: number from 0.0 to 1.0 (0 = not toxic, 1 = very toxic)

Return only valid JSON.`;

      const response = await openai.chat.completions.create({
        model: 'gpt-4o', // the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
        messages: [{ role: 'user', content: prompt }],
        response_format: { type: 'json_object' },
        temperature: 0.3,
      });

      const analysis = JSON.parse(response.choices[0].message.content || '{}');
      
      return {
        sentiment: Math.max(-1, Math.min(1, analysis.sentiment || 0)),
        confidence: Math.max(0, Math.min(1, analysis.confidence || 0.5)),
        keywords: analysis.keywords || [],
        emotions: analysis.emotions || { joy: 0, anger: 0, sadness: 0, fear: 0, surprise: 0 },
        toxicityScore: Math.max(0, Math.min(1, analysis.toxicityScore || 0)),
      };
    } catch (error) {
      console.error('Error analyzing sentiment with OpenAI:', error);
      return this.fallbackSentimentAnalysis(message);
    }
  }

  private fallbackSentimentAnalysis(message: string): {
    sentiment: number;
    confidence: number;
    keywords: Array<{ word: string; sentiment: number }>;
    emotions: Record<string, number>;
    toxicityScore: number;
  } {
    // Simple keyword-based sentiment analysis
    const positiveWords = ['good', 'great', 'awesome', 'amazing', 'love', 'excellent', 'perfect', 'wonderful', 'fantastic', 'happy'];
    const negativeWords = ['bad', 'terrible', 'awful', 'hate', 'horrible', 'sucks', 'worst', 'frustrated', 'angry', 'sad'];
    const toxicWords = ['stupid', 'idiot', 'hate', 'kill', 'die', 'shut up'];

    const words = message.toLowerCase().split(/\s+/);
    let sentiment = 0;
    let positiveCount = 0;
    let negativeCount = 0;
    let toxicCount = 0;

    const keywords: Array<{ word: string; sentiment: number }> = [];

    words.forEach(word => {
      if (positiveWords.includes(word)) {
        sentiment += 0.5;
        positiveCount++;
        keywords.push({ word, sentiment: 0.7 });
      } else if (negativeWords.includes(word)) {
        sentiment -= 0.5;
        negativeCount++;
        keywords.push({ word, sentiment: -0.7 });
      } else if (toxicWords.includes(word)) {
        toxicCount++;
        keywords.push({ word, sentiment: -0.9 });
      }
    });

    const totalSentimentWords = positiveCount + negativeCount;
    const normalizedSentiment = totalSentimentWords > 0 ? sentiment / totalSentimentWords : 0;
    const confidence = Math.min(0.8, totalSentimentWords * 0.2);

    return {
      sentiment: Math.max(-1, Math.min(1, normalizedSentiment)),
      confidence: Math.max(0.3, confidence),
      keywords: keywords.slice(0, 5),
      emotions: {
        joy: positiveCount > negativeCount ? 0.6 : 0.2,
        anger: negativeCount > positiveCount ? 0.5 : 0.1,
        sadness: negativeCount > 0 ? 0.3 : 0.1,
        fear: toxicCount > 0 ? 0.4 : 0.1,
        surprise: 0.1,
      },
      toxicityScore: Math.min(1, toxicCount * 0.3),
    };
  }

  async processSlackMessage(event: SlackEvent): Promise<void> {
    try {
      // Find or create user
      let user = await storage.getUserBySlackId(event.user);
      if (!user) {
        // In production, you'd get user info from Slack API
        user = await storage.createUser({
          slackUserId: event.user,
          email: `${event.user}@company.com`,
          name: `User ${event.user}`,
          department: 'Unknown',
          team: null,
          role: null,
          managerId: null,
          timezone: 'UTC',
          isActive: true,
        });
      }

      // Analyze sentiment
      const analysis = await this.analyzeSentiment(event.text);

      // Create sentiment entry
      await storage.createSentimentEntry({
        userId: user.id,
        message: event.text,
        sentiment: analysis.sentiment.toString(),
        confidence: analysis.confidence.toString(),
        source: 'slack',
        channel: event.channel,
        keywords: analysis.keywords,
        emotions: analysis.emotions,
        toxicityScore: analysis.toxicityScore.toString(),
        language: 'en',
      });

      // Process reactions for recognition
      if (event.reactions) {
        for (const reaction of event.reactions) {
          const mapping = this.emojiMappings.get(reaction.name);
          if (mapping && mapping.sentiment > 0.5) {
            // Create recognition entries for positive reactions
            for (const reactorUserId of reaction.users) {
              if (reactorUserId !== event.user) {
                const reactor = await storage.getUserBySlackId(reactorUserId);
                if (reactor) {
                  await storage.createRecognitionEntry({
                    fromUserId: reactor.id,
                    toUserId: user.id,
                    emoji: reaction.name,
                    message: event.text,
                    channel: event.channel,
                    sentiment: mapping.sentiment.toString(),
                  });
                }
              }
            }
          }
        }
      }

      // Detect milestones
      await this.detectMilestones(event, user.id);

      // Check for burnout signals
      if (analysis.toxicityScore > 0.7 || analysis.sentiment < -0.7) {
        await this.createWellnessNudge(user.id, 'workload_warning', 
          'We noticed some stress indicators in your recent messages. Would you like to talk?');
      }

    } catch (error) {
      console.error('Error processing Slack message:', error);
    }
  }

  private async detectMilestones(event: SlackEvent, userId: number): Promise<void> {
    const milestoneKeywords = {
      launch: ['launched', 'launch', 'release', 'deployed', 'live'],
      shipped: ['shipped', 'delivered', 'completed', 'finished'],
      achievement: ['achieved', 'accomplished', 'success', 'won', 'award'],
    };

    const message = event.text.toLowerCase();

    for (const [type, keywords] of Object.entries(milestoneKeywords)) {
      if (keywords.some(keyword => message.includes(keyword))) {
        await storage.createMilestone({
          userId,
          type,
          description: event.text.substring(0, 200),
          keywords: keywords.filter(k => message.includes(k)).map(k => ({ word: k, sentiment: 0.8 })),
          channel: event.channel,
          teamId: null,
          impact: 'medium',
          isNotified: false,
          notifiedAt: null,
        });
        break;
      }
    }
  }

  private async createWellnessNudge(userId: number, type: string, message: string): Promise<void> {
    await storage.createWellnessNudge({
      userId,
      type,
      message,
      priority: 'medium',
      triggerCondition: { source: 'sentiment_analysis', trigger: 'negative_sentiment' },
      isSent: false,
      isRead: false,
      scheduledFor: new Date(Date.now() + 60 * 60 * 1000), // 1 hour delay
      sentAt: null,
      readAt: null,
    });
  }

  async sendPulseSurvey(channelId: string, surveyId: number): Promise<void> {
    // In production, this would send to Slack API
    console.log(`Sending pulse survey ${surveyId} to channel ${channelId}`);
    
    const survey = await storage.getSurveyById(surveyId);
    if (!survey) {
      throw new Error('Survey not found');
    }

    // Mock sending survey - in production you'd use Slack Bot API
    // This would create interactive blocks with survey questions
  }

  async sendWellnessNudge(userId: number, message: string): Promise<void> {
    // In production, this would send a DM via Slack API
    console.log(`Sending wellness nudge to user ${userId}: ${message}`);
    
    const user = await storage.getUserById(userId);
    if (user && user.slackUserId) {
      // Mock sending DM - in production you'd use Slack Bot API
      console.log(`DM sent to ${user.slackUserId}: ${message}`);
    }
  }

  async notifyMilestone(milestoneId: number): Promise<void> {
    const milestone = await storage.getMilestones();
    const target = milestone.find(m => m.id === milestoneId);
    
    if (!target) return;

    const user = await storage.getUserById(target.userId);
    if (!user) return;

    // In production, notify manager and team
    console.log(`Milestone achieved by ${user.name}: ${target.description}`);
    
    await storage.updateMilestone(milestoneId, {
      isNotified: true,
      notifiedAt: new Date(),
    });
  }

  async generateWeeklyDigest(department: string): Promise<{
    subject: string;
    content: string;
    recipients: string[];
  }> {
    // Get managers in department
    const users = await storage.getUsersByDepartment(department);
    const managers = users.filter(user => user.role?.toLowerCase().includes('manager') || user.role?.toLowerCase().includes('lead'));

    // Generate digest content
    const startOfWeek = new Date();
    startOfWeek.setDate(startOfWeek.getDate() - 7);

    const sentimentEntries = await storage.getSentimentEntries(undefined, startOfWeek);
    const recognitionEntries = await storage.getRecognitionEntries(undefined, startOfWeek);
    const milestones = await storage.getMilestones(undefined, startOfWeek);

    const avgSentiment = sentimentEntries.length > 0 
      ? sentimentEntries.reduce((sum, entry) => sum + parseFloat(entry.sentiment), 0) / sentimentEntries.length
      : 0;

    const subject = `Weekly ${department} Team Engagement Digest`;
    const content = `
# Weekly Team Engagement Report - ${department}

## Summary
- **Average Sentiment**: ${avgSentiment.toFixed(2)} (${avgSentiment > 0 ? 'Positive' : 'Needs Attention'})
- **Recognition Given**: ${recognitionEntries.length} instances
- **Milestones Achieved**: ${milestones.length}

## Key Highlights
${milestones.slice(0, 3).map(m => `- ${m.description}`).join('\n')}

## Recognition Leaders
${recognitionEntries.slice(0, 5).map(r => `- Recognition from team members`).join('\n')}

## Recommendations
- Continue fostering positive team culture
- Address any sentiment concerns proactively
- Celebrate recent achievements

---
Generated by Employee Engagement Pulse System
    `.trim();

    return {
      subject,
      content,
      recipients: managers.map(m => m.email),
    };
  }
}