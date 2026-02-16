import { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { 
  Building2, 
  FolderOpen, 
  Clock, 
  Eye, 
  Edit,
  Lock,
  TrendingUp,
  BarChart3,
  MapPin
} from "lucide-react";
import { DashboardLayout } from "@/components/DashboardLayout";
import { RegionalPartnerSidebar } from "@/components/sidebars/RegionalPartnerSidebar";
import { AppBreadcrumb } from "@/components/AppBreadcrumb";
import { useLanguage } from "@/contexts/LanguageContext";
import { TimesheetMatrix } from "@/components/TimesheetMatrix";
import { 
  regionLabels, 
  projectTypeLabels, 
  accountingStandardsLabels,
  type Region, 
  type Client, 
  type Project 
} from "@/types";

const RegionalPartnerDashboard = () => {
  const { language } = useLanguage();
  const location = useLocation();
  const [currentView, setCurrentView] = useState<"overview" | "clients" | "projects" | "timesheets">("overview");
  
  // Mock current user's assigned region
  const currentUserRegion: Region = "central";
  
  useEffect(() => {
    const hash = location.hash.replace('#', '');
    if (hash && ['overview', 'clients', 'projects', 'timesheets'].includes(hash)) {
      setCurrentView(hash as typeof currentView);
    } else if (!hash) {
      setCurrentView("overview");
    }
  }, [location.hash]);

  // Mock clients data with new fields
  const clients: Client[] = [
    { 
      id: "1", 
      name: "ABC Corporation", 
      contact: "John Smith", 
      email: "john@abc.com", 
      phone: "+966 50 123 4567", 
      region: "central",
      industry: "Financial Services",
      subActivity: "Investment Banking",
      accountingStandards: "IFRS",
      projects: 5 
    },
    { 
      id: "2", 
      name: "XYZ Limited", 
      contact: "Sarah Ahmed", 
      email: "sarah@xyz.com", 
      phone: "+966 50 234 5678", 
      region: "eastern",
      industry: "Manufacturing",
      subActivity: "Automotive Parts",
      accountingStandards: "SOCPA",
      projects: 3 
    },
    { 
      id: "3", 
      name: "DEF Industries", 
      contact: "Mohammed Ali", 
      email: "ali@def.com", 
      phone: "+966 50 345 6789", 
      region: "central",
      industry: "Retail",
      subActivity: "E-commerce",
      accountingStandards: "IFRS",
      projects: 4 
    },
    { 
      id: "4", 
      name: "GHI Enterprises", 
      contact: "Fatima Hassan", 
      email: "fatima@ghi.com", 
      phone: "+966 50 456 7890", 
      region: "western",
      industry: "Healthcare",
      subActivity: "Medical Equipment",
      accountingStandards: "GAAP",
      projects: 6 
    },
  ];

  // Mock projects data with new fields
  const projects: Project[] = [
    {
      id: "1",
      name: "Annual Audit 2024",
      clientId: "1",
      clientName: "ABC Corporation",
      region: "central",
      projectType: "audit",
      financialYear: 2024,
      startDate: "2024-01-15",
      endDate: "2024-12-31",
      estimatedHours: 500,
      actualHours: 325,
      progress: 65,
      status: "in-progress"
    },
    {
      id: "2",
      name: "Tax Filing Q4",
      clientId: "2",
      clientName: "XYZ Limited",
      region: "eastern",
      projectType: "tax",
      financialYear: 2024,
      startDate: "2024-10-01",
      endDate: "2024-11-15",
      estimatedHours: 120,
      actualHours: 120,
      progress: 100,
      status: "completed"
    },
    {
      id: "3",
      name: "Financial Review",
      clientId: "3",
      clientName: "DEF Industries",
      region: "central",
      projectType: "advisory",
      financialYear: 2024,
      startDate: "2024-08-01",
      endDate: "2024-10-30",
      estimatedHours: 200,
      actualHours: 90,
      progress: 45,
      status: "delayed"
    },
    {
      id: "4",
      name: "Feasibility Study",
      clientId: "4",
      clientName: "GHI Enterprises",
      region: "western",
      projectType: "feasibility",
      financialYear: 2025,
      startDate: "2024-11-01",
      endDate: "2025-02-28",
      estimatedHours: 350,
      actualHours: 50,
      progress: 15,
      status: "pending"
    },
  ];

  // Filter clients and projects by user's assigned region
  const filteredClients = clients.filter(c => c.region === currentUserRegion);
  const filteredProjects = projects.filter(p => p.region === currentUserRegion);

  // Check if user can edit based on region
  const canEdit = (itemRegion: Region) => itemRegion === currentUserRegion;

  const text = {
    dashboard: language === "en" ? "Regional Partner Dashboard" : "لوحة الشريك الإقليمي",
    overview: language === "en" ? "Overview" : "نظرة عامة",
    clients: language === "en" ? "Clients" : "العملاء",
    projects: language === "en" ? "Projects" : "المشاريع",
    timesheets: language === "en" ? "Timesheets" : "كشوف الوقت",
    yourRegion: language === "en" ? "Your Region" : "منطقتك",
    allRegions: language === "en" ? "All Regions" : "جميع المناطق",
    viewOnly: language === "en" ? "View Only" : "عرض فقط",
    canEdit: language === "en" ? "Can Edit" : "يمكن التعديل",
    region: language === "en" ? "Region" : "المنطقة",
    industry: language === "en" ? "Industry" : "الصناعة",
    subActivity: language === "en" ? "Sub-Activity" : "النشاط الفرعي",
    accountingStandards: language === "en" ? "Accounting Standards" : "معايير المحاسبة",
    projectType: language === "en" ? "Project Type" : "نوع المشروع",
    financialYear: language === "en" ? "Financial Year" : "السنة المالية",
    estimatedHours: language === "en" ? "Estimated Hours" : "الساعات المقدرة",
    actualHours: language === "en" ? "Actual Hours" : "الساعات الفعلية",
    status: language === "en" ? "Status" : "الحالة",
    actions: language === "en" ? "Actions" : "الإجراءات",
  };

  const getStatusColor = (status: Project["status"]) => {
    switch (status) {
      case "completed": return "text-success";
      case "in-progress": return "text-accent";
      case "delayed": return "text-destructive";
      default: return "text-muted-foreground";
    }
  };

  return (
    <DashboardLayout
      sidebar={<RegionalPartnerSidebar />}
      title={text.dashboard}
    >
      <div className="p-6 space-y-6">
        <AppBreadcrumb items={[
          { label: text.dashboard, href: "/dashboard/regional-partner" },
          { label: text.overview }
        ]} />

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
                      ? "You can edit clients and projects in this region only"
                      : "يمكنك تعديل العملاء والمشاريع في هذه المنطقة فقط"
                    }
                  </p>
                </div>
              </div>
              <Badge variant="outline" className="gap-1">
                <Edit className="h-3 w-3" />
                {regionLabels[currentUserRegion][language]}
              </Badge>
            </div>
          </CardContent>
        </Card>

        {currentView === "overview" && (
          <div className="space-y-6">
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium">
                    {language === "en" ? "Clients in Region" : "العملاء في المنطقة"}
                  </CardTitle>
                  <Building2 className="h-4 w-4 text-accent" />
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold">{filteredClients.length}</div>
                  <p className="text-xs text-muted-foreground mt-2">
                    {regionLabels[currentUserRegion][language]}
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium">
                    {language === "en" ? "Active Projects" : "المشاريع النشطة"}
                  </CardTitle>
                  <FolderOpen className="h-4 w-4 text-success" />
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold">{filteredProjects.length}</div>
                  <p className="text-xs text-muted-foreground mt-2">
                    {regionLabels[currentUserRegion][language]}
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium">
                    {language === "en" ? "Total Hours" : "إجمالي الساعات"}
                  </CardTitle>
                  <Clock className="h-4 w-4 text-primary" />
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold">
                    {filteredProjects.reduce((sum, p) => sum + p.actualHours, 0)}
                  </div>
                  <p className="text-xs text-muted-foreground mt-2">
                    {language === "en" ? "In your region" : "في منطقتك"}
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium">
                    {language === "en" ? "Completion Rate" : "معدل الإنجاز"}
                  </CardTitle>
                  <TrendingUp className="h-4 w-4 text-success" />
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold">
                    {filteredProjects.length > 0 
                      ? Math.round(filteredProjects.reduce((sum, p) => sum + p.progress, 0) / filteredProjects.length)
                      : 0}%
                  </div>
                  <p className="text-xs text-muted-foreground mt-2">
                    {language === "en" ? "Regional average" : "المتوسط الإقليمي"}
                  </p>
                </CardContent>
              </Card>
            </div>

            <TimesheetMatrix language={language} regionFilter={currentUserRegion} />
          </div>
        )}

        {currentView === "clients" && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold">{text.clients}</h2>
              <Badge variant="secondary">
                {text.allRegions}: {language === "en" ? "View" : "عرض"} | {text.yourRegion}: {language === "en" ? "Edit" : "تعديل"}
              </Badge>
            </div>

            <Card>
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>{language === "en" ? "Company" : "الشركة"}</TableHead>
                      <TableHead>{text.region}</TableHead>
                      <TableHead>{text.industry}</TableHead>
                      <TableHead>{text.subActivity}</TableHead>
                      <TableHead>{text.accountingStandards}</TableHead>
                      <TableHead className="text-center">{text.actions}</TableHead>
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
                        <TableCell>{client.industry}</TableCell>
                        <TableCell>{client.subActivity}</TableCell>
                        <TableCell>{accountingStandardsLabels[client.accountingStandards][language]}</TableCell>
                        <TableCell className="text-center">
                          <div className="flex justify-center gap-2">
                            <Button size="sm" variant="ghost">
                              <Eye className="h-4 w-4" />
                            </Button>
                            <Button size="sm" variant="ghost">
                              <Edit className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </div>
        )}

        {currentView === "projects" && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold">{text.projects}</h2>
            </div>

            <Card>
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>{language === "en" ? "Project" : "المشروع"}</TableHead>
                      <TableHead>{language === "en" ? "Client" : "العميل"}</TableHead>
                      <TableHead>{text.region}</TableHead>
                      <TableHead>{text.projectType}</TableHead>
                      <TableHead>{text.financialYear}</TableHead>
                      <TableHead className="text-center">{text.estimatedHours}</TableHead>
                      <TableHead className="text-center">{text.actualHours}</TableHead>
                      <TableHead>{text.status}</TableHead>
                      <TableHead className="text-center">{text.actions}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredProjects.map((project) => (
                      <TableRow key={project.id}>
                        <TableCell className="font-medium">{project.name}</TableCell>
                        <TableCell>{project.clientName}</TableCell>
                        <TableCell>
                          <Badge variant="default">
                            {regionLabels[project.region][language]}
                          </Badge>
                        </TableCell>
                        <TableCell>{projectTypeLabels[project.projectType][language]}</TableCell>
                        <TableCell>{project.financialYear}</TableCell>
                        <TableCell className="text-center">{project.estimatedHours}</TableCell>
                        <TableCell className="text-center">{project.actualHours}</TableCell>
                        <TableCell>
                          <span className={getStatusColor(project.status)}>
                            {language === "en" ? project.status : 
                              project.status === "completed" ? "مكتمل" :
                              project.status === "in-progress" ? "قيد التنفيذ" :
                              project.status === "delayed" ? "متأخر" : "معلق"
                            }
                          </span>
                        </TableCell>
                        <TableCell className="text-center">
                          <div className="flex justify-center gap-2">
                            <Button size="sm" variant="ghost">
                              <Eye className="h-4 w-4" />
                            </Button>
                            <Button size="sm" variant="ghost">
                              <Edit className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </div>
        )}

        {currentView === "timesheets" && (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold">{text.timesheets}</h2>
            <TimesheetMatrix language={language} regionFilter={currentUserRegion} />
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default RegionalPartnerDashboard;
