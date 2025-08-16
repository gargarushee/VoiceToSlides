import { storage } from '../storage';
import type { AnalyticsMetrics, WeeklyReportData } from '@/shared/schema';
import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export class AnalyticsService {
  async calculateEngagementMetrics(
    department?: string, 
    period: 'daily' | 'weekly' | 'monthly' | 'quarterly' = 'weekly'
  ): Promise<AnalyticsMetrics> {
    const now = new Date();
    let startDate: Date;
    
    switch (period) {
      case 'daily':
        startDate = new Date(now.getTime() - 24 * 60 * 60 * 1000);
        break;
      case 'weekly':
        startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        break;
      case 'monthly':
        startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        break;
      case 'quarterly':
        startDate = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
        break;
    }

    // Get sentiment data
    const sentimentTrend = await storage.getSentimentTrends(department, 
      period === 'daily' ? 1 : 
      period === 'weekly' ? 7 : 
      period === 'monthly' ? 30 : 90
    );

    const avgSentiment = sentimentTrend.length > 0 
      ? sentimentTrend.reduce((sum, item) => sum + item.sentiment, 0) / sentimentTrend.length
      : 0;

    // Get recognition data
    const recognitionEntries = await storage.getRecognitionEntries(undefined, startDate, now);
    const recognitionCount = recognitionEntries.length;

    // Get keyword analysis
    const topKeywords = await storage.getKeywordAnalysis(startDate, now);

    // Get department comparison
    const departmentComparison = await storage.getDepartmentComparison();

    // Get engagement scores
    const engagementScores = await storage.getEngagementScores(department);
    const avgEngagement = engagementScores.length > 0 
      ? engagementScores.reduce((sum, item) => sum + item.score, 0) / engagementScores.length 
      : 0;

    // Get burnout scores
    const burnoutScores = await storage.getBurnoutScores(department);
    const avgBurnout = burnoutScores.length > 0 
      ? burnoutScores.reduce((sum, item) => sum + item.score, 0) / burnoutScores.length 
      : 0;

    // Calculate survey response rate
    const surveys = await storage.getSurveys(true);
    const responseRate = surveys.length > 0 ? 0.75 : 0; // Mock response rate

    // Get milestones
    const milestones = await storage.getMilestones(undefined, startDate, now);
    const milestoneGroups = milestones.reduce((acc, milestone) => {
      acc[milestone.type] = (acc[milestone.type] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const milestoneData = Object.entries(milestoneGroups).map(([type, count]) => ({
      type,
      count,
      recent: milestones
        .filter(m => m.type === type)
        .slice(0, 3)
        .map(m => m.description)
    }));

    // Mock alert data
    const alerts = [
      { type: 'burnout', severity: 'medium', count: 3, trend: 'stable' as const },
      { type: 'low_sentiment', severity: 'low', count: 1, trend: 'decreasing' as const },
      { type: 'milestone', severity: 'low', count: 5, trend: 'increasing' as const },
    ];

    return {
      period,
      department,
      team: undefined,
      avgSentiment,
      sentimentTrend,
      recognitionCount,
      burnoutScore: avgBurnout,
      engagementScore: avgEngagement,
      workloadScore: 65, // Mock workload score
      responseRate,
      topKeywords: topKeywords.slice(0, 10),
      departmentComparison,
      milestones: milestoneData,
      alerts,
    };
  }

  async generateWeeklyReport(department: string): Promise<WeeklyReportData> {
    const weekStart = new Date();
    weekStart.setDate(weekStart.getDate() - 7);
    const weekEnd = new Date();

    const metrics = await this.calculateEngagementMetrics(department, 'weekly');
    const previousMetrics = await this.calculateEngagementMetrics(department, 'weekly');

    // Calculate trends (mock for now)
    const trends = {
      sentimentChange: Math.random() * 0.4 - 0.2, // -0.2 to +0.2
      engagementChange: Math.random() * 20 - 10, // -10 to +10
      recognitionChange: Math.random() * 10 - 5, // -5 to +5
    };

    // Generate insights using AI
    const insights = await this.generateInsights(metrics, trends);
    const coachingTips = await this.generateCoachingTips(metrics, trends);

    // Mock key events and team spotlight
    const keyEvents = [
      { type: 'milestone', description: 'Product launch completed', impact: 'high' },
      { type: 'concern', description: 'Increased burnout signals in backend team', impact: 'medium' },
    ];

    const teamSpotlight = [
      { member: 'Alice Johnson', achievement: 'Led successful feature deployment' },
      { member: 'Bob Smith', achievement: 'Mentored 3 junior developers this week' },
    ];

    return {
      department,
      period: {
        start: weekStart.toISOString(),
        end: weekEnd.toISOString(),
      },
      summary: {
        engagement: metrics.engagementScore,
        sentiment: metrics.avgSentiment,
        burnout: metrics.burnoutScore,
        recognition: metrics.recognitionCount,
      },
      trends,
      insights,
      coachingTips,
      keyEvents,
      teamSpotlight,
    };
  }

  private async generateInsights(metrics: AnalyticsMetrics, trends: any): Promise<string[]> {
    if (!process.env.OPENAI_API_KEY) {
      return [
        `Team sentiment is ${metrics.avgSentiment > 0 ? 'positive' : 'needs attention'} with an average score of ${metrics.avgSentiment.toFixed(2)}`,
        `Recognition activity is ${metrics.recognitionCount > 10 ? 'healthy' : 'low'} with ${metrics.recognitionCount} instances this period`,
        `Engagement levels are ${metrics.engagementScore > 70 ? 'strong' : 'concerning'} at ${metrics.engagementScore.toFixed(0)}%`,
      ];
    }

    try {
      const prompt = `Analyze the following team engagement metrics and generate 3-5 key insights:

Sentiment: ${metrics.avgSentiment.toFixed(2)} (scale: -1 to 1)
Engagement: ${metrics.engagementScore.toFixed(0)}%
Burnout Score: ${metrics.burnoutScore.toFixed(0)}%
Recognition Count: ${metrics.recognitionCount}
Top Keywords: ${metrics.topKeywords.slice(0, 5).map(k => k.word).join(', ')}

Sentiment Trend: ${trends.sentimentChange > 0 ? 'improving' : 'declining'}
Engagement Trend: ${trends.engagementChange > 0 ? 'improving' : 'declining'}

Generate actionable insights that would be valuable for a manager. Return as a JSON array of strings.`;

      const response = await openai.chat.completions.create({
        model: 'gpt-4o', // the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
        messages: [{ role: 'user', content: prompt }],
        response_format: { type: 'json_object' },
        temperature: 0.7,
      });

      const result = JSON.parse(response.choices[0].message.content || '{"insights": []}');
      return result.insights || result.data || [];
    } catch (error) {
      console.error('Error generating insights:', error);
      return [
        `Team sentiment shows ${metrics.avgSentiment > 0 ? 'positive' : 'concerning'} trends`,
        `Recognition activity could be improved with ${metrics.recognitionCount} instances`,
        `Overall engagement at ${metrics.engagementScore.toFixed(0)}% requires attention`,
      ];
    }
  }

  private async generateCoachingTips(metrics: AnalyticsMetrics, trends: any): Promise<Array<{ category: string; tip: string; priority: string }>> {
    if (!process.env.OPENAI_API_KEY) {
      return [
        { category: 'Recognition', tip: 'Increase peer-to-peer recognition by implementing a weekly shout-out channel', priority: 'medium' },
        { category: 'Engagement', tip: 'Schedule one-on-ones to understand individual motivation levels', priority: 'high' },
        { category: 'Wellness', tip: 'Monitor workload distribution to prevent burnout', priority: 'medium' },
      ];
    }

    try {
      const prompt = `Based on these team metrics, generate 3-5 specific coaching tips for managers:

Current State:
- Sentiment: ${metrics.avgSentiment.toFixed(2)}
- Engagement: ${metrics.engagementScore.toFixed(0)}%
- Burnout: ${metrics.burnoutScore.toFixed(0)}%
- Recognition: ${metrics.recognitionCount} instances

Trends:
- Sentiment ${trends.sentimentChange > 0 ? 'improving' : 'declining'}
- Engagement ${trends.engagementChange > 0 ? 'improving' : 'declining'}

Generate specific, actionable coaching tips. Return as JSON array with objects containing category, tip, and priority (high/medium/low).`;

      const response = await openai.chat.completions.create({
        model: 'gpt-4o', // the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
        messages: [{ role: 'user', content: prompt }],
        response_format: { type: 'json_object' },
        temperature: 0.7,
      });

      const result = JSON.parse(response.choices[0].message.content || '{"tips": []}');
      return result.tips || result.coaching_tips || [];
    } catch (error) {
      console.error('Error generating coaching tips:', error);
      return [
        { category: 'Communication', tip: 'Schedule regular team check-ins to improve sentiment', priority: 'high' },
        { category: 'Recognition', tip: 'Implement peer recognition program', priority: 'medium' },
        { category: 'Wellness', tip: 'Monitor team workload and stress levels', priority: 'high' },
      ];
    }
  }

  async detectBurnoutSignals(userId?: number, department?: string): Promise<Array<{ userId: number; score: number; indicators: string[] }>> {
    const burnoutScores = await storage.getBurnoutScores(department);
    
    return burnoutScores
      .filter(user => !userId || user.userId === userId)
      .filter(user => user.score > 70) // High burnout threshold
      .map(user => ({
        userId: user.userId,
        score: user.score,
        indicators: [
          'Working late frequently',
          'Decreased sentiment in messages',
          'Missing team meetings',
          'Reduced collaboration activity'
        ].filter(() => Math.random() > 0.5) // Mock indicators
      }));
  }

  async generateMilestoneAlerts(): Promise<Array<{ userId: number; milestone: string; type: string }>> {
    const recentMilestones = await storage.getMilestones(undefined, 
      new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), 
      new Date()
    );

    return recentMilestones
      .filter(milestone => !milestone.isNotified)
      .map(milestone => ({
        userId: milestone.userId,
        milestone: milestone.description,
        type: milestone.type,
      }));
  }
}