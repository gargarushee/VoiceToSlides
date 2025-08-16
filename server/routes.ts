import { Router } from "express";
import { z } from "zod";
import { createServer } from "http";
import { storage } from "./storage";
import { AnalyticsService } from "./services/analyticsService";
import { SlackService } from "./services/slackService";
import { 
  insertSentimentSchema, 
  insertRecognitionSchema, 
  insertSurveySchema,
  insertSurveyResponseSchema,
  insertMilestoneSchema,
  insertAlertConfigSchema,
  slackEventSchema 
} from "@shared/schema";

const router = Router();
const analyticsService = new AnalyticsService();
const slackService = new SlackService();

// Helper function for error handling
const asyncHandler = (fn: Function) => (req: any, res: any, next: any) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

// Analytics endpoints
router.get('/api/analytics/metrics', asyncHandler(async (req: any, res: any) => {
  const department = req.query.department as string;
  const period = req.query.period as 'daily' | 'weekly' | 'monthly' | 'quarterly' || 'weekly';
  
  const metrics = await analyticsService.calculateEngagementMetrics(department, period);
  res.json(metrics);
}));

router.get('/api/analytics/trends', asyncHandler(async (req: any, res: any) => {
  const department = req.query.department as string;
  const days = parseInt(req.query.days as string) || 30;
  
  const trends = await storage.getSentimentTrends(department, days);
  res.json(trends);
}));

router.get('/api/analytics/keywords', asyncHandler(async (req: any, res: any) => {
  const startDate = req.query.startDate ? new Date(req.query.startDate as string) : undefined;
  const endDate = req.query.endDate ? new Date(req.query.endDate as string) : undefined;
  
  const keywords = await storage.getKeywordAnalysis(startDate, endDate);
  res.json(keywords);
}));

router.get('/api/analytics/department-comparison', asyncHandler(async (req: any, res: any) => {
  const comparison = await storage.getDepartmentComparison();
  res.json(comparison);
}));

router.get('/api/analytics/burnout-alerts', asyncHandler(async (req: any, res: any) => {
  const department = req.query.department as string;
  const alerts = await analyticsService.detectBurnoutSignals(undefined, department);
  res.json(alerts);
}));

// User endpoints
router.get('/api/users', asyncHandler(async (req: any, res: any) => {
  const department = req.query.department as string;
  const users = department 
    ? await storage.getUsersByDepartment(department)
    : await storage.getUsers();
  res.json(users);
}));

router.get('/api/users/:id', asyncHandler(async (req: any, res: any) => {
  const id = parseInt(req.params.id);
  const user = await storage.getUserById(id);
  
  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }
  
  res.json(user);
}));

