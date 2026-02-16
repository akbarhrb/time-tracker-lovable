import { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import { DashboardLayout } from "@/components/DashboardLayout";
import { PartnerSidebar } from "@/components/sidebars/PartnerSidebar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { AppBreadcrumb } from "@/components/AppBreadcrumb";
import { useTranslation } from "@/hooks/useTranslation";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, ResponsiveContainer, AreaChart, Area, Legend } from "recharts";
import { cn } from "@/lib/utils";
import { 
  TrendingUp, 
  Clock, 
  Users, 
  Download, 
  FileText, 
  Target,
  AlertCircle,
  CheckCircle,
  BarChart3,
  PieChart as PieChartIcon,
  MapPin
} from "lucide-react";
import { regionLabels, type Region, type Client } from "@/types";

const PartnerDashboard = () => {
  const { t, language } = useTranslation();
  const location = useLocation();
  const [currentView, setCurrentView] = useState<"overview" | "time" | "clients" | "analytics">("overview");

  // Mock current user's assigned region
  const currentUserRegion: Region = "central";

  useEffect(() => {
    const hash = location.hash.replace('#', '');
    if (hash && ['overview', 'time', 'clients', 'analytics'].includes(hash)) {
      setCurrentView(hash as "overview" | "time" | "clients" | "analytics");
    } else if (!hash) {
      setCurrentView("overview");
    }
  }, [location.hash]);

  // Mock clients data with regions
  const allClients: (Client & { rating: number; status: string })[] = [
    { id: "1", name: "ABC Corporation", contact: "John Smith", email: "john@abc.com", phone: "+966 50 123 4567", region: "central", industry: "Financial Services", subActivity: "Investment Banking", accountingStandards: "IFRS", projects: 5, rating: 4.6, status: "Excellent" },
    { id: "2", name: "XYZ Limited", contact: "Sarah Ahmed", email: "sarah@xyz.com", phone: "+966 50 234 5678", region: "eastern", industry: "Manufacturing", subActivity: "Automotive Parts", accountingStandards: "SOCPA", projects: 3, rating: 4.4, status: "Very Good" },
    { id: "3", name: "DEF Industries", contact: "Mohammed Ali", email: "ali@def.com", phone: "+966 50 345 6789", region: "central", industry: "Retail", subActivity: "E-commerce", accountingStandards: "IFRS", projects: 4, rating: 4.0, status: "Good" },
    { id: "4", name: "GHI Enterprises", contact: "Fatima Hassan", email: "fatima@ghi.com", phone: "+966 50 456 7890", region: "western", industry: "Healthcare", subActivity: "Medical Equipment", accountingStandards: "GAAP", projects: 6, rating: 3.6, status: "Fair" },
    { id: "5", name: "JKL Services", contact: "Omar Khan", email: "omar@jkl.com", phone: "+966 50 567 8901", region: "central", industry: "Consulting", subActivity: "Business Advisory", accountingStandards: "IFRS", projects: 2, rating: 4.8, status: "Excellent" },
  ];

  // Filter clients by user's assigned region
  const filteredClients = allClients.filter(client => client.region === currentUserRegion);

  // Mock projects data with regions for metrics
  const allProjects = [
    { id: "1", name: "Annual Audit 2024", clientRegion: "central", status: "in-progress", progress: 65, hours: 325 },
    { id: "2", name: "Tax Filing Q4", clientRegion: "eastern", status: "completed", progress: 100, hours: 120 },
    { id: "3", name: "Financial Review", clientRegion: "central", status: "delayed", progress: 45, hours: 90 },
    { id: "4", name: "Feasibility Study", clientRegion: "western", status: "pending", progress: 15, hours: 50 },
    { id: "5", name: "Compliance Check", clientRegion: "central", status: "in-progress", progress: 30, hours: 75 },
  ];

  // Filter projects by user's assigned region
  const filteredProjects = allProjects.filter(project => project.clientRegion === currentUserRegion);

  // Calculate region-filtered metrics
  const regionCompletedProjects = filteredProjects.filter(p => p.status === "completed").length;
  const regionTotalProjects = filteredProjects.length;
  const regionCompletionRate = regionTotalProjects > 0 ? Math.round((regionCompletedProjects / regionTotalProjects) * 100) : 0;
  const regionOnTimeProjects = filteredProjects.filter(p => p.status !== "delayed").length;
  const regionOnTimeRate = regionTotalProjects > 0 ? Math.round((regionOnTimeProjects / regionTotalProjects) * 100) : 0;
  const regionTotalHours = filteredProjects.reduce((sum, p) => sum + p.hours, 0);
  const regionAvgHoursPerProject = regionTotalProjects > 0 ? Math.round(regionTotalHours / regionTotalProjects) : 0;

  const text = {
    dashboard: language === "en" ? "Partner Dashboard" : "لوحة تحكم الشريك",
    kpis: language === "en" ? "Key Performance Indicators" : "مؤشرات الأداء الرئيسية",
    projectCompletion: language === "en" ? "Project Completion Rate" : "معدل إنجاز المشاريع",
    onTimeDelivery: language === "en" ? "On-Time Delivery" : "التسليم في الوقت المحدد",
    avgHoursPerProject: language === "en" ? "Avg Hours per Project" : "متوسط الساعات لكل مشروع",
    teamUtilization: language === "en" ? "Team Utilization" : "استخدام الفريق",
    exportReport: language === "en" ? "Export Report" : "تصدير التقرير",
    projectPerformance: language === "en" ? "Project Performance" : "أداء المشاريع",
    employeePerformance: language === "en" ? "Employee Performance" : "أداء الموظفين",
    overview: language === "en" ? "Overview" : "نظرة عامة",
    financial: language === "en" ? "Financial" : "المالية",
    timeTracking: language === "en" ? "Time Tracking" : "تتبع الوقت",
    clients: language === "en" ? "Clients" : "العملاء",
    analytics: language === "en" ? "Analytics" : "التحليلات",
    activeProjects: language === "en" ? "Active Projects" : "المشاريع النشطة",
    projectName: language === "en" ? "Project Name" : "اسم المشروع",
    status: language === "en" ? "Status" : "الحالة",
    client: language === "en" ? "Client" : "العميل",
    projectCount: language === "en" ? "Projects" : "المشاريع",
    timeDistribution: language === "en" ? "Time Distribution" : "توزيع الوقت",
    activity: language === "en" ? "Activity" : "النشاط",
    hours: language === "en" ? "Hours" : "الساعات",
    percentage: language === "en" ? "Percentage" : "النسبة المئوية",
    scopeCompletion: language === "en" ? "Scope Completion" : "إنجاز النطاق",
    scope: language === "en" ? "Scope" : "النطاق",
    completed: language === "en" ? "Completed" : "مكتمل",
    inProgress: language === "en" ? "In Progress" : "قيد التنفيذ",
    pending: language === "en" ? "Pending" : "معلق",
    clientSatisfaction: language === "en" ? "Client Satisfaction" : "رضا العملاء",
    rating: language === "en" ? "Rating" : "التقييم",
    monthlyTrends: language === "en" ? "Monthly Trends" : "الاتجاهات الشهرية",
    projectStatus: language === "en" ? "Project Status Distribution" : "توزيع حالة المشاريع",
    employeePerProject: language === "en" ? "Employee Performance per Project" : "أداء الموظفين لكل مشروع",
    employee: language === "en" ? "Employee" : "الموظف",
    project: language === "en" ? "Project" : "المشروع",
    hoursLogged: language === "en" ? "Hours Logged" : "الساعات المسجلة",
    completion: language === "en" ? "Completion" : "الإنجاز",
    yourRegion: language === "en" ? "Your Region" : "منطقتك",
    region: language === "en" ? "Region" : "المنطقة",
  };

  // Chart data - filtered by region
  const projectStatusData = [
    { name: language === "en" ? "Completed" : "مكتمل", value: filteredProjects.filter(p => p.status === "completed").length, color: "hsl(var(--success))" },
    { name: language === "en" ? "In Progress" : "قيد التنفيذ", value: filteredProjects.filter(p => p.status === "in-progress").length, color: "hsl(var(--accent))" },
    { name: language === "en" ? "Delayed" : "متأخر", value: filteredProjects.filter(p => p.status === "delayed").length, color: "hsl(var(--destructive))" },
    { name: language === "en" ? "Pending" : "معلق", value: filteredProjects.filter(p => p.status === "pending").length, color: "hsl(var(--muted))" },
  ];

  const monthlyProjectsData = [
    { month: "Jan", hours: 280, projects: 12 },
    { month: "Feb", hours: 320, projects: 14 },
    { month: "Mar", hours: 295, projects: 13 },
    { month: "Apr", hours: 380, projects: 16 },
    { month: "May", hours: 340, projects: 15 },
    { month: "Jun", hours: 420, projects: 18 },
  ];

  const timeDistributionData = [
    { name: language === "en" ? "Client Meetings" : "اجتماعات", hours: 485, percentage: 25, color: "hsl(var(--accent))" },
    { name: language === "en" ? "Project Planning" : "تخطيط المشاريع", hours: 648, percentage: 33, color: "hsl(var(--success))" },
    { name: language === "en" ? "Report Writing" : "كتابة تقارير", hours: 388, percentage: 20, color: "hsl(var(--warning))" },
    { name: language === "en" ? "Compliance" : "امتثال", hours: 292, percentage: 15, color: "hsl(var(--primary))" },
    { name: language === "en" ? "Admin" : "إدارية", hours: 135, percentage: 7, color: "hsl(var(--muted))" },
  ];

  const teamUtilizationData = [
    { name: "Ahmed Hassan", utilization: 98 },
    { name: "Sarah Ali", utilization: 95 },
    { name: "Mohammed Khan", utilization: 92 },
    { name: "Fatima Omar", utilization: 85 },
    { name: "Omar Ali", utilization: 78 },
  ];
  
  // Employee per project data - filtered by region
  const employeeProjectData = filteredProjects.map(project => ({
    employee: "Ahmed Hassan",
    project: project.name,
    hours: project.hours,
    completion: project.progress,
    status: project.status
  }));

  const getRatingColor = (rating: number) => {
    if (rating >= 4.5) return "text-success";
    if (rating >= 4.0) return "text-accent";
    if (rating >= 3.5) return "text-warning";
    return "text-destructive";
  };

  const getStatusIcon = (status: string) => {
    if (status === "Excellent" || status === "Very Good") return <CheckCircle className="h-4 w-4" />;
    return <AlertCircle className="h-4 w-4" />;
  };

  return (
    <DashboardLayout 
      sidebar={<PartnerSidebar />}
      title={t("partnerDashboard")}
      actions={
        <Button variant="secondary" className="gap-2 hidden md:flex">
          <Download className="h-4 w-4" />
          {t("exportReport")}
        </Button>
      }
    >
      <div className="container mx-auto px-4 py-8 space-y-6">
        <AppBreadcrumb 
          items={[
            { label: t("partnerDashboard"), href: "/dashboard/partner" },
            { label: text[currentView as keyof typeof text] || t("overview") }
          ]} 
        />

        {/* Region indicator */}
        <Card className="border-primary/50 bg-primary/5">
          <CardContent className="py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <MapPin className="h-5 w-5 text-primary" />
                <div>
                  <p className="font-medium">{text.yourRegion}: {regionLabels[currentUserRegion][language]}</p>
                  <p className="text-sm text-muted-foreground">
                    {language === "en" 
                      ? "Data filtered by your assigned region"
                      : "البيانات مصفاة حسب المنطقة المخصصة لك"
                    }
                  </p>
                </div>
              </div>
              <Badge variant="outline" className="gap-1">
                <MapPin className="h-3 w-3" />
                {regionLabels[currentUserRegion][language]}
              </Badge>
            </div>
          </CardContent>
        </Card>

        {/* OVERVIEW TAB */}
        {currentView === "overview" && (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold">{t("kpis")}</h2>
            
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium">{t("projectCompletion")}</CardTitle>
                  <TrendingUp className="h-4 w-4 text-success" />
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-success">{regionCompletionRate}%</div>
                  <div className="h-2 bg-secondary rounded-full mt-3">
                    <div className="h-full bg-success rounded-full" style={{ width: `${regionCompletionRate}%` }} />
                  </div>
                  <p className="text-xs text-muted-foreground mt-2">
                    {regionCompletedProjects}/{regionTotalProjects} {language === "en" ? "projects completed" : "مشاريع مكتملة"}
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium">{t("onTimeDelivery")}</CardTitle>
                  <Clock className="h-4 w-4 text-accent" />
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-accent">{regionOnTimeRate}%</div>
                  <div className="h-2 bg-secondary rounded-full mt-3">
                    <div className="h-full bg-accent rounded-full" style={{ width: `${regionOnTimeRate}%` }} />
                  </div>
                  <p className="text-xs text-muted-foreground mt-2">
                    {regionOnTimeProjects}/{regionTotalProjects} {language === "en" ? "on schedule" : "في الموعد"}
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium">{t("avgHoursPerProject")}</CardTitle>
                  <Clock className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold">{regionAvgHoursPerProject}</div>
                  <p className="text-xs text-muted-foreground mt-2">
                    {regionTotalHours} {language === "en" ? "total hours logged" : "إجمالي الساعات المسجلة"}
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium">{t("teamUtilization")}</CardTitle>
                  <Users className="h-4 w-4 text-warning" />
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-warning">78%</div>
                  <div className="h-2 bg-secondary rounded-full mt-3">
                    <div className="h-full bg-warning rounded-full" style={{ width: "78%" }} />
                  </div>
                  <p className="text-xs text-muted-foreground mt-2">
                    {language === "en" ? "24 active employees" : "24 موظف نشط"}
                  </p>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <BarChart3 className="h-5 w-5" />
                    {text.projectStatus}
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-6">
                  <ChartContainer
                    config={{
                      value: { label: "Projects", color: "hsl(var(--primary))" },
                    }}
                    className="h-[300px] w-full"
                  >
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={projectStatusData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="name" />
                        <YAxis />
                        <ChartTooltip content={<ChartTooltipContent />} />
                        <Bar dataKey="value" radius={[8, 8, 0, 0]}>
                          {projectStatusData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </ChartContainer>
              </CardContent>
            </Card>

            <div className="grid md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>{text.projectPerformance}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <div className="flex justify-between text-sm mb-2">
                      <span>Annual Audit 2024</span>
                      <span className="font-medium">65%</span>
                    </div>
                    <div className="h-2 bg-secondary rounded-full">
                      <div className="h-full bg-accent rounded-full" style={{ width: "65%" }} />
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between text-sm mb-2">
                      <span>Tax Filing Q4</span>
                      <span className="font-medium">100%</span>
                    </div>
                    <div className="h-2 bg-secondary rounded-full">
                      <div className="h-full bg-success rounded-full" style={{ width: "100%" }} />
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between text-sm mb-2">
                      <span>Financial Review</span>
                      <span className="font-medium">45%</span>
                    </div>
                    <div className="h-2 bg-secondary rounded-full">
                      <div className="h-full bg-warning rounded-full" style={{ width: "45%" }} />
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between text-sm mb-2">
                      <span>Compliance Check</span>
                      <span className="font-medium">15%</span>
                    </div>
                    <div className="h-2 bg-secondary rounded-full">
                      <div className="h-full bg-destructive rounded-full" style={{ width: "15%" }} />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>{text.employeePerformance}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex justify-between items-center p-3 bg-muted rounded-lg">
                    <div>
                      <p className="font-medium">Ahmed Hassan</p>
                      <p className="text-sm text-muted-foreground">156 hours this month</p>
                    </div>
                    <div className="text-2xl font-bold text-success">98%</div>
                  </div>
                  <div className="flex justify-between items-center p-3 bg-muted rounded-lg">
                    <div>
                      <p className="font-medium">Sarah Ali</p>
                      <p className="text-sm text-muted-foreground">142 hours this month</p>
                    </div>
                    <div className="text-2xl font-bold text-success">95%</div>
                  </div>
                  <div className="flex justify-between items-center p-3 bg-muted rounded-lg">
                    <div>
                      <p className="font-medium">Mohammed Khan</p>
                      <p className="text-sm text-muted-foreground">138 hours this month</p>
                    </div>
                    <div className="text-2xl font-bold text-accent">92%</div>
                  </div>
                  <div className="flex justify-between items-center p-3 bg-muted rounded-lg">
                    <div>
                      <p className="font-medium">Fatima Omar</p>
                      <p className="text-sm text-muted-foreground">128 hours this month</p>
                    </div>
                    <div className="text-2xl font-bold text-warning">85%</div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        )}

        {/* TIME TRACKING TAB */}
        {currentView === "time" && (
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <PieChartIcon className="h-5 w-5" />
                  {text.timeDistribution}
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                <ChartContainer
                  config={{
                    hours: { label: "Hours", color: "hsl(var(--primary))" },
                  }}
                  className="h-[350px] w-full"
                >
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={timeDistributionData}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, percentage }) => `${name}: ${percentage}%`}
                        outerRadius={100}
                        fill="#8884d8"
                        dataKey="hours"
                      >
                        {timeDistributionData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <ChartTooltip content={<ChartTooltipContent />} />
                    </PieChart>
                  </ResponsiveContainer>
                </ChartContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Clock className="h-5 w-5" />
                  {text.timeDistribution} - {language === "en" ? "Detailed" : "تفصيلي"}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>{text.activity}</TableHead>
                      <TableHead className="text-right">{text.hours}</TableHead>
                      <TableHead className="text-right">{text.percentage}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {timeDistributionData.map((activity, idx) => (
                      <TableRow key={idx}>
                        <TableCell className="font-medium">{activity.name}</TableCell>
                        <TableCell className="text-right">{activity.hours}</TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center gap-2 justify-end">
                            <div className="h-2 w-32 bg-secondary rounded-full">
                              <div className="h-full rounded-full" style={{ width: `${activity.percentage}%`, backgroundColor: activity.color }} />
                            </div>
                            {activity.percentage}%
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Target className="h-5 w-5" />
                  {text.scopeCompletion}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>{text.scope}</TableHead>
                      <TableHead className="text-right">{text.completed}</TableHead>
                      <TableHead className="text-right">{text.inProgress}</TableHead>
                      <TableHead className="text-right">{text.pending}</TableHead>
                      <TableHead className="text-right">{text.hours}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    <TableRow>
                      <TableCell className="font-medium">Financial Statement Prep</TableCell>
                      <TableCell className="text-right">
                        <span className="text-success font-medium">45</span>
                      </TableCell>
                      <TableCell className="text-right">
                        <span className="text-warning font-medium">12</span>
                      </TableCell>
                      <TableCell className="text-right">
                        <span className="text-muted-foreground">8</span>
                      </TableCell>
                      <TableCell className="text-right">982 hrs</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell className="font-medium">Internal Controls Review</TableCell>
                      <TableCell className="text-right">
                        <span className="text-success font-medium">28</span>
                      </TableCell>
                      <TableCell className="text-right">
                        <span className="text-warning font-medium">8</span>
                      </TableCell>
                      <TableCell className="text-right">
                        <span className="text-muted-foreground">5</span>
                      </TableCell>
                      <TableCell className="text-right">625 hrs</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell className="font-medium">Compliance Verification</TableCell>
                      <TableCell className="text-right">
                        <span className="text-success font-medium">32</span>
                      </TableCell>
                      <TableCell className="text-right">
                        <span className="text-warning font-medium">6</span>
                      </TableCell>
                      <TableCell className="text-right">
                        <span className="text-muted-foreground">3</span>
                      </TableCell>
                      <TableCell className="text-right">548 hrs</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell className="font-medium">Tax Documentation</TableCell>
                      <TableCell className="text-right">
                        <span className="text-success font-medium">52</span>
                      </TableCell>
                      <TableCell className="text-right">
                        <span className="text-warning font-medium">15</span>
                      </TableCell>
                      <TableCell className="text-right">
                        <span className="text-muted-foreground">12</span>
                      </TableCell>
                      <TableCell className="text-right">1,093 hrs</TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </div>
        )}

        {/* CLIENTS TAB */}
        {currentView === "clients" && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold">{text.clients}</h2>
              <Badge variant="secondary">
                {filteredClients.length} {language === "en" ? "clients in" : "عملاء في"} {regionLabels[currentUserRegion][language]}
              </Badge>
            </div>
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-5 w-5" />
                  {text.clientSatisfaction}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>{text.client}</TableHead>
                      <TableHead>{text.region}</TableHead>
                      <TableHead className="text-right">{text.rating}</TableHead>
                      <TableHead className="text-right">{text.projectCount}</TableHead>
                      <TableHead className="text-right">{text.status}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredClients.map((client) => (
                      <TableRow key={client.id}>
                        <TableCell className="font-medium">{client.name}</TableCell>
                        <TableCell>
                          <Badge variant="default">
                            {regionLabels[client.region][language]}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center gap-2 justify-end">
                            <div className="h-2 w-20 bg-secondary rounded-full">
                              <div 
                                className={cn(
                                  "h-full rounded-full",
                                  client.rating >= 4.5 ? "bg-success" : client.rating >= 4.0 ? "bg-accent" : "bg-warning"
                                )} 
                                style={{ width: `${(client.rating / 5) * 100}%` }} 
                              />
                            </div>
                            <span className={cn("font-medium", getRatingColor(client.rating))}>
                              {client.rating}/5
                            </span>
                          </div>
                        </TableCell>
                        <TableCell className="text-right">{client.projects}</TableCell>
                        <TableCell className="text-right">
                          <span className={cn("inline-flex items-center gap-1", getRatingColor(client.rating))}>
                            {getStatusIcon(client.status)}
                            {client.status}
                          </span>
                        </TableCell>
                      </TableRow>
                    ))}
                    {filteredClients.length === 0 && (
                      <TableRow>
                        <TableCell colSpan={5} className="text-center text-muted-foreground py-8">
                          {language === "en" ? "No clients in your region" : "لا يوجد عملاء في منطقتك"}
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </div>
        )}

        {/* ANALYTICS TAB */}
        {currentView === "analytics" && (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold">{text.analytics}</h2>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Target className="h-5 w-5" />
                  {language === "en" ? "Team Utilization %" : "نسبة استخدام الفريق"}
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                <ChartContainer
                  config={{
                    utilization: { label: "Utilization", color: "hsl(var(--primary))" },
                  }}
                  className="h-[300px] w-full"
                >
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={teamUtilizationData} layout="vertical">
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis type="number" domain={[0, 100]} />
                      <YAxis dataKey="name" type="category" width={120} />
                      <ChartTooltip content={<ChartTooltipContent />} />
                      <Bar dataKey="utilization" fill="hsl(var(--primary))" radius={[0, 8, 8, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </ChartContainer>
              </CardContent>
            </Card>

            <div className="grid md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <PieChartIcon className="h-5 w-5" />
                    {text.projectStatus}
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-6">
                  <ChartContainer
                    config={{
                      value: { label: "Projects", color: "hsl(var(--primary))" },
                    }}
                    className="h-[300px] w-full"
                  >
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={projectStatusData}
                          cx="50%"
                          cy="50%"
                          innerRadius={60}
                          outerRadius={90}
                          fill="#8884d8"
                          paddingAngle={5}
                          dataKey="value"
                          label
                        >
                          {projectStatusData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <ChartTooltip content={<ChartTooltipContent />} />
                      </PieChart>
                    </ResponsiveContainer>
                  </ChartContainer>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <BarChart3 className="h-5 w-5" />
                    {language === "en" ? "Monthly Projects" : "المشاريع الشهرية"}
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-6">
                  <ChartContainer
                    config={{
                      projects: { label: "Projects", color: "hsl(var(--accent))" },
                    }}
                    className="h-[300px] w-full"
                  >
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={monthlyProjectsData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="month" />
                        <YAxis />
                        <ChartTooltip content={<ChartTooltipContent />} />
                        <Bar dataKey="projects" fill="hsl(var(--accent))" radius={[8, 8, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </ChartContainer>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5" />
                  {text.monthlyTrends}
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                <ChartContainer
                  config={{
                    hours: { label: "Hours", color: "hsl(var(--accent))" },
                    projects: { label: "Projects", color: "hsl(var(--primary))" },
                  }}
                  className="h-[350px] w-full"
                >
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={monthlyProjectsData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="month" />
                      <YAxis />
                      <ChartTooltip content={<ChartTooltipContent />} />
                      <Legend />
                      <Area type="monotone" dataKey="hours" stackId="1" stroke="hsl(var(--accent))" fill="hsl(var(--accent))" fillOpacity={0.6} />
                      <Area type="monotone" dataKey="projects" stackId="2" stroke="hsl(var(--primary))" fill="hsl(var(--primary))" fillOpacity={0.6} />
                    </AreaChart>
                  </ResponsiveContainer>
                </ChartContainer>
              </CardContent>
            </Card>
            
            {/* Employee per Project Report */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-5 w-5" />
                  {text.employeePerProject}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>{text.employee}</TableHead>
                      <TableHead>{text.project}</TableHead>
                      <TableHead className="text-right">{text.hoursLogged}</TableHead>
                      <TableHead className="text-right">{text.completion}</TableHead>
                      <TableHead>{text.status}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {employeeProjectData.map((entry, idx) => (
                      <TableRow key={idx}>
                        <TableCell className="font-medium">{entry.employee}</TableCell>
                        <TableCell>{entry.project}</TableCell>
                        <TableCell className="text-right">{entry.hours} hrs</TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center gap-2 justify-end">
                            <div className="h-2 w-20 bg-secondary rounded-full">
                              <div 
                                className={cn(
                                  "h-full rounded-full",
                                  entry.completion >= 80 ? "bg-success" :
                                  entry.completion >= 50 ? "bg-accent" :
                                  entry.completion >= 30 ? "bg-warning" :
                                  "bg-destructive"
                                )}
                                style={{ width: `${entry.completion}%` }} 
                              />
                            </div>
                            {entry.completion}%
                          </div>
                        </TableCell>
                        <TableCell>
                          {entry.status === "completed" && (
                            <div className="flex items-center gap-1 text-success">
                              <CheckCircle className="h-4 w-4" />
                              <span className="text-sm">
                                {language === "en" ? "Completed" : "مكتمل"}
                              </span>
                            </div>
                          )}
                          {entry.status === "in-progress" && (
                            <div className="flex items-center gap-1 text-accent">
                              <Clock className="h-4 w-4" />
                              <span className="text-sm">
                                {language === "en" ? "In Progress" : "قيد التنفيذ"}
                              </span>
                            </div>
                          )}
                          {entry.status === "delayed" && (
                            <div className="flex items-center gap-1 text-destructive">
                              <AlertCircle className="h-4 w-4" />
                              <span className="text-sm">
                                {language === "en" ? "Delayed" : "متأخر"}
                              </span>
                            </div>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default PartnerDashboard;
