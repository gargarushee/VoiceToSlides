import { sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/neon-serverless";
import { Pool } from "@neondatabase/serverless";
import { 
  users, 
  sentimentEntries,
  recognitionEntries, 
  surveys,
  surveyResponses,
  milestones,
  alertConfigs,
  emojiMappings,
  weeklyReports,
  wellnessNudges,
  integrations,
  workloadEntries,
  companyConfig,
  dailyAggregates,
  type User, 
  type InsertUser,
  type SentimentEntry,
  type InsertSentimentEntry,
  type RecognitionEntry,
  type InsertRecognitionEntry,
  type Survey,
  type InsertSurvey,
  type SurveyResponse,
  type InsertSurveyResponse,
  type Milestone,
  type InsertMilestone,
  type AlertConfig,
  type InsertAlertConfig,
  type EmojiMapping,
  type WeeklyReport,
  type WellnessNudge,
  type Integration,
  type WorkloadEntry,
  type CompanyConfig,
  type DailyAggregate
} from "@/shared/schema";
import { eq, desc, and, gte, lte, avg, count, sum } from "drizzle-orm";

// Use DATABASE_URL if available (production), otherwise fallback to individual components
const connectionString = 
  process.env.DATABASE_URL || 
  `postgresql://${process.env.PGUSER}:${process.env.PGPASSWORD}@${process.env.PGHOST}:${process.env.PGPORT}/${process.env.PGDATABASE}`;

const pool = new Pool({ connectionString });
const db = drizzle(pool);

export interface IStorage {
  // User operations
  createUser(user: InsertUser): Promise<User>;
  getUserById(id: number): Promise<User | null>;
  getUserByEmail(email: string): Promise<User | null>;
  getUserBySlackId(slackUserId: string): Promise<User | null>;
  updateUser(id: number, updates: Partial<InsertUser>): Promise<User>;
  getUsers(): Promise<User[]>;
  getUsersByDepartment(department: string): Promise<User[]>;
  
  // Sentiment operations
  createSentimentEntry(entry: InsertSentimentEntry): Promise<SentimentEntry>;
  getSentimentEntries(userId?: number, startDate?: Date, endDate?: Date): Promise<SentimentEntry[]>;
  getSentimentTrends(department?: string, days?: number): Promise<Array<{ date: string; sentiment: number }>>;
  getKeywordAnalysis(startDate?: Date, endDate?: Date): Promise<Array<{ word: string; count: number; sentiment: number }>>;
  
  // Recognition operations
  createRecognitionEntry(entry: InsertRecognitionEntry): Promise<RecognitionEntry>;
  getRecognitionEntries(userId?: number, startDate?: Date, endDate?: Date): Promise<RecognitionEntry[]>;
  getRecognitionStats(userId?: number): Promise<{ given: number; received: number }>;
  
  // Survey operations
  createSurvey(survey: InsertSurvey): Promise<Survey>;
  getSurveys(isActive?: boolean): Promise<Survey[]>;
  getSurveyById(id: number): Promise<Survey | null>;
  updateSurvey(id: number, updates: Partial<InsertSurvey>): Promise<Survey>;
  createSurveyResponse(response: InsertSurveyResponse): Promise<SurveyResponse>;
  getSurveyResponses(surveyId: number): Promise<SurveyResponse[]>;
  getSurveyResponsesByUser(userId: number): Promise<SurveyResponse[]>;
  
  // Milestone operations
  createMilestone(milestone: InsertMilestone): Promise<Milestone>;
  getMilestones(userId?: number, startDate?: Date, endDate?: Date): Promise<Milestone[]>;
  updateMilestone(id: number, updates: Partial<Milestone>): Promise<Milestone>;
  
  // Alert operations
  createAlertConfig(config: InsertAlertConfig): Promise<AlertConfig>;
  getAlertConfigs(): Promise<AlertConfig[]>;
  updateAlertConfig(id: number, updates: Partial<AlertConfig>): Promise<AlertConfig>;
  deleteAlertConfig(id: number): Promise<void>;
  
  // Emoji mapping operations
  getEmojiMappings(): Promise<EmojiMapping[]>;
  updateEmojiMapping(emoji: string, sentiment: number, category: string): Promise<EmojiMapping>;
  
  // Weekly report operations
  createWeeklyReport(report: Omit<WeeklyReport, 'id' | 'createdAt'>): Promise<WeeklyReport>;
  getWeeklyReports(department?: string, limit?: number): Promise<WeeklyReport[]>;
  
  // Wellness operations
  createWellnessNudge(nudge: Omit<WellnessNudge, 'id' | 'createdAt'>): Promise<WellnessNudge>;
  getPendingWellnessNudges(): Promise<WellnessNudge[]>;
  markNudgeAsSent(id: number): Promise<void>;
  
  // Integration operations
  createIntegration(integration: Omit<Integration, 'id' | 'createdAt' | 'updatedAt'>): Promise<Integration>;
  getIntegrations(type?: string): Promise<Integration[]>;
  updateIntegration(id: number, updates: Partial<Integration>): Promise<Integration>;
  
  // Workload operations
  createWorkloadEntry(entry: Omit<WorkloadEntry, 'id' | 'createdAt'>): Promise<WorkloadEntry>;
  getWorkloadEntries(userId?: number, startDate?: Date, endDate?: Date): Promise<WorkloadEntry[]>;
  
  // Company config operations
  getCompanyConfig(): Promise<CompanyConfig | null>;
  updateCompanyConfig(config: Partial<CompanyConfig>): Promise<CompanyConfig>;
  
  // Analytics aggregates
  createDailyAggregate(aggregate: Omit<DailyAggregate, 'id' | 'createdAt'>): Promise<DailyAggregate>;
  getDailyAggregates(startDate?: Date, endDate?: Date, department?: string): Promise<DailyAggregate[]>;
  
  // Advanced analytics
  getBurnoutScores(department?: string): Promise<Array<{ userId: number; score: number; name: string }>>;
  getEngagementScores(department?: string): Promise<Array<{ department: string; score: number }>>;
  getDepartmentComparison(): Promise<Array<{ department: string; sentiment: number; engagement: number; burnout: number }>>;
}

class MemStorage implements IStorage {
  private users: User[] = [];
  private sentimentEntries: SentimentEntry[] = [];
  private recognitionEntries: RecognitionEntry[] = [];
  private surveys: Survey[] = [];
  private surveyResponses: SurveyResponse[] = [];
  private milestones: Milestone[] = [];
  private alertConfigs: AlertConfig[] = [];
  private emojiMappings: EmojiMapping[] = [
    { id: 1, emoji: '👏', sentiment: '0.8', category: 'positive', weight: '1.0', isCustom: false, createdBy: null, updatedAt: new Date() },
    { id: 2, emoji: '🙌', sentiment: '0.9', category: 'positive', weight: '1.2', isCustom: false, createdBy: null, updatedAt: new Date() },
    { id: 3, emoji: '👍', sentiment: '0.7', category: 'positive', weight: '1.0', isCustom: false, createdBy: null, updatedAt: new Date() },
    { id: 4, emoji: '🎉', sentiment: '0.95', category: 'positive', weight: '1.5', isCustom: false, createdBy: null, updatedAt: new Date() },
    { id: 5, emoji: '😤', sentiment: '-0.6', category: 'negative', weight: '1.0', isCustom: false, createdBy: null, updatedAt: new Date() },
    { id: 6, emoji: '😞', sentiment: '-0.7', category: 'negative', weight: '1.1', isCustom: false, createdBy: null, updatedAt: new Date() },
  ];
  private weeklyReports: WeeklyReport[] = [];
  private wellnessNudges: WellnessNudge[] = [];
  private integrations: Integration[] = [];
  private workloadEntries: WorkloadEntry[] = [];
  private companyConfigData: CompanyConfig[] = [];
  private dailyAggregates: DailyAggregate[] = [];
  
  private idCounters = {
    users: 1,
    sentimentEntries: 1,
    recognitionEntries: 1,
    surveys: 1,
    surveyResponses: 1,
    milestones: 1,
    alertConfigs: 1,
    weeklyReports: 1,
    wellnessNudges: 1,
    integrations: 1,
    workloadEntries: 1,
    companyConfig: 1,
    dailyAggregates: 1,
  };

  constructor() {
    // Add sample users
    this.users = [
      {
        id: 1,
        slackUserId: 'U123456',
        email: 'alice@company.com',
        name: 'Alice Johnson',
        department: 'Engineering',
        team: 'Frontend',
        role: 'Senior Developer',
        managerId: null,
        timezone: 'UTC',
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: 2,
        slackUserId: 'U123457',
        email: 'bob@company.com',
        name: 'Bob Smith',
        department: 'Engineering',
        team: 'Backend',
        role: 'Tech Lead',
        managerId: null,
        timezone: 'UTC',
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: 3,
        slackUserId: 'U123458',
        email: 'carol@company.com',
        name: 'Carol Davis',
        department: 'Design',
        team: 'UX',
        role: 'Senior Designer',
        managerId: null,
        timezone: 'UTC',
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: 4,
        slackUserId: 'U123459',
        email: 'david@company.com',
        name: 'David Wilson',
        department: 'Marketing',
        team: 'Content',
        role: 'Marketing Manager',
        managerId: null,
        timezone: 'UTC',
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      }
    ];
    this.idCounters.users = 5;

    // Add sample sentiment entries
    const now = new Date();
    for (let i = 0; i < 50; i++) {
      const date = new Date(now);
      date.setDate(date.getDate() - i);
      
      this.sentimentEntries.push({
        id: i + 1,
        userId: Math.ceil(Math.random() * 4),
        message: this.generateSampleMessage(),
        sentiment: (Math.random() * 2 - 1).toFixed(3), // -1 to 1
        confidence: (0.5 + Math.random() * 0.5).toFixed(3),
        source: Math.random() > 0.3 ? 'slack' : 'survey',
        channel: '#general',
        keywords: [{ word: 'project', sentiment: 0.5 }, { word: this.generateRandomKeyword(), sentiment: Math.random() * 2 - 1 }],
        emotions: { joy: Math.random() * 0.8, anger: Math.random() * 0.3, sadness: Math.random() * 0.2 },
        toxicityScore: (Math.random() * 0.3).toFixed(3),
        language: 'en',
        createdAt: date,
      });
    }
    this.idCounters.sentimentEntries = 51;

    // Add sample recognition entries
    for (let i = 0; i < 20; i++) {
      const date = new Date(now);
      date.setDate(date.getDate() - Math.floor(Math.random() * 30));
      
      const fromUserId = Math.ceil(Math.random() * 4);
      let toUserId = Math.ceil(Math.random() * 4);
      while (toUserId === fromUserId) {
        toUserId = Math.ceil(Math.random() * 4);
      }
      
      this.recognitionEntries.push({
        id: i + 1,
        fromUserId,
        toUserId,
        emoji: ['👏', '🙌', '👍', '🎉'][Math.floor(Math.random() * 4)],
        message: 'Great work on the project!',
        channel: '#general',
        sentiment: (0.3 + Math.random() * 0.7).toFixed(3),
        createdAt: date,
      });
    }
    this.idCounters.recognitionEntries = 21;

    // Add sample survey
    this.surveys.push({
      id: 1,
      title: 'Weekly Pulse Check',
      description: 'How are you feeling about work this week?',
      questions: [
        {
          id: 'mood',
          question: 'How would you rate your overall mood at work?',
          type: 'scale',
          scale: { min: 1, max: 5, minLabel: 'Poor', maxLabel: 'Excellent' },
          required: true
        },
        {
          id: 'workload',
          question: 'How manageable is your current workload?',
          type: 'scale',
          scale: { min: 1, max: 5, minLabel: 'Overwhelming', maxLabel: 'Very manageable' },
          required: true
        },
        {
          id: 'feedback',
          question: 'Any additional feedback or concerns?',
          type: 'text',
          required: false
        }
      ],
      isActive: true,
      frequency: 'weekly',
      targetDepartments: ['Engineering', 'Design', 'Marketing'],
      responseRate: '0.75',
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    this.idCounters.surveys = 2;
  }

  private generateSampleMessage(): string {
    const messages = [
      "Just finished the sprint review. Went really well!",
      "Struggling with the new deployment process. Could use some help.",
      "Great collaboration on the project today.",
      "Feeling a bit overwhelmed with deadlines this week.",
      "Love the new office coffee machine!",
      "The standup meeting was productive.",
      "Working late again tonight. Pushing to meet the deadline.",
      "Team lunch was amazing. Great bonding time!",
      "This bug is driving me crazy. Can't figure it out.",
      "Successfully deployed the feature. Customers love it!"
    ];
    return messages[Math.floor(Math.random() * messages.length)];
  }

  private generateRandomKeyword(): string {
    const keywords = ['deadline', 'team', 'project', 'bug', 'feature', 'meeting', 'deployment', 'review', 'collaboration', 'coffee'];
    return keywords[Math.floor(Math.random() * keywords.length)];
  }

  async createUser(user: InsertUser): Promise<User> {
    const newUser: User = {
      id: this.idCounters.users++,
      ...user,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.users.push(newUser);
    return newUser;
  }

  async getUserById(id: number): Promise<User | null> {
    return this.users.find(user => user.id === id) || null;
  }

  async getUserByEmail(email: string): Promise<User | null> {
    return this.users.find(user => user.email === email) || null;
  }

  async getUserBySlackId(slackUserId: string): Promise<User | null> {
    return this.users.find(user => user.slackUserId === slackUserId) || null;
  }

  async updateUser(id: number, updates: Partial<InsertUser>): Promise<User> {
    const index = this.users.findIndex(user => user.id === id);
    if (index === -1) throw new Error('User not found');
    
    this.users[index] = { ...this.users[index], ...updates, updatedAt: new Date() };
    return this.users[index];
  }

  async getUsers(): Promise<User[]> {
    return this.users.filter(user => user.isActive !== false);
  }

  async getUsersByDepartment(department: string): Promise<User[]> {
    return this.users.filter(user => user.department === department && user.isActive !== false);
  }

  async createSentimentEntry(entry: InsertSentimentEntry): Promise<SentimentEntry> {
    const newEntry: SentimentEntry = {
      id: this.idCounters.sentimentEntries++,
      ...entry,
      createdAt: new Date(),
    };
    this.sentimentEntries.push(newEntry);
    return newEntry;
  }

  async getSentimentEntries(userId?: number, startDate?: Date, endDate?: Date): Promise<SentimentEntry[]> {
    return this.sentimentEntries
      .filter(entry => !userId || entry.userId === userId)
      .filter(entry => !startDate || entry.createdAt >= startDate)
      .filter(entry => !endDate || entry.createdAt <= endDate)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  async getSentimentTrends(department?: string, days = 30): Promise<Array<{ date: string; sentiment: number }>> {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);
    
    let entries = await this.getSentimentEntries(undefined, startDate, new Date());
    
    // Filter by department if specified
    if (department) {
      const departmentUsers = await this.getUsersByDepartment(department);
      const departmentUserIds = departmentUsers.map(user => user.id);
      entries = entries.filter(entry => departmentUserIds.includes(entry.userId));
    }
    
    const grouped = entries.reduce((acc, entry) => {
      const date = entry.createdAt.toISOString().split('T')[0];
      if (!acc[date]) {
        acc[date] = { total: 0, count: 0 };
      }
      acc[date].total += parseFloat(entry.sentiment);
      acc[date].count++;
      return acc;
    }, {} as Record<string, { total: number; count: number }>);

    return Object.entries(grouped).map(([date, data]) => ({
      date,
      sentiment: data.total / data.count
    }));
  }

  async getKeywordAnalysis(startDate?: Date, endDate?: Date): Promise<Array<{ word: string; count: number; sentiment: number }>> {
    const entries = await this.getSentimentEntries(undefined, startDate, endDate);
    
    const keywordMap = new Map<string, { count: number; totalSentiment: number }>();
    
    entries.forEach(entry => {
      if (entry.keywords && Array.isArray(entry.keywords)) {
        entry.keywords.forEach((keyword: any) => {
          const word = keyword.word || keyword;
          const existing = keywordMap.get(word) || { count: 0, totalSentiment: 0 };
          keywordMap.set(word, {
            count: existing.count + 1,
            totalSentiment: existing.totalSentiment + parseFloat(entry.sentiment)
          });
        });
      }
    });

    return Array.from(keywordMap.entries()).map(([word, data]) => ({
      word,
      count: data.count,
      sentiment: data.totalSentiment / data.count
    })).sort((a, b) => b.count - a.count);
  }

  async createRecognitionEntry(entry: InsertRecognitionEntry): Promise<RecognitionEntry> {
    const newEntry: RecognitionEntry = {
      id: this.idCounters.recognitionEntries++,
      ...entry,
      createdAt: new Date(),
    };
    this.recognitionEntries.push(newEntry);
    return newEntry;
  }

  async getRecognitionEntries(userId?: number, startDate?: Date, endDate?: Date): Promise<RecognitionEntry[]> {
    return this.recognitionEntries
      .filter(entry => !userId || entry.toUserId === userId)
      .filter(entry => !startDate || entry.createdAt >= startDate)
      .filter(entry => !endDate || entry.createdAt <= endDate)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  async getRecognitionStats(userId?: number): Promise<{ given: number; received: number }> {
    if (!userId) return { given: 0, received: 0 };
    
    const given = this.recognitionEntries.filter(entry => entry.fromUserId === userId).length;
    const received = this.recognitionEntries.filter(entry => entry.toUserId === userId).length;
    
    return { given, received };
  }

  async createSurvey(survey: InsertSurvey): Promise<Survey> {
    const newSurvey: Survey = {
      id: this.idCounters.surveys++,
      ...survey,
      responseRate: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.surveys.push(newSurvey);
    return newSurvey;
  }

  async getSurveys(isActive?: boolean): Promise<Survey[]> {
    return this.surveys.filter(survey => isActive === undefined || survey.isActive === isActive);
  }

  async getSurveyById(id: number): Promise<Survey | null> {
    return this.surveys.find(survey => survey.id === id) || null;
  }

  async updateSurvey(id: number, updates: Partial<InsertSurvey>): Promise<Survey> {
    const index = this.surveys.findIndex(survey => survey.id === id);
    if (index === -1) throw new Error('Survey not found');
    
    this.surveys[index] = { ...this.surveys[index], ...updates, updatedAt: new Date() };
    return this.surveys[index];
  }

  async createSurveyResponse(response: InsertSurveyResponse): Promise<SurveyResponse> {
    const newResponse: SurveyResponse = {
      id: this.idCounters.surveyResponses++,
      ...response,
      completedAt: new Date(),
      createdAt: new Date(),
    };
    this.surveyResponses.push(newResponse);
    return newResponse;
  }

  async getSurveyResponses(surveyId: number): Promise<SurveyResponse[]> {
    return this.surveyResponses.filter(response => response.surveyId === surveyId);
  }

  async getSurveyResponsesByUser(userId: number): Promise<SurveyResponse[]> {
    return this.surveyResponses.filter(response => response.userId === userId);
  }

  async createMilestone(milestone: InsertMilestone): Promise<Milestone> {
    const newMilestone: Milestone = {
      id: this.idCounters.milestones++,
      ...milestone,
      createdAt: new Date(),
    };
    this.milestones.push(newMilestone);
    return newMilestone;
  }

  async getMilestones(userId?: number, startDate?: Date, endDate?: Date): Promise<Milestone[]> {
    return this.milestones.filter(milestone => !userId || milestone.userId === userId);
  }

  async updateMilestone(id: number, updates: Partial<Milestone>): Promise<Milestone> {
    const index = this.milestones.findIndex(milestone => milestone.id === id);
    if (index === -1) throw new Error('Milestone not found');
    this.milestones[index] = { ...this.milestones[index], ...updates };
    return this.milestones[index];
  }

  async createAlertConfig(config: InsertAlertConfig): Promise<AlertConfig> {
    const newConfig: AlertConfig = {
      id: this.idCounters.alertConfigs++,
      ...config,
      lastTriggered: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.alertConfigs.push(newConfig);
    return newConfig;
  }

  async getAlertConfigs(): Promise<AlertConfig[]> {
    return this.alertConfigs;
  }

  async updateAlertConfig(id: number, updates: Partial<AlertConfig>): Promise<AlertConfig> {
    const index = this.alertConfigs.findIndex(config => config.id === id);
    if (index === -1) throw new Error('Alert config not found');
    this.alertConfigs[index] = { ...this.alertConfigs[index], ...updates, updatedAt: new Date() };
    return this.alertConfigs[index];
  }

  async deleteAlertConfig(id: number): Promise<void> {
    const index = this.alertConfigs.findIndex(config => config.id === id);
    if (index !== -1) {
      this.alertConfigs.splice(index, 1);
    }
  }

  async getEmojiMappings(): Promise<EmojiMapping[]> {
    return this.emojiMappings;
  }

  async updateEmojiMapping(emoji: string, sentiment: number, category: string): Promise<EmojiMapping> {
    const existing = this.emojiMappings.find(mapping => mapping.emoji === emoji);
    if (existing) {
      existing.sentiment = sentiment.toString();
      existing.category = category;
      existing.updatedAt = new Date();
      return existing;
    } else {
      const newMapping: EmojiMapping = {
        id: Math.max(...this.emojiMappings.map(m => m.id)) + 1,
        emoji,
        sentiment: sentiment.toString(),
        category,
        weight: '1.0',
        isCustom: true,
        createdBy: null,
        updatedAt: new Date(),
      };
      this.emojiMappings.push(newMapping);
      return newMapping;
    }
  }

  async createWeeklyReport(report: Omit<WeeklyReport, 'id' | 'createdAt'>): Promise<WeeklyReport> {
    const newReport: WeeklyReport = {
      id: this.idCounters.weeklyReports++,
      ...report,
      createdAt: new Date(),
    };
    this.weeklyReports.push(newReport);
    return newReport;
  }

  async getWeeklyReports(department?: string, limit = 10): Promise<WeeklyReport[]> {
    return this.weeklyReports
      .filter(report => !department || report.department === department)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
      .slice(0, limit);
  }

  async createWellnessNudge(nudge: Omit<WellnessNudge, 'id' | 'createdAt'>): Promise<WellnessNudge> {
    const newNudge: WellnessNudge = {
      id: this.idCounters.wellnessNudges++,
      ...nudge,
      createdAt: new Date(),
    };
    this.wellnessNudges.push(newNudge);
    return newNudge;
  }

  async getPendingWellnessNudges(): Promise<WellnessNudge[]> {
    return this.wellnessNudges.filter(nudge => !nudge.isSent);
  }

  async markNudgeAsSent(id: number): Promise<void> {
    const nudge = this.wellnessNudges.find(n => n.id === id);
    if (nudge) {
      nudge.isSent = true;
      nudge.sentAt = new Date();
    }
  }

  async createIntegration(integration: Omit<Integration, 'id' | 'createdAt' | 'updatedAt'>): Promise<Integration> {
    const newIntegration: Integration = {
      id: this.idCounters.integrations++,
      ...integration,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.integrations.push(newIntegration);
    return newIntegration;
  }

  async getIntegrations(type?: string): Promise<Integration[]> {
    return this.integrations.filter(integration => !type || integration.type === type);
  }

  async updateIntegration(id: number, updates: Partial<Integration>): Promise<Integration> {
    const index = this.integrations.findIndex(integration => integration.id === id);
    if (index === -1) throw new Error('Integration not found');
    this.integrations[index] = { ...this.integrations[index], ...updates, updatedAt: new Date() };
    return this.integrations[index];
  }

  async createWorkloadEntry(entry: Omit<WorkloadEntry, 'id' | 'createdAt'>): Promise<WorkloadEntry> {
    const newEntry: WorkloadEntry = {
      id: this.idCounters.workloadEntries++,
      ...entry,
      createdAt: new Date(),
    };
    this.workloadEntries.push(newEntry);
    return newEntry;
  }

  async getWorkloadEntries(userId?: number, startDate?: Date, endDate?: Date): Promise<WorkloadEntry[]> {
    return this.workloadEntries
      .filter(entry => !userId || entry.userId === userId)
      .sort((a, b) => b.date.getTime() - a.date.getTime());
  }

  async getCompanyConfig(): Promise<CompanyConfig | null> {
    return this.companyConfigData[0] || null;
  }

  async updateCompanyConfig(config: Partial<CompanyConfig>): Promise<CompanyConfig> {
    const existing = this.companyConfigData[0];
    if (existing) {
      Object.assign(existing, config, { updatedAt: new Date() });
      return existing;
    } else {
      const newConfig: CompanyConfig = {
        id: 1,
        companyName: 'Your Company',
        primaryColor: '#6366f1',
        secondaryColor: '#8b5cf6',
        logo: null,
        timezone: 'UTC',
        workingHours: {},
        reportTemplate: {},
        features: {},
        ...config,
        updatedAt: new Date(),
      };
      this.companyConfigData.push(newConfig);
      return newConfig;
    }
  }

  async createDailyAggregate(aggregate: Omit<DailyAggregate, 'id' | 'createdAt'>): Promise<DailyAggregate> {
    const newAggregate: DailyAggregate = {
      id: this.idCounters.dailyAggregates++,
      ...aggregate,
      createdAt: new Date(),
    };
    this.dailyAggregates.push(newAggregate);
    return newAggregate;
  }

  async getDailyAggregates(startDate?: Date, endDate?: Date, department?: string): Promise<DailyAggregate[]> {
    return this.dailyAggregates
      .filter(agg => !department || agg.department === department)
      .sort((a, b) => b.date.getTime() - a.date.getTime());
  }

  async getBurnoutScores(department?: string): Promise<Array<{ userId: number; score: number; name: string }>> {
    const users = department ? await this.getUsersByDepartment(department) : await this.getUsers();
    return users.map(user => ({
      userId: user.id,
      score: Math.random() * 100,
      name: user.name
    }));
  }

  async getEngagementScores(department?: string): Promise<Array<{ department: string; score: number }>> {
    return [
      { department: 'Engineering', score: 75 },
      { department: 'Design', score: 82 },
      { department: 'Marketing', score: 68 },
      { department: 'Sales', score: 71 },
    ];
  }

  async getDepartmentComparison(): Promise<Array<{ department: string; sentiment: number; engagement: number; burnout: number }>> {
    return [
      { department: 'Engineering', sentiment: 0.3, engagement: 75, burnout: 45 },
      { department: 'Design', sentiment: 0.5, engagement: 82, burnout: 32 },
      { department: 'Marketing', sentiment: 0.1, engagement: 68, burnout: 58 },
      { department: 'Sales', sentiment: 0.2, engagement: 71, burnout: 51 },
    ];
  }
}

// Always use memory storage for development
export const storage: IStorage = new MemStorage();