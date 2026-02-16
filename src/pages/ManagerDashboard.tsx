import { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import { DashboardLayout } from "@/components/DashboardLayout";
import { ManagerSidebar } from "@/components/sidebars/ManagerSidebar";
import { ProjectCard } from "@/components/ProjectCard";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Clock, CheckCircle, AlertCircle, Users, TrendingUp, TrendingDown, Minus, AlertTriangle, Calendar } from "lucide-react";
import { StatusBadge } from "@/components/StatusBadge";
import { useTranslation } from "@/hooks/useTranslation";
import { AppBreadcrumb } from "@/components/AppBreadcrumb";
import { toast } from "@/hooks/use-toast";
import { EnhancedTimeTracker } from "@/components/EnhancedTimeTracker";

// Project data with hours and dates for variance and health calculations
interface ManagerProject {
  id: string;
  title: string;
  client: string;
  status: "in-progress" | "completed" | "delayed" | "pending";
  startDate: string;
  endDate: string;
  estimatedHours: number;
  actualHours: number;
  progress: number;
  team: number;
  assignedEmployees: string[];
}

// Team member data with workload info
interface TeamMember {
  id: string;
  name: string;
  role: string;
  hoursThisWeek: number;
  activeProjects: number;
  maxProjects: number; // capacity threshold
}

