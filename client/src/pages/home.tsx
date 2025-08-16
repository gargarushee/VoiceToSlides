import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { 
  TrendingUp, 
  TrendingDown, 
  Users, 
  Heart, 
  AlertTriangle, 
  Trophy, 
  MessageSquare, 
  Activity, 
  Brain,
  Calendar,
  Target,
  Zap,
  BarChart3,
  Bell
} from 'lucide-react';

const COLORS = ['#6366f1', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981', '#ef4444'];

interface DashboardMetrics {
  period: string;
  department?: string;
  avgSentiment: number;
  sentimentTrend: Array<{ date: string; sentiment: number }>;
  recognitionCount: number;
  burnoutScore: number;
  engagementScore: number;
  responseRate: number;
  topKeywords: Array<{ word: string; count: number; sentiment: number; category: string }>;
  departmentComparison: Array<{ department: string; sentiment: number; engagement: number; burnout: number }>;
  milestones: Array<{ type: string; count: number; recent: string[] }>;
  alerts: Array<{ type: string; severity: string; count: number; trend: string }>;
}

interface DashboardData {
  metrics: DashboardMetrics;
  alerts: {
    burnout: number;
    milestones: number;
  };
  activity: {
    milestones: Array<{ id: number; type: string; description: string; createdAt: string }>;
    recognition: Array<{ id: number; emoji: string; message: string; createdAt: string }>;
  };
  surveys: Array<{ id: number; title: string; responseRate: string }>;
}

export default function HomePage() {
  const [selectedDepartment, setSelectedDepartment] = useState<string>('');
  const [selectedPeriod, setSelectedPeriod] = useState<string>('weekly');

  const { data: dashboardData, isLoading, error } = useQuery({
    queryKey: ['/api/dashboard', selectedDepartment],
    enabled: true,
  });

  const { data: users = [] } = useQuery({
    queryKey: ['/api/users'],
    enabled: true,
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-indigo-50 p-6">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {[1, 2, 3, 4].map(i => (
              <Card key={i} className="glass-effect animate-pulse">
                <CardContent className="p-6">
                  <div className="h-16 bg-slate-200 rounded"></div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-indigo-50 p-6 flex items-center justify-center">
        <Card className="glass-effect max-w-md">
          <CardContent className="p-6 text-center">
            <AlertTriangle className="w-12 h-12 text-amber-500 mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">Dashboard Error</h3>
            <p className="text-slate-600">Unable to load dashboard data. Please try again.</p>
            <Button className="mt-4" onClick={() => window.location.reload()}>
              Refresh
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const data: DashboardData = dashboardData || {
    metrics: {
      period: 'weekly',
      avgSentiment: 0.3,
      sentimentTrend: [],
      recognitionCount: 15,
      burnoutScore: 35,
      engagementScore: 75,
      responseRate: 0.8,
      topKeywords: [],
      departmentComparison: [],
      milestones: [],
      alerts: []
    },
    alerts: { burnout: 2, milestones: 3 },
    activity: { milestones: [], recognition: [] },
    surveys: []
  };

  const departments = [...new Set(users.map((user: any) => user.department).filter(Boolean))];

  const getSentimentColor = (sentiment: number) => {
    if (sentiment > 0.3) return 'text-green-600 bg-green-50';
    if (sentiment > 0) return 'text-yellow-600 bg-yellow-50';
    return 'text-red-600 bg-red-50';
  };

  const getSentimentLabel = (sentiment: number) => {
    if (sentiment > 0.5) return 'Very Positive';
    if (sentiment > 0.2) return 'Positive';
    if (sentiment > -0.2) return 'Neutral';
    if (sentiment > -0.5) return 'Negative';
    return 'Very Negative';
  };

  const getEngagementColor = (score: number) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-indigo-50">
      {/* Header */}
      <div className="bg-white/70 backdrop-blur-sm border-b border-white/20 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-primary-600 to-purple-600 bg-clip-text text-transparent">
                Employee Engagement Pulse
              </h1>
              <p className="text-slate-600 text-sm">Real-time workplace engagement analytics</p>
            </div>
            <div className="flex flex-col sm:flex-row gap-3">
              <Select value={selectedDepartment} onValueChange={setSelectedDepartment}>
                <SelectTrigger className="w-48 glass-effect border-white/20" data-testid="select-department">
                  <SelectValue placeholder="All Departments" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Departments</SelectItem>
                  {departments.map((dept: string) => (
                    <SelectItem key={dept} value={dept}>{dept}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={selectedPeriod} onValueChange={setSelectedPeriod}>
                <SelectTrigger className="w-32 glass-effect border-white/20" data-testid="select-period">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="daily">Daily</SelectItem>
                  <SelectItem value="weekly">Weekly</SelectItem>
                  <SelectItem value="monthly">Monthly</SelectItem>
                  <SelectItem value="quarterly">Quarterly</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-6 space-y-6">
        {/* Alert Banner */}
        {(data.alerts.burnout > 0 || data.alerts.milestones > 0) && (
          <Card className="glass-effect border-l-4 border-l-amber-500 bg-gradient-to-r from-amber-50 to-orange-50">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <Bell className="w-5 h-5 text-amber-600" />
                <div className="flex-1">
                  <p className="text-sm font-medium text-amber-800">
                    {data.alerts.burnout > 0 && `${data.alerts.burnout} burnout alerts`}
                    {data.alerts.burnout > 0 && data.alerts.milestones > 0 && ' • '}
                    {data.alerts.milestones > 0 && `${data.alerts.milestones} celebration opportunities`}
                  </p>
                </div>
                <Button size="sm" className="bg-amber-600 hover:bg-amber-700">
                  Review Alerts
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Key Metrics Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card className="glass-effect shadow-lg border-0 gradient-border">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="p-3 bg-gradient-to-r from-green-100 to-emerald-100 rounded-xl">
                  <Heart className="w-6 h-6 text-green-600" />
                </div>
                <Badge className={getSentimentColor(data.metrics.avgSentiment)}>
                  {getSentimentLabel(data.metrics.avgSentiment)}
                </Badge>
              </div>
              <div className="space-y-1">
                <p className="text-2xl font-bold text-slate-800" data-testid="metric-sentiment">
                  {(data.metrics.avgSentiment * 100).toFixed(0)}%
                </p>
                <p className="text-sm text-slate-600">Team Sentiment</p>
                <div className="flex items-center gap-1 text-xs">
                  <TrendingUp className="w-3 h-3 text-green-500" />
                  <span className="text-green-600">+5% vs last period</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="glass-effect shadow-lg border-0 gradient-border">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="p-3 bg-gradient-to-r from-blue-100 to-indigo-100 rounded-xl">
                  <Activity className="w-6 h-6 text-blue-600" />
                </div>
                <Badge className={`${getEngagementColor(data.metrics.engagementScore)} bg-blue-50`}>
                  {data.metrics.engagementScore >= 80 ? 'High' : data.metrics.engagementScore >= 60 ? 'Medium' : 'Low'}
                </Badge>
              </div>
              <div className="space-y-1">
                <p className="text-2xl font-bold text-slate-800" data-testid="metric-engagement">
                  {data.metrics.engagementScore.toFixed(0)}%
                </p>
                <p className="text-sm text-slate-600">Engagement Score</p>
                <div className="flex items-center gap-1 text-xs">
                  <TrendingUp className="w-3 h-3 text-blue-500" />
                  <span className="text-blue-600">+3% vs last period</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="glass-effect shadow-lg border-0 gradient-border">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="p-3 bg-gradient-to-r from-purple-100 to-pink-100 rounded-xl">
                  <Trophy className="w-6 h-6 text-purple-600" />
                </div>
                <Badge className="bg-purple-50 text-purple-600">
                  This Week
                </Badge>
              </div>
              <div className="space-y-1">
                <p className="text-2xl font-bold text-slate-800" data-testid="metric-recognition">
                  {data.metrics.recognitionCount}
                </p>
                <p className="text-sm text-slate-600">Recognition Given</p>
                <div className="flex items-center gap-1 text-xs">
                  <TrendingUp className="w-3 h-3 text-purple-500" />
                  <span className="text-purple-600">+8% vs last week</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="glass-effect shadow-lg border-0 gradient-border">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="p-3 bg-gradient-to-r from-amber-100 to-orange-100 rounded-xl">
                  <Brain className="w-6 h-6 text-amber-600" />
                </div>
                <Badge className={data.metrics.burnoutScore > 50 ? 'bg-red-50 text-red-600' : 'bg-green-50 text-green-600'}>
                  {data.metrics.burnoutScore > 50 ? 'At Risk' : 'Healthy'}
                </Badge>
              </div>
              <div className="space-y-1">
                <p className="text-2xl font-bold text-slate-800" data-testid="metric-burnout">
                  {data.metrics.burnoutScore.toFixed(0)}%
                </p>
                <p className="text-sm text-slate-600">Burnout Risk</p>
                <div className="flex items-center gap-1 text-xs">
                  <TrendingDown className="w-3 h-3 text-green-500" />
                  <span className="text-green-600">-2% vs last period</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Content Tabs */}
        <Tabs defaultValue="analytics" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4 glass-effect">
            <TabsTrigger value="analytics" className="flex items-center gap-2">
              <BarChart3 className="w-4 h-4" />
              Analytics
            </TabsTrigger>
            <TabsTrigger value="recognition" className="flex items-center gap-2">
              <Trophy className="w-4 h-4" />
              Recognition
            </TabsTrigger>
            <TabsTrigger value="surveys" className="flex items-center gap-2">
              <MessageSquare className="w-4 h-4" />
              Surveys
            </TabsTrigger>
            <TabsTrigger value="wellness" className="flex items-center gap-2">
              <Heart className="w-4 h-4" />
              Wellness
            </TabsTrigger>
          </TabsList>

          <TabsContent value="analytics" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Sentiment Trends */}
              <Card className="glass-effect shadow-lg border-0">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="w-5 h-5" />
                    Sentiment Trends
                  </CardTitle>
                  <CardDescription>Daily sentiment analysis over time</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={data.metrics.sentimentTrend || []}>
                        <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                        <XAxis dataKey="date" fontSize={12} />
                        <YAxis domain={[-1, 1]} fontSize={12} />
                        <Tooltip 
                          formatter={(value: number) => [value.toFixed(2), 'Sentiment']}
                          labelFormatter={(label) => `Date: ${label}`}
                        />
                        <Line 
                          type="monotone" 
                          dataKey="sentiment" 
                          stroke="#6366f1" 
                          strokeWidth={3}
                          dot={{ fill: '#6366f1', r: 4 }}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>

              {/* Department Comparison */}
              <Card className="glass-effect shadow-lg border-0">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Users className="w-5 h-5" />
                    Department Comparison
                  </CardTitle>
                  <CardDescription>Engagement metrics by department</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={data.metrics.departmentComparison || []}>
                        <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                        <XAxis dataKey="department" fontSize={12} />
                        <YAxis fontSize={12} />
                        <Tooltip />
                        <Bar dataKey="engagement" fill="#6366f1" name="Engagement %" />
                        <Bar dataKey="sentiment" fill="#8b5cf6" name="Sentiment" />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Keywords Analysis */}
            <Card className="glass-effect shadow-lg border-0">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Target className="w-5 h-5" />
                  Top Keywords
                </CardTitle>
                <CardDescription>Most mentioned words and their sentiment</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
                  {(data.metrics.topKeywords || []).slice(0, 10).map((keyword, index) => (
                    <div key={keyword.word} className="text-center p-3 rounded-lg bg-gradient-to-br from-slate-50 to-slate-100">
                      <p className="font-semibold text-sm">{keyword.word}</p>
                      <p className="text-xs text-slate-600">{keyword.count} mentions</p>
                      <Badge 
                        className={`mt-2 text-xs ${getSentimentColor(keyword.sentiment)}`}
                      >
                        {keyword.sentiment > 0 ? '+' : ''}{keyword.sentiment.toFixed(2)}
                      </Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="recognition" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Recent Recognition */}
              <Card className="glass-effect shadow-lg border-0">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Trophy className="w-5 h-5" />
                    Recent Recognition
                  </CardTitle>
                  <CardDescription>Latest peer recognition activity</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  {(data.activity.recognition || []).slice(0, 5).map((item, index) => (
                    <div key={index} className="flex items-center gap-3 p-3 rounded-lg bg-gradient-to-r from-purple-50 to-pink-50">
                      <span className="text-2xl">{item.emoji}</span>
                      <div className="flex-1">
                        <p className="text-sm font-medium">{item.message}</p>
                        <p className="text-xs text-slate-600">
                          {new Date(item.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                  )) || (
                    <div className="text-center py-8">
                      <Trophy className="w-12 h-12 text-slate-300 mx-auto mb-4" />
                      <p className="text-slate-600">No recognition data yet</p>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Milestones */}
              <Card className="glass-effect shadow-lg border-0">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Zap className="w-5 h-5" />
                    Recent Milestones
                  </CardTitle>
                  <CardDescription>Team achievements and celebrations</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  {(data.activity.milestones || []).slice(0, 5).map((milestone, index) => (
                    <div key={milestone.id} className="flex items-center gap-3 p-3 rounded-lg bg-gradient-to-r from-green-50 to-emerald-50">
                      <div className="p-2 bg-green-100 rounded-lg">
                        <Target className="w-4 h-4 text-green-600" />
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-medium">{milestone.description}</p>
                        <div className="flex items-center gap-2 mt-1">
                          <Badge className="text-xs bg-green-100 text-green-700">
                            {milestone.type}
                          </Badge>
                          <span className="text-xs text-slate-600">
                            {new Date(milestone.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                    </div>
                  )) || (
                    <div className="text-center py-8">
                      <Target className="w-12 h-12 text-slate-300 mx-auto mb-4" />
                      <p className="text-slate-600">No milestones detected yet</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="surveys" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {(data.surveys || []).map((survey) => (
                <Card key={survey.id} className="glass-effect shadow-lg border-0">
                  <CardHeader>
                    <CardTitle className="text-lg">{survey.title}</CardTitle>
                    <CardDescription>Response rate: {(parseFloat(survey.responseRate || '0') * 100).toFixed(0)}%</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <div className="w-full bg-slate-200 rounded-full h-2">
                        <div 
                          className="bg-gradient-to-r from-primary-500 to-purple-500 h-2 rounded-full"
                          style={{ width: `${parseFloat(survey.responseRate || '0') * 100}%` }}
                        />
                      </div>
                      <Button className="w-full" size="sm">
                        View Results
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              )) || (
                <Card className="glass-effect shadow-lg border-0 col-span-3">
                  <CardContent className="p-8 text-center">
                    <MessageSquare className="w-12 h-12 text-slate-300 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold mb-2">No Active Surveys</h3>
                    <p className="text-slate-600 mb-4">Create pulse surveys to gather team feedback</p>
                    <Button>Create Survey</Button>
                  </CardContent>
                </Card>
              )}
            </div>
          </TabsContent>

          <TabsContent value="wellness" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Burnout Alerts */}
              <Card className="glass-effect shadow-lg border-0">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <AlertTriangle className="w-5 h-5" />
                    Wellness Alerts
                  </CardTitle>
                  <CardDescription>Team members who may need support</CardDescription>
                </CardHeader>
                <CardContent>
                  {data.alerts.burnout > 0 ? (
                    <div className="space-y-3">
                      {Array.from({ length: data.alerts.burnout }, (_, i) => (
                        <div key={i} className="flex items-center gap-3 p-3 rounded-lg bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200">
                          <AlertTriangle className="w-5 h-5 text-amber-600" />
                          <div className="flex-1">
                            <p className="text-sm font-medium">Burnout Risk Detected</p>
                            <p className="text-xs text-amber-700">Team member showing signs of stress</p>
                          </div>
                          <Button size="sm" className="bg-amber-600 hover:bg-amber-700">
                            Review
                          </Button>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <Heart className="w-12 h-12 text-green-300 mx-auto mb-4" />
                      <p className="text-green-600 font-medium">Team Wellness Looks Good</p>
                      <p className="text-slate-600 text-sm">No concerning patterns detected</p>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Wellness Trends */}
              <Card className="glass-effect shadow-lg border-0">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Activity className="w-5 h-5" />
                    Wellness Trends
                  </CardTitle>
                  <CardDescription>Overall team wellness over time</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={data.metrics.sentimentTrend || []}>
                        <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                        <XAxis dataKey="date" fontSize={12} />
                        <YAxis fontSize={12} />
                        <Tooltip />
                        <Line 
                          type="monotone" 
                          dataKey="sentiment" 
                          stroke="#10b981" 
                          strokeWidth={3}
                          name="Wellness Score"
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}