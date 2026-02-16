import { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import { DashboardLayout } from "@/components/DashboardLayout";
import { EmployeeSidebar } from "@/components/sidebars/EmployeeSidebar";
import { EmployeeHeader } from "@/components/EmployeeHeader";
import { EnhancedTimeTracker } from "@/components/EnhancedTimeTracker";
import { EditableTimesheetMatrix } from "@/components/EditableTimesheetMatrix";
import { ProjectCard } from "@/components/ProjectCard";
import { EarningsReport } from "@/components/EarningsReport";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Clock, CheckCircle, Building2, TrendingUp, Target, Plus, Download, FileText, Users, X } from "lucide-react";
import { useTranslation } from "@/hooks/useTranslation";
import { AppBreadcrumb } from "@/components/AppBreadcrumb";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import { toast } from "@/hooks/use-toast";

const EmployeeDashboard = () => {
  const { t, language } = useTranslation();
  const location = useLocation();
  const [currentView, setCurrentView] = useState<"overview" | "time" | "projects" | "reports">("overview");
  const [quickNote, setQuickNote] = useState("");
  const [scopeDialogOpen, setScopeDialogOpen] = useState(false);
  const [selectedProject, setSelectedProject] = useState<string>("");
  const [projectScopes, setProjectScopes] = useState<Array<{id: string, name: string, status: string}>>([
    { id: "1", name: "Financial Statement Preparation", status: "active" },
    { id: "2", name: "Internal Controls Review", status: "active" },
    { id: "3", name: "Audit Documentation", status: "active" },
    { id: "4", name: "Compliance Verification", status: "closed" },
  ]);

  useEffect(() => {
    const hash = location.hash.replace('#', '');
    if (hash && ['overview', 'time', 'projects', 'reports'].includes(hash)) {
      setCurrentView(hash as "overview" | "time" | "projects" | "reports");
    } else if (!hash) {
      setCurrentView("overview");
    }
  }, [location.hash]);

  const handleLogWork = (projectName: string) => {
    setSelectedProject(projectName);
    // Navigate to time tracking view
    window.location.hash = "time";
    setCurrentView("time");
    toast({
      title: language === "en" ? "Time Tracking" : "تتبع الوقت",
      description: language === "en" 
        ? `Log your work for ${projectName}` 
        : `سجل عملك لـ ${projectName}`,
    });
  };

  // Sample data for charts
  const weeklyHoursData = [
    { day: language === "en" ? "Mon" : "إث", hours: 8, overtime: 0 },
    { day: language === "en" ? "Tue" : "ثلا", hours: 7.5, overtime: 0 },
    { day: language === "en" ? "Wed" : "أرب", hours: 9, overtime: 1 },
    { day: language === "en" ? "Thu" : "خمي", hours: 8.5, overtime: 0.5 },
    { day: language === "en" ? "Fri" : "جمع", hours: 6, overtime: 0 },
    { day: language === "en" ? "Sat" : "سبت", hours: 4, overtime: 0 },
    { day: language === "en" ? "Sun" : "أحد", hours: 0, overtime: 0 },
  ];

  const projectDistributionData = [
    { name: "Annual Audit 2024", value: 45, color: "hsl(var(--primary))" },
    { name: "Tax Filing Q4", value: 30, color: "hsl(var(--accent))" },
    { name: "Financial Review", value: 25, color: "hsl(var(--success))" },
  ];

  const completedScopes = [
    { name: "Financial Statement Prep", date: "2024-10-21" },
    { name: "Tax Documentation", date: "2024-10-20" },
    { name: "Internal Controls Review", date: "2024-10-19" },
    { name: "Compliance Verification", date: "2024-10-18" },
    { name: "Tax Calculation", date: "2024-10-17" },
  ];

  const handleAddQuickNote = () => {
    if (!quickNote.trim()) return;
    
    toast({
      title: language === "en" ? "Note Added" : "تمت إضافة الملاحظة",
      description: language === "en" 
        ? "Your note has been saved for today" 
        : "تم حفظ ملاحظتك لهذا اليوم",
    });
    setQuickNote("");
  };

  const handleExportTimesheet = () => {
    toast({
      title: language === "en" ? "Export Started" : "بدأ التصدير",
      description: language === "en" 
        ? "Your timesheet is being prepared for download" 
        : "جاري تحضير كشف الوقت للتحميل",
    });
  };

  const handleViewScopes = (projectName: string) => {
    setSelectedProject(projectName);
    setScopeDialogOpen(true);
  };

  const handleCloseScope = (scopeId: string, scopeName: string) => {
    setProjectScopes(prev => 
      prev.map(scope => 
        scope.id === scopeId ? { ...scope, status: "closed" } : scope
      )
    );
    toast({
      title: language === "en" ? "Scope Closed" : "تم إغلاق النطاق",
      description: language === "en" 
        ? `${scopeName} has been marked as closed` 
        : `تم وضع علامة على ${scopeName} كمغلق`,
    });
  };

  return (
    <>
      <EmployeeHeader />
      <DashboardLayout 
        sidebar={<EmployeeSidebar />}
        title={t("employeeDashboard")}
      >
        <div className="container mx-auto px-4 py-6 space-y-6">
          <AppBreadcrumb 
            items={[
              { label: t("employeeDashboard"), href: "/dashboard/employee" },
              { label: currentView === "overview" ? t("overview") :
                       currentView === "time" ? t("timeTracking") :
                       currentView === "projects" ? t("myProjects") :
                       t("reports") }
            ]} 
          />

          {/* OVERVIEW TAB */}
          {currentView === "overview" && (
            <>
              {/* Projects Section - Time Tracker removed from overview */}
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <h2 className="text-2xl font-bold">{t("myProjects")}</h2>
                  <Badge variant="outline" className="text-xs">
                    {language === "en" ? "Role: Employee" : "الدور: موظف"}
                  </Badge>
                </div>
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                  <ProjectCard
                    title="Annual Audit 2024"
                    client="ABC Corporation"
                    status="in-progress"
                    dueDate="2024-12-31"
                    team={4}
                    progress={65}
                    language={language}
                  />
                  <ProjectCard
                    title="Tax Filing Q4"
                    client="XYZ Limited"
                    status="in-progress"
                    dueDate="2024-11-15"
                    team={3}
                    progress={80}
                    language={language}
                  />
                  <ProjectCard
                    title="Financial Review"
                    client="DEF Industries"
                    status="delayed"
                    dueDate="2024-10-30"
                    team={5}
                    progress={45}
                    language={language}
                  />
                </div>
              </div>

              {/* Enhanced Stats Cards */}
              <div className="grid md:grid-cols-3 gap-6">
                <Card className="hover:shadow-lg transition-all">
                  <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <CardTitle className="text-sm font-medium">{t("todayHours")}</CardTitle>
                    <Clock className="h-5 w-5 text-primary" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold">7.5</div>
                    <Progress value={94} className="mt-2" />
                    <p className="text-xs text-muted-foreground mt-2">
                      {language === "en" ? "Target: 8 hours" : "الهدف: 8 ساعات"}
                    </p>
                    <Textarea
                      placeholder={language === "en" ? "Add quick note for today..." : "أضف ملاحظة سريعة لليوم..."}
                      value={quickNote}
                      onChange={(e) => setQuickNote(e.target.value)}
                      className="mt-3 text-xs"
                      rows={2}
                    />
                    <Button 
                      size="sm" 
                      variant="outline" 
                      className="w-full mt-2 text-xs"
                      onClick={handleAddQuickNote}
                    >
                      {language === "en" ? "Add Note" : "إضافة ملاحظة"}
                    </Button>
                  </CardContent>
                </Card>

                <Card className="hover:shadow-lg transition-all cursor-pointer group">
                  <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <CardTitle className="text-sm font-medium">{t("completedTasks")}</CardTitle>
                    <CheckCircle className="h-5 w-5 text-success" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold">12</div>
                    <p className="text-xs text-muted-foreground mt-2">{t("thisMonth")}</p>
                    <div className="mt-3 space-y-1 max-h-32 overflow-y-auto hidden group-hover:block">
                      {completedScopes.slice(0, 3).map((task, idx) => (
                        <div key={idx} className="text-xs p-2 bg-muted rounded">
                          <div className="font-medium truncate">{task.name}</div>
                          <div className="text-muted-foreground">{task.date}</div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                <Card className="hover:shadow-lg transition-all">
                  <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <CardTitle className="text-sm font-medium">{t("activeProjects")}</CardTitle>
                    <Building2 className="h-5 w-5 text-accent" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold">3</div>
                    <div className="flex items-center gap-2 mt-2">
                      <Progress value={75} className="flex-1" />
                      <span className="text-xs font-medium">75%</span>
                    </div>
                    <p className="text-xs text-muted-foreground mt-2">
                      {t("inProgress")}
                    </p>
                    <Button 
                      size="sm" 
                      variant="outline" 
                      className="w-full mt-3 text-xs"
                      onClick={() => setCurrentView("projects")}
                    >
                      {language === "en" ? "View Projects" : "عرض المشاريع"}
                    </Button>
                  </CardContent>
                </Card>
              </div>

              {/* Weekly Summary Chart */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="h-5 w-5" />
                    {language === "en" ? "Weekly Summary" : "ملخص الأسبوع"}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ChartContainer
                    config={{
                      hours: { label: language === "en" ? "Hours" : "الساعات", color: "hsl(var(--primary))" },
                      overtime: { label: language === "en" ? "Overtime" : "وقت إضافي", color: "hsl(var(--accent))" },
                    }}
                    className="h-[300px] w-full"
                  >
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={weeklyHoursData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="day" />
                        <YAxis />
                        <ChartTooltip content={<ChartTooltipContent />} />
                        <Bar dataKey="hours" fill="hsl(var(--primary))" radius={[8, 8, 0, 0]} />
                        <Bar dataKey="overtime" fill="hsl(var(--accent))" radius={[8, 8, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </ChartContainer>
                </CardContent>
              </Card>

              {/* Performance Snapshot */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Target className="h-5 w-5" />
                    {language === "en" ? "Performance Snapshot" : "لمحة عن الأداء"}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid md:grid-cols-4 gap-6">
                    <div className="text-center">
                      <div className="text-3xl font-bold text-primary">156</div>
                      <p className="text-sm text-muted-foreground mt-1">
                        {language === "en" ? "Total Hours This Month" : "إجمالي الساعات هذا الشهر"}
                      </p>
                    </div>
                    <div className="text-center">
                      <div className="text-3xl font-bold text-accent">7.8</div>
                      <p className="text-sm text-muted-foreground mt-1">
                        {language === "en" ? "Avg Hours Per Day" : "متوسط الساعات يومياً"}
                      </p>
                    </div>
                    <div className="text-center">
                      <div className="text-3xl font-bold text-success">92%</div>
                      <p className="text-sm text-muted-foreground mt-1">
                        {language === "en" ? "On-Time Completion" : "الإنجاز في الموعد"}
                      </p>
                    </div>
                    <div className="text-center">
                      <ChartContainer
                        config={{ value: { label: "Hours", color: "hsl(var(--primary))" }}}
                        className="h-24 w-full"
                      >
                        <ResponsiveContainer width="100%" height="100%">
                          <PieChart>
                            <Pie
                              data={projectDistributionData}
                              dataKey="value"
                              nameKey="name"
                              cx="50%"
                              cy="50%"
                              innerRadius={20}
                              outerRadius={35}
                            >
                              {projectDistributionData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={entry.color} />
                              ))}
                            </Pie>
                          </PieChart>
                        </ResponsiveContainer>
                      </ChartContainer>
                      <p className="text-sm text-muted-foreground mt-1">
                        {language === "en" ? "Top 3 Projects" : "أهم 3 مشاريع"}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </>
          )}

          {/* TIME TRACKING TAB */}
          {currentView === "time" && (
            <div className="space-y-6">
              <div className="max-w-2xl mx-auto">
                <EnhancedTimeTracker language={language} />
              </div>
              <EditableTimesheetMatrix language={language} />
            </div>
          )}

          {/* PROJECTS TAB */}
          {currentView === "projects" && (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold">{t("myProjects")}</h2>

              <div className="grid md:grid-cols-2 gap-6">
                <Card className="group hover:shadow-lg transition-all">
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <div>
                        <CardTitle className="text-lg">Annual Audit 2024</CardTitle>
                        <p className="text-sm text-muted-foreground mt-1">ABC Corporation</p>
                      </div>
                      <Badge className="bg-success">{language === "en" ? "Active" : "نشط"}</Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <div className="flex justify-between text-sm mb-2">
                        <span>{language === "en" ? "Progress" : "التقدم"}</span>
                        <span className="font-semibold">65%</span>
                      </div>
                      <Progress value={65} />
                    </div>
                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Users className="h-4 w-4" />
                        4 {language === "en" ? "members" : "أعضاء"}
                      </span>
                      <span>
                        {language === "en" ? "Due:" : "الموعد:"} 2024-12-31
                      </span>
                    </div>
                    <div className="hidden group-hover:block space-y-2 pt-2 border-t">
                      <p className="text-xs text-muted-foreground">
                        {language === "en" 
                          ? "Comprehensive annual financial audit including statement preparation and controls review" 
                          : "مراجعة مالية سنوية شاملة تتضمن إعداد القوائم ومراجعة الضوابط"}
                      </p>
                    </div>
                    <div className="flex gap-2 pt-2">
                      <Button size="sm" variant="outline" className="flex-1" onClick={() => handleViewScopes("Annual Audit 2024")}>
                        {language === "en" ? "View Scopes" : "عرض النطاقات"}
                      </Button>
                      <Button size="sm" className="flex-1" onClick={() => handleLogWork("Annual Audit 2024")}>
                        {language === "en" ? "Log Work" : "تسجيل العمل"}
                      </Button>
                    </div>
                  </CardContent>
                </Card>

                <Card className="group hover:shadow-lg transition-all">
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <div>
                        <CardTitle className="text-lg">Tax Filing Q4</CardTitle>
                        <p className="text-sm text-muted-foreground mt-1">XYZ Limited</p>
                      </div>
                      <Badge className="bg-success">{language === "en" ? "Active" : "نشط"}</Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <div className="flex justify-between text-sm mb-2">
                        <span>{language === "en" ? "Progress" : "التقدم"}</span>
                        <span className="font-semibold">80%</span>
                      </div>
                      <Progress value={80} />
                    </div>
                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Users className="h-4 w-4" />
                        3 {language === "en" ? "members" : "أعضاء"}
                      </span>
                      <span>
                        {language === "en" ? "Due:" : "الموعد:"} 2024-11-15
                      </span>
                    </div>
                    <div className="hidden group-hover:block space-y-2 pt-2 border-t">
                      <p className="text-xs text-muted-foreground">
                        {language === "en" 
                          ? "Q4 tax preparation and filing including documentation and calculations" 
                          : "إعداد وتقديم الضرائب للربع الرابع بما في ذلك التوثيق والحسابات"}
                      </p>
                    </div>
                    <div className="flex gap-2 pt-2">
                      <Button size="sm" variant="outline" className="flex-1" onClick={() => handleViewScopes("Tax Filing Q4")}>
                        {language === "en" ? "View Scopes" : "عرض النطاقات"}
                      </Button>
                      <Button size="sm" className="flex-1" onClick={() => handleLogWork("Tax Filing Q4")}>
                        {language === "en" ? "Log Work" : "تسجيل العمل"}
                      </Button>
                    </div>
                  </CardContent>
                </Card>

                <Card className="group hover:shadow-lg transition-all">
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <div>
                        <CardTitle className="text-lg">Financial Review</CardTitle>
                        <p className="text-sm text-muted-foreground mt-1">DEF Industries</p>
                      </div>
                      <Badge variant="destructive">{language === "en" ? "Delayed" : "متأخر"}</Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <div className="flex justify-between text-sm mb-2">
                        <span>{language === "en" ? "Progress" : "التقدم"}</span>
                        <span className="font-semibold">45%</span>
                      </div>
                      <Progress value={45} className="[&>div]:bg-destructive" />
                    </div>
                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Users className="h-4 w-4" />
                        5 {language === "en" ? "members" : "أعضاء"}
                      </span>
                      <span className="text-destructive">
                        {language === "en" ? "Due:" : "الموعد:"} 2024-10-30
                      </span>
                    </div>
                    <div className="hidden group-hover:block space-y-2 pt-2 border-t">
                      <p className="text-xs text-muted-foreground">
                        {language === "en" 
                          ? "Comprehensive financial review and compliance verification" 
                          : "مراجعة مالية شاملة والتحقق من الامتثال"}
                      </p>
                    </div>
                    <div className="flex gap-2 pt-2">
                      <Button size="sm" variant="outline" className="flex-1" onClick={() => handleViewScopes("Financial Review")}>
                        {language === "en" ? "View Scopes" : "عرض النطاقات"}
                      </Button>
                      <Button size="sm" className="flex-1">
                        {language === "en" ? "Submit Deliverable" : "تقديم المخرجات"}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          )}

          {/* REPORTS TAB */}
          {currentView === "reports" && (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold">{t("reports")}</h2>
                <Button className="gap-2" onClick={handleExportTimesheet}>
                  <Download className="h-4 w-4" />
                  {language === "en" ? "Export Timesheet" : "تصدير كشف الوقت"}
                </Button>
              </div>

              {/* Earnings Report */}
              <EarningsReport language={language} />

              <div className="grid md:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle>{language === "en" ? "Monthly Hours" : "الساعات الشهرية"}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-4xl font-bold text-primary mb-2">156 hrs</div>
                    <Progress value={97} className="mb-2" />
                    <p className="text-sm text-muted-foreground">
                      {language === "en" ? "Target: 160 hours" : "الهدف: 160 ساعة"}
                    </p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>{language === "en" ? "Project Distribution" : "توزيع المشاريع"}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ChartContainer
                      config={{ value: { label: "Hours", color: "hsl(var(--primary))" }}}
                      className="h-[200px] w-full"
                    >
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={projectDistributionData}
                            dataKey="value"
                            nameKey="name"
                            cx="50%"
                            cy="50%"
                            label
                          >
                            {projectDistributionData.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={entry.color} />
                            ))}
                          </Pie>
                          <ChartTooltip content={<ChartTooltipContent />} />
                        </PieChart>
                      </ResponsiveContainer>
                    </ChartContainer>
                  </CardContent>
                </Card>
              </div>

              <Card>
                <CardHeader>
                  <CardTitle>{language === "en" ? "Export Options" : "خيارات التصدير"}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <Label>{language === "en" ? "Period" : "الفترة"}</Label>
                      <Select defaultValue="month">
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="week">{language === "en" ? "This Week" : "هذا الأسبوع"}</SelectItem>
                          <SelectItem value="month">{language === "en" ? "This Month" : "هذا الشهر"}</SelectItem>
                          <SelectItem value="quarter">{language === "en" ? "This Quarter" : "هذا الربع"}</SelectItem>
                          <SelectItem value="custom">{language === "en" ? "Custom Range" : "نطاق مخصص"}</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label>{language === "en" ? "Format" : "التنسيق"}</Label>
                      <Select defaultValue="csv">
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="csv">CSV</SelectItem>
                          <SelectItem value="xlsx">Excel (XLSX)</SelectItem>
                          <SelectItem value="pdf">PDF</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <Button className="w-full gap-2" onClick={handleExportTimesheet}>
                    <FileText className="h-4 w-4" />
                    {language === "en" ? "Generate Report" : "إنشاء التقرير"}
                  </Button>
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      </DashboardLayout>

      {/* Scope Management Dialog */}
      <Dialog open={scopeDialogOpen} onOpenChange={setScopeDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{language === "en" ? "Project Scopes" : "نطاقات المشروع"}</DialogTitle>
            <DialogDescription>
              {selectedProject}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{language === "en" ? "Scope Name" : "اسم النطاق"}</TableHead>
                  <TableHead>{language === "en" ? "Status" : "الحالة"}</TableHead>
                  <TableHead className="text-right">{language === "en" ? "Actions" : "الإجراءات"}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {projectScopes.map((scope) => (
                  <TableRow key={scope.id}>
                    <TableCell className="font-medium">{scope.name}</TableCell>
                    <TableCell>
                      {scope.status === "active" ? (
                        <Badge className="bg-success">
                          {language === "en" ? "Active" : "نشط"}
                        </Badge>
                      ) : (
                        <Badge variant="secondary">
                          {language === "en" ? "Closed" : "مغلق"}
                        </Badge>
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      {scope.status === "active" && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleCloseScope(scope.id, scope.name)}
                        >
                          <X className="h-4 w-4 mr-1" />
                          {language === "en" ? "Close" : "إغلاق"}
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default EmployeeDashboard;