const ManagerDashboard = () => {
  const { t, language } = useTranslation();
  const location = useLocation();
  const [currentView, setCurrentView] = useState<"overview" | "approvals" | "projects" | "team" | "time-tracking">("overview");

  // Mock projects with hours data
  const projects: ManagerProject[] = [
    {
      id: "1",
      title: "Annual Audit 2024",
      client: "ABC Corporation",
      status: "in-progress",
      startDate: "2024-01-15",
      endDate: "2024-12-31",
      estimatedHours: 500,
      actualHours: 325,
      progress: 65,
      team: 4,
      assignedEmployees: ["Ahmed Hassan", "Fatima Omar"]
    },
    {
      id: "2",
      title: "Tax Filing Q4",
      client: "XYZ Limited",
      status: "in-progress",
      startDate: "2024-10-01",
      endDate: "2024-11-15",
      estimatedHours: 120,
      actualHours: 135,
      progress: 80,
      team: 3,
      assignedEmployees: ["Sarah Ali", "Ahmed Hassan"]
    },
    {
      id: "3",
      title: "Financial Review",
      client: "DEF Industries",
      status: "delayed",
      startDate: "2024-08-01",
      endDate: "2024-10-30",
      estimatedHours: 200,
      actualHours: 180,
      progress: 45,
      team: 5,
      assignedEmployees: ["Omar Ali", "Sarah Ali", "Fatima Omar"]
    },
    {
      id: "4",
      title: "Compliance Check",
      client: "GHI Trading",
      status: "pending",
      startDate: "2024-11-01",
      endDate: "2024-12-15",
      estimatedHours: 80,
      actualHours: 12,
      progress: 15,
      team: 2,
      assignedEmployees: ["Omar Ali"]
    }
  ];

  // Team members with workload
  const teamMembers: TeamMember[] = [
    { id: "1", name: "Ahmed Hassan", role: "Senior Auditor", hoursThisWeek: 42, activeProjects: 2, maxProjects: 2 },
    { id: "2", name: "Sarah Ali", role: "Tax Specialist", hoursThisWeek: 38, activeProjects: 2, maxProjects: 3 },
    { id: "3", name: "Omar Ali", role: "Junior Auditor", hoursThisWeek: 35, activeProjects: 2, maxProjects: 2 },
    { id: "4", name: "Fatima Omar", role: "Auditor", hoursThisWeek: 40, activeProjects: 2, maxProjects: 3 },
  ];
  
  useEffect(() => {
    const hash = location.hash.replace('#', '');
    if (hash && ['overview', 'approvals', 'projects', 'team', 'time-tracking'].includes(hash)) {
      setCurrentView(hash as "overview" | "approvals" | "projects" | "team" | "time-tracking");
    } else if (!hash) {
      setCurrentView("overview");
    }
  }, [location.hash]);

  // Calculate hours variance
  const getVariance = (estimated: number, actual: number) => {
    const variance = estimated - actual;
    return { value: variance, percentage: Math.round((variance / estimated) * 100) };
  };

  // Calculate execution health based on progress and timeline
  const getExecutionHealth = (project: ManagerProject): "on-track" | "at-risk" | "delayed" => {
    const today = new Date();
    const start = new Date(project.startDate);
    const end = new Date(project.endDate);
    const totalDuration = end.getTime() - start.getTime();
    const elapsed = today.getTime() - start.getTime();
    const expectedProgress = Math.min(100, Math.round((elapsed / totalDuration) * 100));
    
    if (project.status === "delayed" || today > end) return "delayed";
    if (project.progress >= expectedProgress - 10) return "on-track";
    if (project.progress >= expectedProgress - 25) return "at-risk";
    return "delayed";
  };

  // Get workload status
  const getWorkloadStatus = (member: TeamMember): "available" | "optimal" | "overloaded" => {
    if (member.activeProjects > member.maxProjects) return "overloaded";
    if (member.activeProjects === member.maxProjects) return "optimal";
    return "available";
  };

  const handleApprove = (taskName: string, employeeName: string) => {
    toast({
      title: language === "en" ? "Timesheet Approved" : "تمت الموافقة على كشف الوقت",
      description: language === "en" 
        ? `${taskName} by ${employeeName} has been approved` 
        : `تمت الموافقة على ${taskName} من قبل ${employeeName}`,
    });
  };

  const handleReject = (taskName: string, employeeName: string) => {
    toast({
      title: language === "en" ? "Timesheet Rejected" : "تم رفض كشف الوقت",
      description: language === "en" 
        ? `${taskName} by ${employeeName} has been rejected` 
        : `تم رفض ${taskName} من قبل ${employeeName}`,
      variant: "destructive",
    });
  };

  return (
    <DashboardLayout 
      sidebar={<ManagerSidebar />}
      title={t("managerDashboard")}
    >
      <div className="container mx-auto px-4 py-8 space-y-6">
        <AppBreadcrumb 
          items={[
            { label: t("managerDashboard"), href: "/dashboard/manager" },
            { label: currentView === "overview" ? t("overview") : 
                     currentView === "approvals" ? t("pendingApprovals") :
                     currentView === "projects" ? t("myProjects") :
                     currentView === "team" ? t("team") : t("timeTracking") }
          ]} 
        />

        {currentView === "overview" && (
          <>
            {/* Stats Cards */}
            <div className="grid md:grid-cols-3 gap-6">
              <Card className="hover:shadow-md transition-shadow">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium">{t("pendingApprovals")}</CardTitle>
                  <Clock className="h-4 w-4 text-warning" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">5</div>
                  <p className="text-xs text-muted-foreground">{t("requiresAction")}</p>
                </CardContent>
              </Card>

              <Card className="hover:shadow-md transition-shadow">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium">{t("completedTasks")}</CardTitle>
                  <CheckCircle className="h-4 w-4 text-success" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">28</div>
                  <p className="text-xs text-muted-foreground">{t("thisMonth")}</p>
                </CardContent>
              </Card>

              <Card className="hover:shadow-md transition-shadow">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium">{t("overdueProjects")}</CardTitle>
                  <AlertCircle className="h-4 w-4 text-destructive" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">2</div>
                  <p className="text-xs text-muted-foreground">{t("needsAttention")}</p>
                </CardContent>
              </Card>
            </div>

            {/* Approvals & Projects */}
            <div className="grid md:grid-cols-2 gap-8">
              <div className="space-y-4">
                <h2 className="text-2xl font-bold">{t("pendingApprovals")}</h2>
                
                <Card className="hover:shadow-md transition-shadow">
                  <CardHeader>
                    <div className="flex justify-between items-start gap-4">
                      <div className="flex-1">
                        <CardTitle className="text-lg">
                          {language === "en" ? "Financial Statement Preparation" : "إعداد القوائم المالية"}
                        </CardTitle>
                        <p className="text-sm text-muted-foreground mt-1">
                          {language === "en" ? "Project: Annual Audit 2024" : "المشروع: المراجعة السنوية 2024"}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {language === "en" ? "Employee: Ahmed Hassan" : "الموظف: أحمد حسن"}
                        </p>
                      </div>
                      <StatusBadge status="pending" language={language} />
                    </div>
                  </CardHeader>
                  <CardContent className="flex gap-2">
                    <Button 
                      size="sm" 
                      className="flex-1"
                      onClick={() => handleApprove("Financial Statement Preparation", "Ahmed Hassan")}
                    >
                      {t("approve")}
                    </Button>
                    <Button 
                      size="sm" 
                      variant="destructive" 
                      className="flex-1"
                      onClick={() => handleReject("Financial Statement Preparation", "Ahmed Hassan")}
                    >
                      {t("reject")}
                    </Button>
                  </CardContent>
                </Card>

                <Card className="hover:shadow-md transition-shadow">
                  <CardHeader>
                    <div className="flex justify-between items-start gap-4">
                      <div className="flex-1">
                        <CardTitle className="text-lg">
                          {language === "en" ? "Internal Controls Review" : "مراجعة الضوابط الداخلية"}
                        </CardTitle>
                        <p className="text-sm text-muted-foreground mt-1">
                          {language === "en" ? "Project: Tax Filing Q4" : "المشروع: تقديم الضرائب Q4"}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {language === "en" ? "Employee: Sarah Ali" : "الموظف: سارة علي"}
                        </p>
                      </div>
                      <StatusBadge status="pending" language={language} />
                    </div>
                  </CardHeader>
                  <CardContent className="flex gap-2">
                    <Button 
                      size="sm" 
                      className="flex-1"
                      onClick={() => handleApprove("Internal Controls Review", "Sarah Ali")}
                    >
                      {t("approve")}
                    </Button>
                    <Button 
                      size="sm" 
                      variant="destructive" 
                      className="flex-1"
                      onClick={() => handleReject("Internal Controls Review", "Sarah Ali")}
                    >
                      {t("reject")}
                    </Button>
                  </CardContent>
                </Card>
              </div>

              <div className="space-y-4">
                <h2 className="text-2xl font-bold">{t("myProjects")}</h2>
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
          </>
        )}

        {currentView === "approvals" && (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold">{t("pendingApprovals")}</h2>
            
            <div className="space-y-4">
              <Card className="hover:shadow-md transition-shadow">
                <CardHeader>
                  <div className="flex justify-between items-start gap-4">
                    <div className="flex-1">
                      <CardTitle className="text-lg">
                        {language === "en" ? "Financial Statement Preparation" : "إعداد القوائم المالية"}
                      </CardTitle>
                      <p className="text-sm text-muted-foreground mt-1">
                        {language === "en" ? "Project: Annual Audit 2024" : "المشروع: المراجعة السنوية 2024"}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {language === "en" ? "Employee: Ahmed Hassan" : "الموظف: أحمد حسن"}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {language === "en" ? "Hours: 8.5" : "الساعات: 8.5"}
                      </p>
                    </div>
                    <StatusBadge status="pending" language={language} />
                  </div>
                </CardHeader>
                <CardContent className="flex gap-2">
                  <Button 
                    size="sm" 
                    className="flex-1"
                    onClick={() => handleApprove("Financial Statement Preparation", "Ahmed Hassan")}
                  >
                    {t("approve")}
                  </Button>
                  <Button 
                    size="sm" 
                    variant="destructive" 
                    className="flex-1"
                    onClick={() => handleReject("Financial Statement Preparation", "Ahmed Hassan")}
                  >
                    {t("reject")}
                  </Button>
                </CardContent>
              </Card>

              <Card className="hover:shadow-md transition-shadow">
                <CardHeader>
                  <div className="flex justify-between items-start gap-4">
                    <div className="flex-1">
                      <CardTitle className="text-lg">
                        {language === "en" ? "Internal Controls Review" : "مراجعة الضوابط الداخلية"}
                      </CardTitle>
                      <p className="text-sm text-muted-foreground mt-1">
                        {language === "en" ? "Project: Tax Filing Q4" : "المشروع: تقديم الضرائب Q4"}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {language === "en" ? "Employee: Sarah Ali" : "الموظف: سارة علي"}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {language === "en" ? "Hours: 7.0" : "الساعات: 7.0"}
                      </p>
                    </div>
                    <StatusBadge status="pending" language={language} />
                  </div>
                </CardHeader>
                <CardContent className="flex gap-2">
                  <Button 
                    size="sm" 
                    className="flex-1"
                    onClick={() => handleApprove("Internal Controls Review", "Sarah Ali")}
                  >
                    {t("approve")}
                  </Button>
                  <Button 
                    size="sm" 
                    variant="destructive" 
                    className="flex-1"
                    onClick={() => handleReject("Internal Controls Review", "Sarah Ali")}
                  >
                    {t("reject")}
                  </Button>
                </CardContent>
              </Card>

              <Card className="hover:shadow-md transition-shadow">
                <CardHeader>
                  <div className="flex justify-between items-start gap-4">
                    <div className="flex-1">
                      <CardTitle className="text-lg">
                        {language === "en" ? "Compliance Verification" : "التحقق من الامتثال"}
                      </CardTitle>
                      <p className="text-sm text-muted-foreground mt-1">
                        {language === "en" ? "Project: Financial Review" : "المشروع: المراجعة المالية"}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {language === "en" ? "Employee: Omar Ali" : "الموظف: عمر علي"}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {language === "en" ? "Hours: 6.5" : "الساعات: 6.5"}
                      </p>
                    </div>
                    <StatusBadge status="pending" language={language} />
                  </div>
                </CardHeader>
                <CardContent className="flex gap-2">
                  <Button 
                    size="sm" 
                    className="flex-1"
                    onClick={() => handleApprove("Compliance Verification", "Omar Ali")}
                  >
                    {t("approve")}
                  </Button>
                  <Button 
                    size="sm" 
                    variant="destructive" 
                    className="flex-1"
                    onClick={() => handleReject("Compliance Verification", "Omar Ali")}
                  >
                    {t("reject")}
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>
        )}

        {currentView === "projects" && (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold">{t("myProjects")}</h2>
            
            {/* Projects with Hours Variance and Execution Health */}
            <div className="space-y-4">
              {projects.map((project) => {
                const variance = getVariance(project.estimatedHours, project.actualHours);
                const health = getExecutionHealth(project);
                
                return (
                  <Card key={project.id} className="hover:shadow-md transition-shadow">
                    <CardHeader>
                      <div className="flex justify-between items-start gap-4">
                        <div>
                          <CardTitle className="text-lg">{project.title}</CardTitle>
                          <p className="text-sm text-muted-foreground">{project.client}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          {/* Execution Health Badge */}
                          <Badge 
                            variant={health === "on-track" ? "default" : health === "at-risk" ? "secondary" : "destructive"}
                            className="gap-1"
                          >
                            {health === "on-track" && <CheckCircle className="h-3 w-3" />}
                            {health === "at-risk" && <AlertTriangle className="h-3 w-3" />}
                            {health === "delayed" && <AlertCircle className="h-3 w-3" />}
                            {language === "en" 
                              ? health === "on-track" ? "On Track" : health === "at-risk" ? "At Risk" : "Delayed"
                              : health === "on-track" ? "على المسار" : health === "at-risk" ? "في خطر" : "متأخر"
                            }
                          </Badge>
                          <StatusBadge status={project.status} language={language} />
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      {/* Progress Bar */}
                      <div>
                        <div className="flex justify-between text-sm mb-1">
                          <span>{language === "en" ? "Progress" : "التقدم"}</span>
                          <span className="font-medium">{project.progress}%</span>
                        </div>
                        <Progress value={project.progress} />
                      </div>

                      {/* Hours Comparison */}
                      <div className="grid grid-cols-3 gap-4 p-3 bg-muted/50 rounded-lg">
                        <div className="text-center">
                          <p className="text-xs text-muted-foreground mb-1">
                            {language === "en" ? "Estimated" : "المقدر"}
                          </p>
                          <p className="text-lg font-bold">{project.estimatedHours}</p>
                          <p className="text-xs text-muted-foreground">{language === "en" ? "hours" : "ساعة"}</p>
                        </div>
                        <div className="text-center">
                          <p className="text-xs text-muted-foreground mb-1">
                            {language === "en" ? "Actual" : "الفعلي"}
                          </p>
                          <p className="text-lg font-bold">{project.actualHours}</p>
                          <p className="text-xs text-muted-foreground">{language === "en" ? "hours" : "ساعة"}</p>
                        </div>
                        <div className="text-center">
                          <p className="text-xs text-muted-foreground mb-1">
                            {language === "en" ? "Variance" : "الفرق"}
                          </p>
                          <div className="flex items-center justify-center gap-1">
                            {variance.value > 0 ? (
                              <TrendingDown className="h-4 w-4 text-success" />
                            ) : variance.value < 0 ? (
                              <TrendingUp className="h-4 w-4 text-destructive" />
                            ) : (
                              <Minus className="h-4 w-4 text-muted-foreground" />
                            )}
                            <p className={`text-lg font-bold ${variance.value > 0 ? "text-success" : variance.value < 0 ? "text-destructive" : ""}`}>
                              {variance.value > 0 ? "+" : ""}{variance.value}
                            </p>
                          </div>
                          <p className={`text-xs ${variance.value > 0 ? "text-success" : variance.value < 0 ? "text-destructive" : "text-muted-foreground"}`}>
                            {variance.value > 0 
                              ? (language === "en" ? "under budget" : "أقل من الميزانية")
                              : variance.value < 0 
                                ? (language === "en" ? "over budget" : "فوق الميزانية")
                                : (language === "en" ? "on budget" : "ضمن الميزانية")
                            }
                          </p>
                        </div>
                      </div>

                      {/* Timeline */}
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Calendar className="h-4 w-4" />
                        <span>{project.startDate} → {project.endDate}</span>
                        <span className="ml-auto flex items-center gap-1">
                          <Users className="h-4 w-4" />
                          {project.team} {language === "en" ? "members" : "أعضاء"}
                        </span>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        )}

        {currentView === "team" && (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold">{t("team")}</h2>
            
            {/* Workload Summary Cards */}
            <div className="grid md:grid-cols-3 gap-4">
              <Card className="border-success/50 bg-success/5">
                <CardContent className="pt-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-success/10 rounded-full">
                      <CheckCircle className="h-5 w-5 text-success" />
                    </div>
                    <div>
                      <p className="text-2xl font-bold">{teamMembers.filter(m => getWorkloadStatus(m) === "available").length}</p>
                      <p className="text-sm text-muted-foreground">
                        {language === "en" ? "Available for Assignment" : "متاح للتعيين"}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              <Card className="border-warning/50 bg-warning/5">
                <CardContent className="pt-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-warning/10 rounded-full">
                      <AlertTriangle className="h-5 w-5 text-warning" />
                    </div>
                    <div>
                      <p className="text-2xl font-bold">{teamMembers.filter(m => getWorkloadStatus(m) === "optimal").length}</p>
                      <p className="text-sm text-muted-foreground">
                        {language === "en" ? "At Capacity" : "بأقصى طاقة"}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              <Card className="border-destructive/50 bg-destructive/5">
                <CardContent className="pt-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-destructive/10 rounded-full">
                      <AlertCircle className="h-5 w-5 text-destructive" />
                    </div>
                    <div>
                      <p className="text-2xl font-bold">{teamMembers.filter(m => getWorkloadStatus(m) === "overloaded").length}</p>
                      <p className="text-sm text-muted-foreground">
                        {language === "en" ? "Overloaded" : "محمّل بشكل زائد"}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
            
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-5 w-5" />
                  {language === "en" ? "Team Workload" : "عبء العمل للفريق"}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>{t("name")}</TableHead>
                      <TableHead>{t("role")}</TableHead>
                      <TableHead className="text-center">{language === "en" ? "Active Projects" : "المشاريع النشطة"}</TableHead>
                      <TableHead className="text-center">{language === "en" ? "Capacity" : "السعة"}</TableHead>
                      <TableHead className="text-right">{language === "en" ? "Hours/Week" : "ساعات/أسبوع"}</TableHead>
                      <TableHead>{language === "en" ? "Workload Status" : "حالة العبء"}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {teamMembers.map((member) => {
                      const status = getWorkloadStatus(member);
                      return (
                        <TableRow key={member.id} className={status === "overloaded" ? "bg-destructive/5" : ""}>
                          <TableCell className="font-medium">{member.name}</TableCell>
                          <TableCell>
                            {language === "en" ? member.role : 
                              member.role === "Senior Auditor" ? "مراجع أول" :
                              member.role === "Tax Specialist" ? "أخصائي ضرائب" :
                              member.role === "Junior Auditor" ? "مراجع مبتدئ" : "مراجع"
                            }
                          </TableCell>
                          <TableCell className="text-center">
                            <span className="font-bold">{member.activeProjects}</span>
                          </TableCell>
                          <TableCell className="text-center">
                            <div className="flex items-center justify-center gap-2">
                              <Progress 
                                value={(member.activeProjects / member.maxProjects) * 100} 
                                className="w-16 h-2"
                              />
                              <span className="text-xs text-muted-foreground">
                                {member.activeProjects}/{member.maxProjects}
                              </span>
                            </div>
                          </TableCell>
                          <TableCell className="text-right font-medium">{member.hoursThisWeek}</TableCell>
                          <TableCell>
                            <Badge 
                              variant={status === "available" ? "default" : status === "optimal" ? "secondary" : "destructive"}
                              className="gap-1"
                            >
                              {status === "available" && <CheckCircle className="h-3 w-3" />}
                              {status === "optimal" && <Minus className="h-3 w-3" />}
                              {status === "overloaded" && <AlertCircle className="h-3 w-3" />}
                              {language === "en" 
                                ? status === "available" ? "Available" : status === "optimal" ? "At Capacity" : "Overloaded"
                                : status === "available" ? "متاح" : status === "optimal" ? "بأقصى طاقة" : "محمّل زائد"
                              }
                            </Badge>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </div>
        )}

        {currentView === "time-tracking" && (
          <div className="space-y-6">
            <EnhancedTimeTracker language={language} />
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default ManagerDashboard;
