import { sql } from "drizzle-orm";
import { pgTable, text, varchar, jsonb, timestamp, integer, boolean, decimal, serial } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Users/Employees table
export const users = pgTable("users", {
  id: serial('id').primaryKey(),
  slackUserId: text("slack_user_id").unique(),
  email: text("email").notNull().unique(),
  name: text("name").notNull(),
  department: text("department"),
  team: text("team"),
  role: text("role"),
  managerId: integer("manager_id").references(() => users.id),
  timezone: text("timezone").default("UTC"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// Sentiment tracking
export const sentimentEntries = pgTable("sentiment_entries", {
  id: serial('id').primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id),
  message: text("message").notNull(),
  sentiment: decimal("sentiment", { precision: 4, scale: 3 }).notNull(), // -1.0 to 1.0
  confidence: decimal("confidence", { precision: 4, scale: 3 }).notNull(),
  source: text("source").notNull(), // 'slack', 'survey', 'manual'
  channel: text("channel"), // Slack channel
  keywords: jsonb("keywords"), // Extracted keywords
  emotions: jsonb("emotions"), // Joy, anger, sadness, etc.
  toxicityScore: decimal("toxicity_score", { precision: 4, scale: 3 }), // Toxicity detection
  language: text("language").default("en"), // Multi-language support
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// Recognition tracking
export const recognitionEntries = pgTable("recognition_entries", {
  id: serial('id').primaryKey(),
  fromUserId: integer("from_user_id").notNull().references(() => users.id),
  toUserId: integer("to_user_id").notNull().references(() => users.id),
  emoji: text("emoji").notNull(), // 👏, 🙌, 👍, 🎉
  message: text("message"),
  channel: text("channel"),
  sentiment: decimal("sentiment", { precision: 4, scale: 3 }),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// Pulse surveys
export const surveys = pgTable("surveys", {
  id: serial('id').primaryKey(),
  title: text("title").notNull(),
  description: text("description"),
  questions: jsonb("questions").notNull(), // Array of survey questions
  isActive: boolean("is_active").default(true),
  frequency: text("frequency").notNull(), // 'daily', 'weekly', 'monthly'
  targetDepartments: jsonb("target_departments"), // Array of department names
  responseRate: decimal("response_rate", { precision: 5, scale: 2 }),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// Survey responses
export const surveyResponses = pgTable("survey_responses", {
  id: serial('id').primaryKey(),
  surveyId: integer("survey_id").notNull().references(() => surveys.id),
  userId: integer("user_id").notNull().references(() => users.id),
  responses: jsonb("responses").notNull(), // Question ID -> answer mapping
  sentiment: decimal("sentiment", { precision: 4, scale: 3 }),
  completedAt: timestamp("completed_at"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// Milestone tracking
export const milestones = pgTable("milestones", {
  id: serial('id').primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id),
  type: text("type").notNull(), // 'launch', 'shipped', 'release', 'achievement'
  description: text("description").notNull(),
  keywords: jsonb("keywords"), // Detected milestone keywords
  channel: text("channel"),
  teamId: integer("team_id"), // Team involved
  impact: text("impact"), // high, medium, low
  isNotified: boolean("is_notified").default(false),
  notifiedAt: timestamp("notified_at"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// Alert configurations
export const alertConfigs = pgTable("alert_configs", {
  id: serial('id').primaryKey(),
  name: text("name").notNull(),
  type: text("type").notNull(), // 'burnout', 'low_sentiment', 'milestone', 'toxicity'
  thresholds: jsonb("thresholds").notNull(), // Configurable thresholds
  departments: jsonb("departments"), // Target departments
  recipients: jsonb("recipients"), // Manager emails/slack IDs
  isEnabled: boolean("is_enabled").default(true),
  frequency: text("frequency").default("immediate"), // immediate, daily, weekly
  lastTriggered: timestamp("last_triggered"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// Emoji sentiment mappings (customizable)
export const emojiMappings = pgTable("emoji_mappings", {
  id: serial('id').primaryKey(),
  emoji: text("emoji").notNull().unique(),
  sentiment: decimal("sentiment", { precision: 4, scale: 3 }).notNull(),
  category: text("category"), // 'positive', 'negative', 'neutral'
  weight: decimal("weight", { precision: 3, scale: 2 }).default("1.0"), // Weighting factor
  isCustom: boolean("is_custom").default(false),
  createdBy: integer("created_by").references(() => users.id),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// Weekly reports
export const weeklyReports = pgTable("weekly_reports", {
  id: serial('id').primaryKey(),
  department: text("department"),
  team: text("team"),
  weekStart: timestamp("week_start").notNull(),
  weekEnd: timestamp("week_end").notNull(),
  metrics: jsonb("metrics").notNull(), // All calculated metrics
  insights: jsonb("insights"), // LLM-generated insights
  coachingTips: jsonb("coaching_tips"), // LLM-generated coaching recommendations
  trendAnalysis: jsonb("trend_analysis"), // Month-over-month comparisons
  keyHighlights: jsonb("key_highlights"), // Top achievements, concerns
  isGenerated: boolean("is_generated").default(false),
  sentAt: timestamp("sent_at"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// Wellness nudges
export const wellnessNudges = pgTable("wellness_nudges", {
  id: serial('id').primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id),
  type: text("type").notNull(), // 'break_reminder', 'mindfulness', 'workload_warning', 'celebration'
  message: text("message").notNull(),
  priority: text("priority").default("medium"), // low, medium, high
  triggerCondition: jsonb("trigger_condition"), // What triggered this nudge
  isSent: boolean("is_sent").default(false),
  isRead: boolean("is_read").default(false),
  scheduledFor: timestamp("scheduled_for"),
  sentAt: timestamp("sent_at"),
  readAt: timestamp("read_at"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// External integrations
export const integrations = pgTable("integrations", {
  id: serial('id').primaryKey(),
  type: text("type").notNull(), // 'slack', 'jira', 'google_calendar', 'outlook', 'trello'
  name: text("name").notNull(),
  config: jsonb("config").notNull(), // API keys, webhooks, etc.
  settings: jsonb("settings"), // Integration-specific settings
  isActive: boolean("is_active").default(true),
  lastSync: timestamp("last_sync"),
  syncErrors: jsonb("sync_errors"), // Error logs
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// Workload tracking (from calendar/project tools)
export const workloadEntries = pgTable("workload_entries", {
  id: serial('id').primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id),
  source: text("source").notNull(), // 'calendar', 'jira', 'trello'
  workloadScore: decimal("workload_score", { precision: 5, scale: 2 }).notNull(), // 0-100
  meetingHours: decimal("meeting_hours", { precision: 4, scale: 2 }),
  taskCount: integer("task_count"),
  urgentTasks: integer("urgent_tasks"),
  overdueItems: integer("overdue_items"),
  focusTimeHours: decimal("focus_time_hours", { precision: 4, scale: 2 }),
  date: timestamp("date").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// Company branding/configuration
export const companyConfig = pgTable("company_config", {
  id: serial('id').primaryKey(),
  companyName: text("company_name").notNull(),
  primaryColor: text("primary_color").default("#6366f1"),
  secondaryColor: text("secondary_color").default("#8b5cf6"),
  logo: text("logo"), // URL or base64
  timezone: text("timezone").default("UTC"),
  workingHours: jsonb("working_hours"), // Start/end times per day
  reportTemplate: jsonb("report_template"), // Custom report layout
  features: jsonb("features"), // Enabled feature flags
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// Historical aggregates for performance
export const dailyAggregates = pgTable("daily_aggregates", {
  id: serial('id').primaryKey(),
  date: timestamp("date").notNull(),
  department: text("department"),
  team: text("team"),
  avgSentiment: decimal("avg_sentiment", { precision: 4, scale: 3 }),
  messageCount: integer("message_count"),
  recognitionCount: integer("recognition_count"),
  burnoutScore: decimal("burnout_score", { precision: 4, scale: 3 }),
  engagementScore: decimal("engagement_score", { precision: 4, scale: 3 }),
  workloadScore: decimal("workload_score", { precision: 5, scale: 2 }),
  activeUsers: integer("active_users"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// Create insert schemas
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertSentimentSchema = createInsertSchema(sentimentEntries).omit({
  id: true,
  createdAt: true,
});

export const insertRecognitionSchema = createInsertSchema(recognitionEntries).omit({
  id: true,
  createdAt: true,
});

export const insertSurveySchema = createInsertSchema(surveys).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertSurveyResponseSchema = createInsertSchema(surveyResponses).omit({
  id: true,
  createdAt: true,
});

export const insertMilestoneSchema = createInsertSchema(milestones).omit({
  id: true,
  createdAt: true,
});

export const insertAlertConfigSchema = createInsertSchema(alertConfigs).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

// Type exports
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;

export type SentimentEntry = typeof sentimentEntries.$inferSelect;
export type InsertSentimentEntry = z.infer<typeof insertSentimentSchema>;

export type RecognitionEntry = typeof recognitionEntries.$inferSelect;
export type InsertRecognitionEntry = z.infer<typeof insertRecognitionSchema>;

export type Survey = typeof surveys.$inferSelect;
export type InsertSurvey = z.infer<typeof insertSurveySchema>;

export type SurveyResponse = typeof surveyResponses.$inferSelect;
export type InsertSurveyResponse = z.infer<typeof insertSurveyResponseSchema>;

export type Milestone = typeof milestones.$inferSelect;
export type InsertMilestone = z.infer<typeof insertMilestoneSchema>;

export type AlertConfig = typeof alertConfigs.$inferSelect;
export type InsertAlertConfig = z.infer<typeof insertAlertConfigSchema>;

export type EmojiMapping = typeof emojiMappings.$inferSelect;
export type WeeklyReport = typeof weeklyReports.$inferSelect;
export type WellnessNudge = typeof wellnessNudges.$inferSelect;
export type Integration = typeof integrations.$inferSelect;
export type WorkloadEntry = typeof workloadEntries.$inferSelect;
export type CompanyConfig = typeof companyConfig.$inferSelect;
export type DailyAggregate = typeof dailyAggregates.$inferSelect;

// Data schemas for validation
export const surveyQuestionSchema = z.object({
  id: z.string(),
  question: z.string().min(1).max(200),
  type: z.enum(['rating', 'text', 'multiple_choice', 'scale']),
  options: z.array(z.string()).optional(),
  scale: z.object({
    min: z.number(),
    max: z.number(),
    minLabel: z.string(),
    maxLabel: z.string(),
  }).optional(),
  required: z.boolean().default(false),
});

export const analyticsMetricsSchema = z.object({
  period: z.string(), // 'daily', 'weekly', 'monthly', 'quarterly'
  department: z.string().optional(),
  team: z.string().optional(),
  avgSentiment: z.number(),
  sentimentTrend: z.array(z.object({
    date: z.string(),
    value: z.number(),
    department: z.string().optional(),
  })),
  recognitionCount: z.number(),
  burnoutScore: z.number(),
  engagementScore: z.number(),
  workloadScore: z.number().optional(),
  responseRate: z.number(),
  topKeywords: z.array(z.object({
    word: z.string(),
    count: z.number(),
    sentiment: z.number(),
    category: z.string(),
  })),
  departmentComparison: z.array(z.object({
    department: z.string(),
    sentiment: z.number(),
    engagement: z.number(),
    burnout: z.number(),
  })),
  milestones: z.array(z.object({
    type: z.string(),
    count: z.number(),
    recent: z.array(z.string()),
  })),
  alerts: z.array(z.object({
    type: z.string(),
    severity: z.string(),
    count: z.number(),
    trend: z.string(), // 'increasing', 'stable', 'decreasing'
  })),
});

export const weeklyReportSchema = z.object({
  department: z.string(),
  period: z.object({
    start: z.string(),
    end: z.string(),
  }),
  summary: z.object({
    engagement: z.number(),
    sentiment: z.number(),
    burnout: z.number(),
    recognition: z.number(),
  }),
  trends: z.object({
    sentimentChange: z.number(),
    engagementChange: z.number(),
    recognitionChange: z.number(),
  }),
  insights: z.array(z.string()),
  coachingTips: z.array(z.object({
    category: z.string(),
    tip: z.string(),
    priority: z.string(),
  })),
  keyEvents: z.array(z.object({
    type: z.string(),
    description: z.string(),
    impact: z.string(),
  })),
  teamSpotlight: z.array(z.object({
    member: z.string(),
    achievement: z.string(),
  })),
});

export const slackEventSchema = z.object({
  type: z.string(),
  user: z.string(),
  channel: z.string(),
  text: z.string(),
  timestamp: z.string(),
  thread_ts: z.string().optional(),
  reactions: z.array(z.object({
    name: z.string(),
    users: z.array(z.string()),
    count: z.number(),
  })).optional(),
});

export const integrationConfigSchema = z.object({
  slack: z.object({
    botToken: z.string(),
    appToken: z.string(),
    signingSecret: z.string(),
    channels: z.array(z.string()),
    excludeChannels: z.array(z.string()).optional(),
  }).optional(),
  jira: z.object({
    domain: z.string(),
    email: z.string(),
    apiToken: z.string(),
    projectKeys: z.array(z.string()),
  }).optional(),
  googleCalendar: z.object({
    clientId: z.string(),
    clientSecret: z.string(),
    refreshToken: z.string(),
  }).optional(),
  trello: z.object({
    apiKey: z.string(),
    token: z.string(),
    boardIds: z.array(z.string()),
  }).optional(),
});

export type SurveyQuestion = z.infer<typeof surveyQuestionSchema>;
export type AnalyticsMetrics = z.infer<typeof analyticsMetricsSchema>;
export type WeeklyReportData = z.infer<typeof weeklyReportSchema>;
export type SlackEvent = z.infer<typeof slackEventSchema>;
export type IntegrationConfig = z.infer<typeof integrationConfigSchema>;