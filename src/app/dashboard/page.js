'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { homeAPI, aboutAPI, portfolioAPI, servicesAPI, analyticsAPI } from '@/lib/api';
import { 
  Home, 
  User, 
  Briefcase, 
  Settings, 
  ArrowRight, 
  CheckCircle2, 
  XCircle,
  TrendingUp,
  Activity,
  Users,
  Clock,
  FileText,
  CheckSquare,
  BarChart3,
  Loader2,
} from 'lucide-react';
import { cn } from '@/lib/utils';

export default function DashboardPage() {
  const [stats, setStats] = useState({
    home: null,
    about: null,
    portfolio: null,
    services: null,
  });
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [analyticsLoading, setAnalyticsLoading] = useState(true);

  useEffect(() => {
    fetchStats();
    fetchAnalytics();
  }, []);

  const fetchStats = async () => {
    try {
      const [home, about, portfolio, services] = await Promise.all([
        homeAPI.get().catch(() => null),
        aboutAPI.get().catch(() => null),
        portfolioAPI.get().catch(() => null),
        servicesAPI.getAll().catch(() => null),
      ]);

      setStats({
        home: home ? 'Configured' : 'Not Configured',
        about: about ? 'Configured' : 'Not Configured',
        portfolio: portfolio ? `${portfolio.projects?.length || 0} projects` : 'No data',
        services: Array.isArray(services) ? `${services.length} services` : 'No data',
      });
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchAnalytics = async () => {
    try {
      const data = await analyticsAPI.getDashboard();
      setAnalytics(data);
    } catch (error) {
      console.error('Error fetching analytics:', error);
    } finally {
      setAnalyticsLoading(false);
    }
  };

  const getStatusConfig = (status) => {
    if (status === 'Configured' || status?.includes('projects') || status?.includes('services')) {
      return {
        icon: CheckCircle2,
        color: 'text-[#301CA0]',
        bgColor: 'bg-[#301CA0]/10',
        borderColor: 'border-[#301CA0]/20',
        statusText: 'Active',
      };
    }
    return {
      icon: XCircle,
      color: 'text-[#F1E2E2]',
      bgColor: 'bg-[#F1E2E2]/30',
      borderColor: 'border-[#F1E2E2]/40',
      statusText: 'Pending',
    };
  };

  const statCards = [
    {
      title: 'Home Page',
      description: stats.home,
      icon: Home,
      href: '/dashboard/home',
      gradient: 'from-[#301CA0] to-[#2a1a8a]',
    },
    {
      title: 'About Page',
      description: stats.about,
      icon: User,
      href: '/dashboard/about',
      gradient: 'from-[#301CA0] to-[#5fa0ba]',
    },
    {
      title: 'Portfolio',
      description: stats.portfolio,
      icon: Briefcase,
      href: '/dashboard/portfolio',
      gradient: 'from-[#301CA0] to-[#2a1a8a]',
    },
    {
      title: 'Services',
      description: stats.services,
      icon: Settings,
      href: '/dashboard/services',
      gradient: 'from-[#301CA0] to-[#5fa0ba]',
    },
  ];

  if (loading || analyticsLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-8 w-8 animate-spin text-[#301CA0]" />
          <p className="text-sm text-muted-foreground">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header Section */}
      <div className="space-y-2">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-xl bg-gradient-to-br from-[#301CA0] to-[#2a1a8a] shadow-lg shadow-[#301CA0]/20">
            <Activity className="h-6 w-6 text-white" />
          </div>
    <div>
            <h1 className="text-xl font-bold tracking-tight bg-gradient-to-r from-[#301CA0] to-[#2a1a8a] bg-clip-text text-transparent">
              Dashboard
            </h1>
            <p className="text-muted-foreground mt-1">
              Welcome back! Monitor your system performance and manage content.
        </p>
          </div>
        </div>
      </div>

      {/* Analytics KPIs */}
      {analytics && (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card className="border-2 border-[#F1E2E2] hover:shadow-lg transition-shadow">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <Users className="h-4 w-4 text-[#301CA0]" />
                Total Employees
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-xl font-bold text-[#301CA0]">{analytics.kpis.totalEmployees}</div>
              <p className="text-xs text-muted-foreground mt-1">
                +{analytics.kpis.newEmployeesThisMonth} this month
              </p>
            </CardContent>
          </Card>

          <Card className="border-2 border-[#F1E2E2] hover:shadow-lg transition-shadow">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <Clock className="h-4 w-4 text-emerald-600" />
                Attendance Rate
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-xl font-bold text-emerald-600">{analytics.kpis.attendanceRate}%</div>
              <p className="text-xs text-muted-foreground mt-1">Today's attendance</p>
            </CardContent>
          </Card>

          <Card className="border-2 border-[#F1E2E2] hover:shadow-lg transition-shadow">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <FileText className="h-4 w-4 text-blue-600" />
                Pending Timesheets
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-xl font-bold text-blue-600">{analytics.kpis.pendingTimesheets}</div>
              <p className="text-xs text-muted-foreground mt-1">
                {analytics.kpis.approvedTimesheetsThisMonth} approved this month
              </p>
            </CardContent>
          </Card>

          <Card className="border-2 border-[#F1E2E2] hover:shadow-lg transition-shadow">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <CheckSquare className="h-4 w-4 text-purple-600" />
                Task Completion
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-xl font-bold text-purple-600">{analytics.kpis.taskCompletionRate}%</div>
              <p className="text-xs text-muted-foreground mt-1">
                {analytics.kpis.completedTasks}/{analytics.kpis.totalTasks} tasks
                {analytics.kpis.overdueTasks > 0 && (
                  <span className="text-red-600 ml-1">({analytics.kpis.overdueTasks} overdue)</span>
                )}
              </p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Trends Section */}
      {analytics && analytics.trends && (
        <div className="grid gap-4 md:grid-cols-2">
          {/* Attendance Trend */}
          <Card className="border-2 border-[#F1E2E2]">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5 text-[#301CA0]" />
                Attendance Trend (Last 7 Days)
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {analytics.trends.attendanceTrend.map((day, idx) => {
                  const total = day.present + day.absent;
                  const presentPercent = total > 0 ? (day.present / total) * 100 : 0;
                  return (
                    <div key={idx} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-muted-foreground">
                          {new Date(day.date).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
                        </span>
                        <span className="font-medium">
                          {day.present} present, {day.absent} absent
                        </span>
                      </div>
                      <div className="h-2 bg-[#F1E2E2] rounded-full overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-[#301CA0] to-[#2a1a8a] transition-all"
                          style={{ width: `${presentPercent}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          {/* Task Status Distribution */}
          <Card className="border-2 border-[#F1E2E2]">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5 text-[#301CA0]" />
                Task Status Distribution
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {Object.entries(analytics.trends.taskStatusDistribution).map(([status, count]) => {
                  const total = Object.values(analytics.trends.taskStatusDistribution).reduce((a, b) => a + b, 0);
                  const percent = total > 0 ? (count / total) * 100 : 0;
                  const statusColors = {
                    pending: 'bg-gray-500',
                    'in-progress': 'bg-blue-500',
                    completed: 'bg-emerald-500',
                    'on-hold': 'bg-amber-500',
                    cancelled: 'bg-red-500',
                  };
                  return (
                    <div key={status} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="capitalize text-muted-foreground">{status.replace('-', ' ')}</span>
                        <span className="font-medium">{count} ({percent.toFixed(1)}%)</span>
                      </div>
                      <div className="h-2 bg-[#F1E2E2] rounded-full overflow-hidden">
                        <div
                          className={cn("h-full transition-all", statusColors[status] || 'bg-gray-500')}
                          style={{ width: `${percent}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* CMS Content Stats */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {statCards.map((card) => {
          const statusConfig = getStatusConfig(card.description);
          const StatusIcon = statusConfig.icon;
          
          return (
            <Link key={card.title} href={card.href}>
              <Card className="group relative overflow-hidden border-2 border-[#F1E2E2] transition-all duration-300 hover:shadow-xl hover:shadow-[#301CA0]/10 hover:scale-[1.02] hover:border-[#301CA0]/50 cursor-pointer bg-white dark:bg-gray-900">
                <div className={cn(
                  "absolute inset-0 bg-gradient-to-br opacity-0 group-hover:opacity-[0.03] transition-opacity duration-300",
                  card.gradient
                )} />
                
                <CardHeader className="relative">
                  <div className="flex items-start justify-between">
                    <div className="space-y-1">
                      <CardTitle className="text-base font-semibold text-gray-800 dark:text-gray-100">
                        {card.title}
                      </CardTitle>
                      <CardDescription className="text-xs text-gray-500">
                        Content Management
                      </CardDescription>
                    </div>
                    <div className={cn(
                      "p-3 rounded-xl bg-gradient-to-br shadow-md shadow-[#301CA0]/20",
                      card.gradient
                    )}>
                      <card.icon className="h-5 w-5 text-white" />
                    </div>
                  </div>
                </CardHeader>
                
                <CardContent className="relative space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="space-y-1">
                      <p className="text-xl font-bold text-gray-900 dark:text-white">
                        {card.description}
                      </p>
                      <div className="flex items-center gap-2">
                        <div className={cn(
                          "flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border",
                          statusConfig.bgColor,
                          statusConfig.color,
                          statusConfig.borderColor
                        )}>
                          <StatusIcon className="h-3 w-3" />
                          <span>{statusConfig.statusText}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2 pt-3 border-t border-[#F1E2E2]">
                    <span className="text-sm font-semibold text-[#301CA0] group-hover:underline">
                      Manage Section
                    </span>
                    <ArrowRight className="h-4 w-4 text-[#301CA0] transition-transform group-hover:translate-x-1" />
                  </div>
                </CardContent>
              </Card>
            </Link>
          );
        })}
      </div>

      {/* Quick Actions & System Status */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card className="border-2 border-[#F1E2E2] bg-white dark:bg-gray-900">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-[#301CA0]">
              <div className="p-2 rounded-lg bg-[#301CA0]/10">
                <TrendingUp className="h-5 w-5 text-[#301CA0]" />
              </div>
              Quick Actions
            </CardTitle>
            <CardDescription>
              Common tasks and shortcuts
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-3">
              <Link href="/dashboard/employees">
                <Button variant="outline" className="w-full justify-start h-auto py-3 border-[#F1E2E2] hover:border-[#301CA0] hover:bg-[#301CA0]/5 transition-all">
                  <Users className="h-4 w-4 mr-2 text-[#301CA0]" />
                  <div className="text-left">
                    <div className="font-medium text-sm text-gray-800">Employees</div>
                    <div className="text-xs text-muted-foreground">Manage team</div>
                  </div>
                </Button>
              </Link>
              <Link href="/dashboard/announcements">
                <Button variant="outline" className="w-full justify-start h-auto py-3 border-[#F1E2E2] hover:border-[#301CA0] hover:bg-[#301CA0]/5 transition-all">
                  <Activity className="h-4 w-4 mr-2 text-[#301CA0]" />
                  <div className="text-left">
                    <div className="font-medium text-sm text-gray-800">Announcements</div>
                    <div className="text-xs text-muted-foreground">Communicate</div>
                  </div>
                </Button>
              </Link>
              <Link href="/dashboard/offer-letters">
                <Button variant="outline" className="w-full justify-start h-auto py-3 border-[#F1E2E2] hover:border-[#301CA0] hover:bg-[#301CA0]/5 transition-all">
                  <FileText className="h-4 w-4 mr-2 text-[#301CA0]" />
                  <div className="text-left">
                    <div className="font-medium text-sm text-gray-800">Offer Letters</div>
                    <div className="text-xs text-muted-foreground">Create offers</div>
                  </div>
                </Button>
              </Link>
              <Link href="/dashboard/company-settings">
                <Button variant="outline" className="w-full justify-start h-auto py-3 border-[#F1E2E2] hover:border-[#301CA0] hover:bg-[#301CA0]/5 transition-all">
                  <Settings className="h-4 w-4 mr-2 text-[#301CA0]" />
                  <div className="text-left">
                    <div className="font-medium text-sm text-gray-800">Settings</div>
                    <div className="text-xs text-muted-foreground">Configure</div>
                  </div>
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>

        <Card className="border-2 border-[#F1E2E2] bg-white dark:bg-gray-900">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-[#301CA0]">
              <div className="p-2 rounded-lg bg-[#301CA0]/10">
                <Activity className="h-5 w-5 text-[#301CA0]" />
              </div>
              System Status
            </CardTitle>
            <CardDescription>
              Current system information
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-3 rounded-lg bg-[#F1E2E2]/30 border border-[#F1E2E2]">
                <div className="flex items-center gap-3">
                  <div className="h-2.5 w-2.5 rounded-full bg-[#301CA0] animate-pulse shadow-sm shadow-[#301CA0]/50" />
                  <span className="text-sm font-medium text-gray-800">API Status</span>
                </div>
                <span className="text-sm text-[#301CA0] font-medium">Online</span>
              </div>
              <div className="flex items-center justify-between p-3 rounded-lg bg-[#F1E2E2]/30 border border-[#F1E2E2]">
                <div className="flex items-center gap-3">
                  <div className="h-2.5 w-2.5 rounded-full bg-[#301CA0] shadow-sm shadow-[#301CA0]/50" />
                  <span className="text-sm font-medium text-gray-800">Database</span>
                </div>
                <span className="text-sm text-[#301CA0] font-medium">Connected</span>
              </div>
              <div className="flex items-center justify-between p-3 rounded-lg bg-[#F1E2E2]/30 border border-[#F1E2E2]">
                <div className="flex items-center gap-3">
                  <div className="h-2.5 w-2.5 rounded-full bg-[#301CA0] shadow-sm shadow-[#301CA0]/50" />
                  <span className="text-sm font-medium text-gray-800">Authentication</span>
                </div>
                <span className="text-sm text-[#301CA0] font-medium">Active</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
