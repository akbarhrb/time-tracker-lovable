import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Plus, Edit, Trash2, FolderOpen, Eye } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { Project, Region, ProjectType, Client, regionLabels, projectTypeLabels } from "@/types";

interface ProjectsPageProps {
  language: "en" | "ar";
  userRole?: string;
  userRegion?: Region;
}

export const ProjectsPage = ({ language, userRole = "admin", userRegion }: ProjectsPageProps) => {
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  
  // Mock clients for selection
  const mockClients: Client[] = [
    { id: "1", name: "ABC Corporation", contact: "John Smith", email: "john@abc.com", phone: "+966 50 123 4567", projects: 5, region: "central", industry: "Financial Services", subActivity: "Investment Banking", accountingStandards: "IFRS" },
    { id: "2", name: "XYZ Limited", contact: "Sarah Ahmed", email: "sarah@xyz.com", phone: "+966 50 234 5678", projects: 3, region: "eastern", industry: "Manufacturing", subActivity: "Automotive Parts", accountingStandards: "SOCPA" },
    { id: "3", name: "DEF Industries", contact: "Mohammed Ali", email: "ali@def.com", phone: "+966 50 345 6789", projects: 4, region: "central", industry: "Retail", subActivity: "E-commerce", accountingStandards: "IFRS" },
    { id: "4", name: "GHI Enterprises", contact: "Fatima Hassan", email: "fatima@ghi.com", phone: "+966 50 456 7890", projects: 6, region: "western", industry: "Healthcare", subActivity: "Medical Equipment", accountingStandards: "GAAP" },
  ];

  // Form state
  const [formData, setFormData] = useState({
    name: "",
    clientId: "",
    projectType: "audit" as ProjectType,
    financialYear: new Date().getFullYear(),
    startDate: "",
    endDate: "",
    estimatedHours: 0,
    description: "",
  });

  // Mock projects data
  const [projects, setProjects] = useState<Project[]>([
    { id: "1", name: "Annual Audit 2024", clientId: "1", clientName: "ABC Corporation", region: "central", projectType: "audit", financialYear: 2024, startDate: "2024-01-15", endDate: "2024-12-31", estimatedHours: 500, actualHours: 325, progress: 65, status: "in-progress" },
    { id: "2", name: "Tax Filing Q4", clientId: "2", clientName: "XYZ Limited", region: "eastern", projectType: "tax", financialYear: 2024, startDate: "2024-10-01", endDate: "2024-11-15", estimatedHours: 120, actualHours: 96, progress: 80, status: "in-progress" },
    { id: "3", name: "Financial Review", clientId: "3", clientName: "DEF Industries", region: "central", projectType: "advisory", financialYear: 2024, startDate: "2024-09-01", endDate: "2024-10-30", estimatedHours: 200, actualHours: 90, progress: 45, status: "delayed" },
    { id: "4", name: "Feasibility Study", clientId: "4", clientName: "GHI Enterprises", region: "western", projectType: "feasibility", financialYear: 2025, startDate: "2024-11-01", endDate: "2025-02-28", estimatedHours: 300, actualHours: 0, progress: 0, status: "pending" },
  ]);

  // Check if user can edit based on region
  const canEdit = (projectRegion: Region) => {
    if (userRole === "regional-partner") {
      return projectRegion === userRegion;
    }
    return userRole === "admin" || userRole === "manager";
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed": return "bg-success text-success-foreground";
      case "in-progress": return "bg-accent text-accent-foreground";
      case "delayed": return "bg-destructive text-destructive-foreground";
      default: return "bg-muted text-muted-foreground";
    }
  };

  // Calculate project profit/loss
  const calculateProfit = (project: Project) => {
    const estimatedCost = project.estimatedHours * 100; // Mock cost per hour
    const actualCost = project.actualHours * 100;
    const variance = estimatedCost - actualCost;
    const percentVariance = project.estimatedHours > 0 
      ? ((project.estimatedHours - project.actualHours) / project.estimatedHours * 100).toFixed(1)
      : "0";
    return { variance, percentVariance, isProfit: variance >= 0 };
  };

  const text = {
    title: language === "en" ? "Projects Management" : "إدارة المشاريع",
    addProject: language === "en" ? "Add Project" : "إضافة مشروع",
    editProject: language === "en" ? "Edit Project" : "تعديل المشروع",
    viewProject: language === "en" ? "View Project" : "عرض المشروع",
    name: language === "en" ? "Project Name" : "اسم المشروع",
    client: language === "en" ? "Client" : "العميل",
    region: language === "en" ? "Region" : "المنطقة",
    projectType: language === "en" ? "Project Type" : "نوع المشروع",
    financialYear: language === "en" ? "Financial Year" : "السنة المالية",
    startDate: language === "en" ? "Start Date" : "تاريخ البدء",
    endDate: language === "en" ? "End Date" : "تاريخ الانتهاء",
    estimatedHours: language === "en" ? "Estimated Hours" : "الساعات المقدرة",
    actualHours: language === "en" ? "Actual Hours" : "الساعات الفعلية",
    progress: language === "en" ? "Progress" : "التقدم",
    status: language === "en" ? "Status" : "الحالة",
    variance: language === "en" ? "Variance" : "الفرق",
    actions: language === "en" ? "Actions" : "الإجراءات",
    save: language === "en" ? "Save" : "حفظ",
    cancel: language === "en" ? "Cancel" : "إلغاء",
    close: language === "en" ? "Close" : "إغلاق",
    roleIndicator: language === "en" ? `Role: ${userRole}` : `الدور: ${userRole}`,
    regionRestriction: language === "en" ? "You can only edit projects in your region" : "يمكنك فقط تعديل المشاريع في منطقتك",
    regionAutoFill: language === "en" ? "Region is auto-filled from client" : "المنطقة تُعبأ تلقائياً من العميل",
    description: language === "en" ? "Description" : "الوصف",
  };

  const resetForm = () => {
    setFormData({
      name: "",
      clientId: "",
      projectType: "audit",
      financialYear: new Date().getFullYear(),
      startDate: "",
      endDate: "",
      estimatedHours: 0,
      description: "",
    });
  };

  const handleClientChange = (clientId: string) => {
    setFormData({ ...formData, clientId });
  };

  const getClientRegion = (clientId: string): Region => {
    const client = mockClients.find(c => c.id === clientId);
    return client?.region || "central";
  };

  const handleAddProject = () => {
    if (!formData.name.trim() || !formData.clientId) {
      toast({
        title: language === "en" ? "Validation Error" : "خطأ في التحقق",
        description: language === "en" ? "Project name and client are required" : "اسم المشروع والعميل مطلوبان",
        variant: "destructive",
      });
      return;
    }

    const client = mockClients.find(c => c.id === formData.clientId);
    const newProject: Project = {
      id: Date.now().toString(),
      name: formData.name,
      clientId: formData.clientId,
      clientName: client?.name || "",
      region: client?.region || "central", // Auto-inherited from client
      projectType: formData.projectType,
      financialYear: formData.financialYear,
      startDate: formData.startDate,
      endDate: formData.endDate,
      estimatedHours: formData.estimatedHours,
      actualHours: 0,
      progress: 0,
      status: "pending",
      description: formData.description,
    };

    setProjects([...projects, newProject]);
    setIsAddDialogOpen(false);
    resetForm();
    
    toast({
      title: language === "en" ? "Project Added" : "تمت إضافة المشروع",
      description: language === "en" ? "New project has been created successfully" : "تم إنشاء مشروع جديد بنجاح",
    });
  };

  const handleEditProject = () => {
    if (!selectedProject) return;
    
    const client = mockClients.find(c => c.id === formData.clientId);
    
    setProjects(projects.map(p => 
      p.id === selectedProject.id 
        ? { 
            ...p, 
            name: formData.name,
            clientId: formData.clientId,
            clientName: client?.name || p.clientName,
            region: client?.region || p.region, // Update region if client changed
            projectType: formData.projectType,
            financialYear: formData.financialYear,
            startDate: formData.startDate,
            endDate: formData.endDate,
            estimatedHours: formData.estimatedHours,
            description: formData.description,
          }
        : p
    ));
    
    setIsEditDialogOpen(false);
    setSelectedProject(null);
    resetForm();
    
    toast({
      title: language === "en" ? "Project Updated" : "تم تحديث المشروع",
      description: language === "en" ? "Project information has been updated" : "تم تحديث معلومات المشروع",
    });
  };

  const handleDeleteProject = (project: Project) => {
    if (!canEdit(project.region)) {
      toast({
        title: language === "en" ? "Permission Denied" : "تم رفض الإذن",
        description: text.regionRestriction,
        variant: "destructive",
      });
      return;
    }

    setProjects(projects.filter(p => p.id !== project.id));
    toast({
      title: language === "en" ? "Project Deleted" : "تم حذف المشروع",
      description: language === "en" ? "Project has been removed" : "تم إزالة المشروع",
    });
  };

  const openEditDialog = (project: Project) => {
    if (!canEdit(project.region)) {
      toast({
        title: language === "en" ? "Permission Denied" : "تم رفض الإذن",
        description: text.regionRestriction,
        variant: "destructive",
      });
      return;
    }
    
    setSelectedProject(project);
    setFormData({
      name: project.name,
      clientId: project.clientId,
      projectType: project.projectType,
      financialYear: project.financialYear,
      startDate: project.startDate,
      endDate: project.endDate,
      estimatedHours: project.estimatedHours,
      description: project.description || "",
    });
    setIsEditDialogOpen(true);
  };

  const openViewDialog = (project: Project) => {
    setSelectedProject(project);
    setIsViewDialogOpen(true);
  };

  const ProjectFormFields = () => (
    <div className="grid gap-4 py-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="name">{text.name} *</Label>
          <Input
            id="name"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          />
        </div>
        <div className="space-y-2">
          <Label>{text.client} *</Label>
          <Select value={formData.clientId} onValueChange={handleClientChange}>
            <SelectTrigger>
              <SelectValue placeholder={language === "en" ? "Select client" : "اختر العميل"} />
            </SelectTrigger>
            <SelectContent>
              {mockClients.map((client) => (
                <SelectItem key={client.id} value={client.id}>
                  {client.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
      
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label>{text.region}</Label>
          <Input 
            value={formData.clientId ? regionLabels[getClientRegion(formData.clientId)][language] : ""} 
            disabled 
            className="bg-muted"
          />
          <p className="text-xs text-muted-foreground">{text.regionAutoFill}</p>
        </div>
        <div className="space-y-2">
          <Label>{text.projectType}</Label>
          <Select 
            value={formData.projectType} 
            onValueChange={(v) => setFormData({ ...formData, projectType: v as ProjectType })}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {Object.entries(projectTypeLabels).map(([key, labels]) => (
                <SelectItem key={key} value={key}>
                  {labels[language]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
      
      <div className="grid grid-cols-3 gap-4">
        <div className="space-y-2">
          <Label htmlFor="financialYear">{text.financialYear}</Label>
          <Input
            id="financialYear"
            type="number"
            value={formData.financialYear}
            onChange={(e) => setFormData({ ...formData, financialYear: parseInt(e.target.value) || 2024 })}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="startDate">{text.startDate}</Label>
          <Input
            id="startDate"
            type="date"
            value={formData.startDate}
            onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="endDate">{text.endDate}</Label>
          <Input
            id="endDate"
            type="date"
            value={formData.endDate}
            onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
          />
        </div>
      </div>
      
      <div className="space-y-2">
        <Label htmlFor="estimatedHours">{text.estimatedHours}</Label>
        <Input
          id="estimatedHours"
          type="number"
          value={formData.estimatedHours}
          onChange={(e) => setFormData({ ...formData, estimatedHours: parseInt(e.target.value) || 0 })}
        />
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-4">
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <FolderOpen className="h-6 w-6" />
            {text.title}
          </h2>
          <Badge variant="outline" className="text-xs">
            {text.roleIndicator}
          </Badge>
        </div>
        {(userRole === "admin" || userRole === "manager") && (
          <Button onClick={() => { resetForm(); setIsAddDialogOpen(true); }} className="gap-2">
            <Plus className="h-4 w-4" />
            {text.addProject}
          </Button>
        )}
      </div>

      {userRole === "regional-partner" && (
        <Card className="bg-muted/50">
          <CardContent className="py-3">
            <p className="text-sm text-muted-foreground">
              {text.regionRestriction} ({regionLabels[userRegion || "central"][language]})
            </p>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardContent className="p-0 overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{text.name}</TableHead>
                <TableHead>{text.client}</TableHead>
                <TableHead>{text.region}</TableHead>
                <TableHead>{text.projectType}</TableHead>
                <TableHead>{text.financialYear}</TableHead>
                <TableHead>{text.estimatedHours}</TableHead>
                <TableHead>{text.actualHours}</TableHead>
                <TableHead>{text.variance}</TableHead>
                <TableHead>{text.progress}</TableHead>
                <TableHead>{text.status}</TableHead>
                <TableHead className="text-right">{text.actions}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {projects.map((project) => {
                const profit = calculateProfit(project);
                return (
                  <TableRow key={project.id}>
                    <TableCell className="font-medium">{project.name}</TableCell>
                    <TableCell>{project.clientName}</TableCell>
                    <TableCell>
                      <Badge variant="outline">
                        {regionLabels[project.region][language]}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary">
                        {projectTypeLabels[project.projectType][language]}
                      </Badge>
                    </TableCell>
                    <TableCell>{project.financialYear}</TableCell>
                    <TableCell>{project.estimatedHours}</TableCell>
                    <TableCell>{project.actualHours}</TableCell>
                    <TableCell>
                      <span className={profit.isProfit ? "text-success" : "text-destructive"}>
                        {profit.isProfit ? "+" : ""}{profit.percentVariance}%
                      </span>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Progress value={project.progress} className="w-16 h-2" />
                        <span className="text-xs">{project.progress}%</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge className={getStatusColor(project.status)}>
                        {language === "en" 
                          ? project.status.replace("-", " ") 
                          : project.status === "completed" ? "مكتمل" 
                          : project.status === "in-progress" ? "قيد التنفيذ"
                          : project.status === "delayed" ? "متأخر" : "معلق"
                        }
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button 
                          variant="ghost" 
                          size="icon"
                          onClick={() => openViewDialog(project)}
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                        {canEdit(project.region) && (
                          <>
                            <Button 
                              variant="ghost" 
                              size="icon"
                              onClick={() => openEditDialog(project)}
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button 
                              variant="ghost" 
                              size="icon"
                              onClick={() => handleDeleteProject(project)}
                            >
                              <Trash2 className="h-4 w-4 text-destructive" />
                            </Button>
                          </>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Add Project Dialog */}
      <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{text.addProject}</DialogTitle>
            <DialogDescription>
              {language === "en" ? "Create a new project" : "إنشاء مشروع جديد"}
            </DialogDescription>
          </DialogHeader>
          <ProjectFormFields />
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>
              {text.cancel}
            </Button>
            <Button onClick={handleAddProject}>{text.save}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Project Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{text.editProject}</DialogTitle>
            <DialogDescription>
              {language === "en" ? "Update project information" : "تحديث معلومات المشروع"}
            </DialogDescription>
          </DialogHeader>
          <ProjectFormFields />
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>
              {text.cancel}
            </Button>
            <Button onClick={handleEditProject}>{text.save}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* View Project Dialog */}
      <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{text.viewProject}</DialogTitle>
          </DialogHeader>
          {selectedProject && (
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-muted-foreground">{text.name}</Label>
                  <p className="font-medium">{selectedProject.name}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">{text.client}</Label>
                  <p className="font-medium">{selectedProject.clientName}</p>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <Label className="text-muted-foreground">{text.region}</Label>
                  <Badge variant="outline">
                    {regionLabels[selectedProject.region][language]}
                  </Badge>
                </div>
                <div>
                  <Label className="text-muted-foreground">{text.projectType}</Label>
                  <Badge variant="secondary">
                    {projectTypeLabels[selectedProject.projectType][language]}
                  </Badge>
                </div>
                <div>
                  <Label className="text-muted-foreground">{text.financialYear}</Label>
                  <p className="font-medium">{selectedProject.financialYear}</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-muted-foreground">{text.startDate}</Label>
                  <p className="font-medium">{selectedProject.startDate}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">{text.endDate}</Label>
                  <p className="font-medium">{selectedProject.endDate}</p>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <Label className="text-muted-foreground">{text.estimatedHours}</Label>
                  <p className="font-medium">{selectedProject.estimatedHours}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">{text.actualHours}</Label>
                  <p className="font-medium">{selectedProject.actualHours}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">{text.variance}</Label>
                  {(() => {
                    const profit = calculateProfit(selectedProject);
                    return (
                      <p className={`font-medium ${profit.isProfit ? "text-success" : "text-destructive"}`}>
                        {profit.isProfit ? "+" : ""}{profit.percentVariance}%
                      </p>
                    );
                  })()}
                </div>
              </div>
              <div>
                <Label className="text-muted-foreground">{text.progress}</Label>
                <div className="flex items-center gap-2 mt-1">
                  <Progress value={selectedProject.progress} className="flex-1" />
                  <span>{selectedProject.progress}%</span>
                </div>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button onClick={() => setIsViewDialogOpen(false)}>{text.close}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};