router.put('/api/users/:id', asyncHandler(async (req: any, res: any) => {
  const id = parseInt(req.params.id);
  const updates = req.body;
  
  try {
    const user = await storage.updateUser(id, updates);
    res.json(user);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
}));

// Sentiment endpoints
router.post('/api/sentiment', asyncHandler(async (req: any, res: any) => {
  const validatedData = insertSentimentSchema.parse(req.body);
  const entry = await storage.createSentimentEntry(validatedData);
  res.json(entry);
}));

router.get('/api/sentiment', asyncHandler(async (req: any, res: any) => {
  const userId = req.query.userId ? parseInt(req.query.userId as string) : undefined;
  const startDate = req.query.startDate ? new Date(req.query.startDate as string) : undefined;
  const endDate = req.query.endDate ? new Date(req.query.endDate as string) : undefined;
  
  const entries = await storage.getSentimentEntries(userId, startDate, endDate);
  res.json(entries);
}));

// Recognition endpoints
router.post('/api/recognition', asyncHandler(async (req: any, res: any) => {
  const validatedData = insertRecognitionSchema.parse(req.body);
  const entry = await storage.createRecognitionEntry(validatedData);
  res.json(entry);
}));

router.get('/api/recognition', asyncHandler(async (req: any, res: any) => {
  const userId = req.query.userId ? parseInt(req.query.userId as string) : undefined;
  const startDate = req.query.startDate ? new Date(req.query.startDate as string) : undefined;
  const endDate = req.query.endDate ? new Date(req.query.endDate as string) : undefined;
  
  const entries = await storage.getRecognitionEntries(userId, startDate, endDate);
  res.json(entries);
}));

router.get('/api/recognition/stats/:userId', asyncHandler(async (req: any, res: any) => {
  const userId = parseInt(req.params.userId);
  const stats = await storage.getRecognitionStats(userId);
  res.json(stats);
}));

// Survey endpoints
router.post('/api/surveys', asyncHandler(async (req: any, res: any) => {
  const validatedData = insertSurveySchema.parse(req.body);
  const survey = await storage.createSurvey(validatedData);
  res.json(survey);
}));

router.get('/api/surveys', asyncHandler(async (req: any, res: any) => {
  const isActive = req.query.active === 'true' ? true : req.query.active === 'false' ? false : undefined;
  const surveys = await storage.getSurveys(isActive);
  res.json(surveys);
}));

router.get('/api/surveys/:id', asyncHandler(async (req: any, res: any) => {
  const id = parseInt(req.params.id);
  const survey = await storage.getSurveyById(id);
  
  if (!survey) {
    return res.status(404).json({ error: 'Survey not found' });
  }
  
  res.json(survey);
}));

router.put('/api/surveys/:id', asyncHandler(async (req: any, res: any) => {
  const id = parseInt(req.params.id);
  const updates = req.body;
  
  try {
    const survey = await storage.updateSurvey(id, updates);
    res.json(survey);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
}));

router.post('/api/surveys/:id/responses', asyncHandler(async (req: any, res: any) => {
  const surveyId = parseInt(req.params.id);
  const responseData = { ...req.body, surveyId };
  
  const validatedData = insertSurveyResponseSchema.parse(responseData);
  const response = await storage.createSurveyResponse(validatedData);
  res.json(response);
}));

router.get('/api/surveys/:id/responses', asyncHandler(async (req: any, res: any) => {
  const surveyId = parseInt(req.params.id);
  const responses = await storage.getSurveyResponses(surveyId);
  res.json(responses);
}));

// Milestone endpoints
router.post('/api/milestones', asyncHandler(async (req: any, res: any) => {
  const validatedData = insertMilestoneSchema.parse(req.body);
  const milestone = await storage.createMilestone(validatedData);
  res.json(milestone);
}));

router.get('/api/milestones', asyncHandler(async (req: any, res: any) => {
  const userId = req.query.userId ? parseInt(req.query.userId as string) : undefined;
  const startDate = req.query.startDate ? new Date(req.query.startDate as string) : undefined;
  const endDate = req.query.endDate ? new Date(req.query.endDate as string) : undefined;
  
  const milestones = await storage.getMilestones(userId, startDate, endDate);
  res.json(milestones);
}));

router.put('/api/milestones/:id', asyncHandler(async (req: any, res: any) => {
  const id = parseInt(req.params.id);
  const updates = req.body;
  
  try {
    const milestone = await storage.updateMilestone(id, updates);
    res.json(milestone);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
}));

// Alert configuration endpoints
router.post('/api/alerts', asyncHandler(async (req: any, res: any) => {
  const validatedData = insertAlertConfigSchema.parse(req.body);
  const alert = await storage.createAlertConfig(validatedData);
  res.json(alert);
}));

router.get('/api/alerts', asyncHandler(async (req: any, res: any) => {
  const alerts = await storage.getAlertConfigs();
  res.json(alerts);
}));

router.put('/api/alerts/:id', asyncHandler(async (req: any, res: any) => {
  const id = parseInt(req.params.id);
  const updates = req.body;
  
  try {
    const alert = await storage.updateAlertConfig(id, updates);
    res.json(alert);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
}));

router.delete('/api/alerts/:id', asyncHandler(async (req: any, res: any) => {
  const id = parseInt(req.params.id);
  await storage.deleteAlertConfig(id);
  res.status(204).send();
}));

// Emoji mapping endpoints
router.get('/api/emoji-mappings', asyncHandler(async (req: any, res: any) => {
  const mappings = await storage.getEmojiMappings();
  res.json(mappings);
}));

router.put('/api/emoji-mappings/:emoji', asyncHandler(async (req: any, res: any) => {
  const emoji = decodeURIComponent(req.params.emoji);
  const { sentiment, category } = req.body;
  
  if (typeof sentiment !== 'number' || typeof category !== 'string') {
    return res.status(400).json({ error: 'Invalid sentiment or category' });
  }
  
  const mapping = await storage.updateEmojiMapping(emoji, sentiment, category);
  res.json(mapping);
}));

// Weekly reports
router.get('/api/reports/weekly', asyncHandler(async (req: any, res: any) => {
  const department = req.query.department as string;
  const limit = req.query.limit ? parseInt(req.query.limit as string) : 10;
  
  const reports = await storage.getWeeklyReports(department, limit);
  res.json(reports);
}));

router.post('/api/reports/weekly/generate', asyncHandler(async (req: any, res: any) => {
  const { department } = req.body;
  
  if (!department) {
    return res.status(400).json({ error: 'Department is required' });
  }
  
  const report = await analyticsService.generateWeeklyReport(department);
  
  // Save the report
  await storage.createWeeklyReport({
    department,
    team: null,
    weekStart: new Date(report.period.start),
    weekEnd: new Date(report.period.end),
    metrics: report.summary,
    insights: report.insights,
    coachingTips: report.coachingTips,
    trendAnalysis: report.trends,
    keyHighlights: report.keyEvents,
    isGenerated: true,
    sentAt: null,
  });
  
  res.json(report);
}));

// Wellness nudges
router.get('/api/wellness/nudges', asyncHandler(async (req: any, res: any) => {
  const nudges = await storage.getPendingWellnessNudges();
  res.json(nudges);
}));

router.put('/api/wellness/nudges/:id/sent', asyncHandler(async (req: any, res: any) => {
  const id = parseInt(req.params.id);
  await storage.markNudgeAsSent(id);
  res.status(204).send();
}));

// Integration endpoints
router.get('/api/integrations', asyncHandler(async (req: any, res: any) => {
  const type = req.query.type as string;
  const integrations = await storage.getIntegrations(type);
  res.json(integrations);
}));

router.post('/api/integrations', asyncHandler(async (req: any, res: any) => {
  const { type, name, config, settings } = req.body;
  
  const integration = await storage.createIntegration({
    type,
    name,
    config,
    settings,
    isActive: true,
    lastSync: null,
    syncErrors: null,
  });
  
  res.json(integration);
}));

router.put('/api/integrations/:id', asyncHandler(async (req: any, res: any) => {
  const id = parseInt(req.params.id);
  const updates = req.body;
  
  try {
    const integration = await storage.updateIntegration(id, updates);
    res.json(integration);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
}));

// Slack webhook endpoints
router.post('/api/slack/events', asyncHandler(async (req: any, res: any) => {
  // Slack URL verification
  if (req.body.type === 'url_verification') {
    return res.json({ challenge: req.body.challenge });
  }
  
  // Process Slack events
  if (req.body.event) {
    try {
      const event = slackEventSchema.parse(req.body.event);
      await slackService.processSlackMessage(event);
    } catch (error) {
      console.error('Error processing Slack event:', error);
    }
  }
  
  res.status(200).json({ status: 'ok' });
}));

router.post('/api/slack/survey/:surveyId', asyncHandler(async (req: any, res: any) => {
  const surveyId = parseInt(req.params.surveyId);
  const { channelId } = req.body;
  
  await slackService.sendPulseSurvey(channelId, surveyId);
  res.json({ success: true });
}));

router.post('/api/slack/digest', asyncHandler(async (req: any, res: any) => {
  const { department } = req.body;
  
  const digest = await slackService.generateWeeklyDigest(department);
  res.json(digest);
}));

// Workload tracking
router.get('/api/workload', asyncHandler(async (req: any, res: any) => {
  const userId = req.query.userId ? parseInt(req.query.userId as string) : undefined;
  const startDate = req.query.startDate ? new Date(req.query.startDate as string) : undefined;
  const endDate = req.query.endDate ? new Date(req.query.endDate as string) : undefined;
  
  const entries = await storage.getWorkloadEntries(userId, startDate, endDate);
  res.json(entries);
}));

router.post('/api/workload', asyncHandler(async (req: any, res: any) => {
  const entry = await storage.createWorkloadEntry(req.body);
  res.json(entry);
}));

// Company configuration
router.get('/api/config', asyncHandler(async (req: any, res: any) => {
  const config = await storage.getCompanyConfig();
  res.json(config || {
    id: 1,
    companyName: 'Your Company',
    primaryColor: '#6366f1',
    secondaryColor: '#8b5cf6',
    logo: null,
    timezone: 'UTC',
    workingHours: {},
    reportTemplate: {},
    features: {},
  });
}));

router.put('/api/config', asyncHandler(async (req: any, res: any) => {
  const config = await storage.updateCompanyConfig(req.body);
  res.json(config);
}));

// Dashboard data endpoint (aggregated data for main dashboard)
router.get('/api/dashboard', asyncHandler(async (req: any, res: any) => {
  const department = req.query.department as string;
  
  const [
    metrics,
    burnoutAlerts,
    recentMilestones,
    recentRecognition,
    activeSurveys,
  ] = await Promise.all([
    analyticsService.calculateEngagementMetrics(department, 'weekly'),
    analyticsService.detectBurnoutSignals(undefined, department),
    storage.getMilestones(undefined, new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)),
    storage.getRecognitionEntries(undefined, new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)),
    storage.getSurveys(true),
  ]);
  
  res.json({
    metrics,
    alerts: {
      burnout: burnoutAlerts.length,
      milestones: recentMilestones.filter(m => !m.isNotified).length,
    },
    activity: {
      milestones: recentMilestones.slice(0, 5),
      recognition: recentRecognition.slice(0, 5),
    },
    surveys: activeSurveys.slice(0, 3),
  });
}));

// AI-powered endpoints
router.post('/api/ai/analyze-message', asyncHandler(async (req: any, res: any) => {
  const { message, language } = req.body;
  
  if (!message) {
    return res.status(400).json({ error: 'Message is required' });
  }
  
  const analysis = await slackService.analyzeSentiment(message, language);
  res.json(analysis);
}));

router.post('/api/ai/coaching-tips', asyncHandler(async (req: any, res: any) => {
  const { department, metrics } = req.body;
  
  // This would generate coaching tips based on current metrics
  const tips = [
    { category: 'Communication', tip: 'Schedule regular one-on-ones with team members', priority: 'high' },
    { category: 'Recognition', tip: 'Implement peer recognition program', priority: 'medium' },
    { category: 'Wellness', tip: 'Monitor team workload distribution', priority: 'high' },
  ];
  
  res.json(tips);
}));

// Health check endpoint
router.get('/api/health', (req: any, res: any) => {
  res.json({ 
    status: 'ok', 
    timestamp: new Date().toISOString(),
    services: {
      storage: 'connected',
      openai: process.env.OPENAI_API_KEY ? 'configured' : 'missing',
    }
  });
});

// Error handling middleware
router.use((error: any, req: any, res: any, next: any) => {
  console.error('API Error:', error);
  
  if (error.name === 'ZodError') {
    return res.status(400).json({
      error: 'Validation failed',
      details: error.errors,
    });
  }
  
  res.status(500).json({
    error: 'Internal server error',
    message: error.message,
  });
});

export function registerRoutes(app: any) {
  app.use(router);
  
  // Return the HTTP server (needed for server/index.ts)
  return createServer(app);
}

export default router;