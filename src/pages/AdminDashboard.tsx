import { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Check, ChevronsUpDown } from "lucide-react";
import { Textarea } from "@/components/ui/textarea";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { 
  Users, 
  FolderOpen, 
  Download, 
  Building2, 
  Plus,
  Edit,
  Trash2,
  Clock,
  AlertCircle,
  CheckCircle,
  Calendar as CalendarIcon,
  PieChart as PieChartIcon,
  BarChart3,
  TrendingUp,
  Target,
  FileText,
  Shield,
} from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { toast } from "@/hooks/use-toast";
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Legend, ResponsiveContainer, LineChart, Line, Area, AreaChart } from "recharts";
import { DashboardLayout } from "@/components/DashboardLayout";
import { AdminSidebar } from "@/components/sidebars/AdminSidebar";
import { AppBreadcrumb } from "@/components/AppBreadcrumb";
import { PermissionsMatrix } from "@/components/PermissionsMatrix";
import { UserPermissionsEditor } from "@/components/UserPermissionsEditor";
import { RolePermissionsEditor } from "@/components/RolePermissionsEditor";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useLanguage } from "@/contexts/LanguageContext";
import { useTranslation } from "@/hooks/useTranslation";
import { useAuth } from "@/contexts/AuthContext";
import { UserRole, UserPermissions, defaultRolePermissions } from "@/types";

const AdminDashboard = () => {
  const { language } = useLanguage();
  const { t } = useTranslation();
  const location = useLocation();
  const { role: userRole, profile } = useAuth();
  const [currentView, setCurrentView] = useState<"overview" | "users" | "clients" | "projects" | "resources" | "timesheets" | "settings" | "permissions">("overview");
  
  useEffect(() => {
    const hash = location.hash.replace('#', '');
    if (hash && ['overview', 'users', 'clients', 'projects', 'resources', 'timesheets', 'settings', 'permissions'].includes(hash)) {
      setCurrentView(hash as "overview" | "users" | "clients" | "projects" | "resources" | "timesheets" | "settings" | "permissions");
    } else if (!hash) {
      setCurrentView("overview");
    }
  }, [location.hash]);
  
  // Dialog states
  const [isUserDialogOpen, setIsUserDialogOpen] = useState(false);
  const [isClientDialogOpen, setIsClientDialogOpen] = useState(false);
  const [isProjectDialogOpen, setIsProjectDialogOpen] = useState(false);
  const [isResourceDialogOpen, setIsResourceDialogOpen] = useState(false);
  const [isEditResourceDialogOpen, setIsEditResourceDialogOpen] = useState(false);
  const [isEditClientDialogOpen, setIsEditClientDialogOpen] = useState(false);
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<{type: 'client' | 'project', name: string} | null>(null);
  const [exportStartDate, setExportStartDate] = useState<Date>();
  const [exportEndDate, setExportEndDate] = useState<Date>();
  const [timesheetFilter, setTimesheetFilter] = useState<string>("all");
  const [newClientName, setNewClientName] = useState("");
  const [editingClient, setEditingClient] = useState<any>(null);
  
  // Resource assignment state
  const [resourceAssignments, setResourceAssignments] = useState([
    { project: "Annual Audit 2024", employees: ["Ahmed", "Sarah", "Omar"], manager: "Mohammed Khan" },
    { project: "Tax Filing Q4", employees: ["Fatima", "Ali"], manager: "Sarah Ali" },
    { project: "Financial Review", employees: ["Mohammed"], manager: "Ahmed Hassan" },
  ]);
  const [editingResource, setEditingResource] = useState<any>(null);
  
  // Clients data with new fields
  const [clients, setClients] = useState([
    { name: "ABC Corporation", contact: "John Smith", email: "john@abc.com", phone: "+966 50 123 4567", projects: 5, region: "central", industry: "Financial Services", subActivity: "Investment Banking", accountingStandards: "IFRS" },
    { name: "XYZ Limited", contact: "Sarah Ahmed", email: "sarah@xyz.com", phone: "+966 50 234 5678", projects: 3, region: "eastern", industry: "Manufacturing", subActivity: "Automotive Parts", accountingStandards: "SOCPA" },
    { name: "DEF Industries", contact: "Mohammed Ali", email: "ali@def.com", phone: "+966 50 345 6789", projects: 4, region: "central", industry: "Retail", subActivity: "E-commerce", accountingStandards: "IFRS" },
    { name: "GHI Enterprises", contact: "Fatima Hassan", email: "fatima@ghi.com", phone: "+966 50 456 7890", projects: 6, region: "western", industry: "Healthcare", subActivity: "Medical Equipment", accountingStandards: "GAAP" },
    { name: "JKL Services", contact: "Omar Khan", email: "omar@jkl.com", phone: "+966 50 567 8901", projects: 2, region: "northern", industry: "Consulting", subActivity: "Business Advisory", accountingStandards: "IFRS" },
  ]);
  
  // Users data with new fields including permissionOverrides
  const [users, setUsers] = useState<Array<{name: string; email: string; role: string; phone: string; status: string; hourlyRate: number; costPerHour: number; currency: string; assignedRegion: string; permissionOverrides?: Record<string, boolean>}>>([
    { name: "Ahmed Hassan", email: "ahmed@company.com", role: "manager", phone: "+966 50 111 1111", status: "Active", hourlyRate: 150, costPerHour: 100, currency: "USD", assignedRegion: "central" },
    { name: "Sarah Ali", email: "sarah@company.com", role: "employee", phone: "+966 50 222 2222", status: "Active", hourlyRate: 85, costPerHour: 55, currency: "USD", assignedRegion: "eastern" },
    { name: "Mohammed Khan", email: "mohammed@company.com", role: "admin-secretary", phone: "+966 50 333 3333", status: "Active", hourlyRate: 140, costPerHour: 90, currency: "USD", assignedRegion: "" },
    { name: "Fatima Omar", email: "fatima@company.com", role: "admin-accounting", phone: "+966 50 444 4444", status: "Active", hourlyRate: 90, costPerHour: 60, currency: "USD", assignedRegion: "" },
    { name: "Omar Ali", email: "omar@company.com", role: "regional-partner", phone: "+966 50 555 5555", status: "Active", hourlyRate: 200, costPerHour: 150, currency: "USD", assignedRegion: "western" },
  ]);

  // Role permissions state
  const [rolePermissions, setRolePermissions] = useState<Record<UserRole, UserPermissions>>(defaultRolePermissions);
  
  // Handler for updating role permissions
  const handleUpdateRolePermissions = (role: UserRole, permissions: UserPermissions) => {
    setRolePermissions(prev => ({
      ...prev,
      [role]: permissions,
    }));
  };
  
  // Region options
  const regions = [
    { value: "central", labelEn: "Central", labelAr: "المنطقة الوسطى" },
    { value: "eastern", labelEn: "Eastern", labelAr: "المنطقة الشرقية" },
    { value: "western", labelEn: "Western", labelAr: "المنطقة الغربية" },
    { value: "northern", labelEn: "Northern", labelAr: "المنطقة الشمالية" },
    { value: "southern", labelEn: "Southern", labelAr: "المنطقة الجنوبية" },
  ];
  
  // Role options
  const roleOptions = [
    { value: "admin", labelEn: "Admin", labelAr: "مسؤول" },
    { value: "admin-secretary", labelEn: "Admin-Secretary", labelAr: "مسؤول-سكرتارية" },
    { value: "admin-accounting", labelEn: "Admin-Accounting", labelAr: "مسؤول-محاسبة" },
    { value: "manager", labelEn: "Manager", labelAr: "مدير" },
    { value: "employee", labelEn: "Employee", labelAr: "موظف" },
    { value: "partner", labelEn: "Partner", labelAr: "شريك" },
    { value: "regional-partner", labelEn: "Regional Partner", labelAr: "شريك إقليمي" },
  ];
  
  // Accounting standards options
  const accountingStandardsOptions = [
    { value: "IFRS", labelEn: "IFRS", labelAr: "المعايير الدولية" },
    { value: "GAAP", labelEn: "GAAP", labelAr: "مبادئ المحاسبة المقبولة" },
    { value: "SOCPA", labelEn: "SOCPA", labelAr: "الهيئة السعودية" },
    { value: "Other", labelEn: "Other", labelAr: "أخرى" },
  ];
  
  // Project type options
  const projectTypeOptions = [
    { value: "audit", labelEn: "Audit", labelAr: "تدقيق" },
    { value: "tax", labelEn: "Tax", labelAr: "ضريبة" },
    { value: "feasibility", labelEn: "Feasibility Study", labelAr: "دراسة جدوى" },
    { value: "advisory", labelEn: "Advisory", labelAr: "استشارات" },
    { value: "compliance", labelEn: "Compliance", labelAr: "امتثال" },
    { value: "other", labelEn: "Other", labelAr: "أخرى" },
  ];
  
  // Currency options
  const currencyOptions = [
    { value: "USD", label: "USD - US Dollar" },
    { value: "SAR", label: "SAR - Saudi Riyal" },
    { value: "EUR", label: "EUR - Euro" },
    { value: "GBP", label: "GBP - British Pound" },
    { value: "AED", label: "AED - UAE Dirham" },
    { value: "KWD", label: "KWD - Kuwaiti Dinar" },
    { value: "QAR", label: "QAR - Qatari Riyal" },
    { value: "BHD", label: "BHD - Bahraini Dinar" },
    { value: "OMR", label: "OMR - Omani Rial" },
  ];
  
  const [editingUser, setEditingUser] = useState<any>(null);
  const [isEditUserDialogOpen, setIsEditUserDialogOpen] = useState(false);
  
  // State for Create User dialog
  const [newUserRole, setNewUserRole] = useState<string>("employee");
  const [newUserRegion, setNewUserRegion] = useState<string>("");
  const [newUserPermissions, setNewUserPermissions] = useState<Record<string, boolean>>({});
  const [newUserCurrency, setNewUserCurrency] = useState<string>("USD");
  
  // State for Edit User dialog
  const [editUserRole, setEditUserRole] = useState<string>("");
  const [editUserRegion, setEditUserRegion] = useState<string>("");
  const [editUserPermissions, setEditUserPermissions] = useState<Record<string, boolean>>({});
  const [editUserCurrency, setEditUserCurrency] = useState<string>("USD");

  // State for Create Client dialog
  const [newClientRegion, setNewClientRegion] = useState<string>("central");
  const [newClientSubActivity, setNewClientSubActivity] = useState<string>("");
  const [newClientAccountingStandards, setNewClientAccountingStandards] = useState<string>("IFRS");

  // State for Edit Client dialog
  const [editClientRegion, setEditClientRegion] = useState<string>("");
  const [editClientSubActivity, setEditClientSubActivity] = useState<string>("");
  const [editClientAccountingStandards, setEditClientAccountingStandards] = useState<string>("");

  // State for Edit Project dialog
  const [editProjectClient, setEditProjectClient] = useState<string>("");
  const [editProjectType, setEditProjectType] = useState<string>("");
  const [editProjectStatus, setEditProjectStatus] = useState<string>("");

  const handleCreateUser = () => {
    const nameInput = document.getElementById("user-name") as HTMLInputElement;
    const emailInput = document.getElementById("user-email") as HTMLInputElement;
    const phoneInput = document.getElementById("user-phone") as HTMLInputElement;
    const hourlyRateInput = document.getElementById("user-hourly-rate") as HTMLInputElement;
    const currencyInput = document.getElementById("user-currency") as HTMLInputElement;
    const costPerHourInput = document.getElementById("user-cost-per-hour") as HTMLInputElement;
    
    const newUser = {
      name: nameInput?.value || "",
      email: emailInput?.value || "",
      role: newUserRole,
      phone: phoneInput?.value || "",
      status: "Active",
      hourlyRate: parseFloat(hourlyRateInput?.value) || 0,
      costPerHour: parseFloat(costPerHourInput?.value) || 0,
      currency: newUserCurrency,
      assignedRegion: newUserRole === "regional-partner" ? newUserRegion : "",
      permissionOverrides: Object.keys(newUserPermissions).length > 0 ? newUserPermissions : undefined
    };
    
    setUsers([...users, newUser]);
    
    toast({
      title: language === "en" ? "User Created" : "تم إنشاء المستخدم",
      description: language === "en" ? "New user has been added successfully" : "تم إضافة مستخدم جديد بنجاح",
    });
    setIsUserDialogOpen(false);
    // Reset form state
    setNewUserRole("employee");
    setNewUserRegion("");
    setNewUserPermissions({});
    setNewUserCurrency("USD");
  };
  
  const handleEditUser = (user: any) => {
    setEditingUser(user);
    setEditUserRole(user.role || "employee");
    setEditUserRegion(user.assignedRegion || "");
    setEditUserPermissions(user.permissionOverrides || {});
    setEditUserCurrency(user.currency || "USD");
    setIsEditUserDialogOpen(true);
  };
  
  const handleUpdateUser = () => {
    const nameInput = document.getElementById("edit-user-name") as HTMLInputElement;
    const emailInput = document.getElementById("edit-user-email") as HTMLInputElement;
    const phoneInput = document.getElementById("edit-user-phone") as HTMLInputElement;
    const hourlyRateInput = document.getElementById("edit-user-hourly-rate") as HTMLInputElement;
    
    setUsers(users.map(u => 
      u.email === editingUser.email 
        ? {
            ...u,
            name: nameInput?.value || u.name,
            email: emailInput?.value || u.email,
            phone: phoneInput?.value || u.phone,
            hourlyRate: parseFloat(hourlyRateInput?.value) || u.hourlyRate,
            currency: editUserCurrency,
            role: editUserRole,
            assignedRegion: editUserRole === "regional-partner" ? editUserRegion : "",
            permissionOverrides: Object.keys(editUserPermissions).length > 0 ? editUserPermissions : undefined
          }
        : u
    ));
    
    toast({
      title: language === "en" ? "User Updated" : "تم تحديث المستخدم",
      description: language === "en" ? "User information has been updated successfully" : "تم تحديث معلومات المستخدم بنجاح",
    });
    setIsEditUserDialogOpen(false);
    setEditingUser(null);
    setEditUserRole("");
    setEditUserRegion("");
    setEditUserPermissions({});
    setEditUserCurrency("USD");
  };

  const handleCreateClient = () => {
    const clientNameInput = document.getElementById("client-name") as HTMLInputElement;
    const clientName = clientNameInput?.value?.trim() || "";
    
    if (!clientName) {
      toast({
        title: language === "en" ? "Validation Error" : "خطأ في التحقق",
        description: language === "en" ? "Client name is required" : "اسم العميل مطلوب",
        variant: "destructive"
      });
      return;
    }
    
    // Check if client name already exists (case-insensitive)
    const clientExists = clients.some(
      client => client.name.toLowerCase() === clientName.toLowerCase()
    );
    
    if (clientExists) {
      toast({
        title: language === "en" ? "Duplicate Client" : "عميل مكرر",
        description: language === "en" 
          ? "A client with this name already exists. Please use a unique name." 
          : "يوجد عميل بهذا الاسم بالفعل. الرجاء استخدام اسم فريد.",
        variant: "destructive"
      });
      return;
    }
    
    // Add the new client with all required fields
    const contactInput = document.getElementById("client-contact") as HTMLInputElement;
    const emailInput = document.getElementById("client-email") as HTMLInputElement;
    const phoneInput = document.getElementById("client-phone") as HTMLInputElement;
    const industryInput = document.getElementById("client-industry") as HTMLInputElement;
    
    setClients([...clients, {
      name: clientName,
      contact: contactInput?.value || "",
      email: emailInput?.value || "",
      phone: phoneInput?.value || "",
      projects: 0,
      region: newClientRegion,
      industry: industryInput?.value || "",
      subActivity: newClientSubActivity,
      accountingStandards: newClientAccountingStandards
    }]);
    
    toast({
      title: language === "en" ? "Client Created" : "تم إنشاء العميل",
      description: language === "en" ? "New client has been added successfully" : "تم إضافة عميل جديد بنجاح",
    });
    setIsClientDialogOpen(false);
    setNewClientName("");
    setNewClientRegion("central");
    setNewClientSubActivity("");
    setNewClientAccountingStandards("IFRS");
  };

  // Projects state and handlers
  const [projects, setProjects] = useState([
    { name: "Annual Audit 2024", client: "ABC Corp", type: "audit", financialYear: 2024, progress: 65, dueDate: "2024-12-31", status: "in-progress" },
    { name: "Tax Filing Q4", client: "XYZ Ltd", type: "tax", financialYear: 2024, progress: 100, dueDate: "2024-11-15", status: "completed" },
    { name: "Financial Review", client: "DEF Inc", type: "advisory", financialYear: 2024, progress: 45, dueDate: "2024-10-30", status: "delayed" },
    { name: "Compliance Check", client: "GHI Trading", type: "compliance", financialYear: 2024, progress: 15, dueDate: "2024-12-15", status: "pending" },
    { name: "Payroll Audit", client: "JKL Services", type: "audit", financialYear: 2024, progress: 55, dueDate: "2024-11-30", status: "in-progress" },
  ]);
  const [editingProject, setEditingProject] = useState<any>(null);
  const [isEditProjectDialogOpen, setIsEditProjectDialogOpen] = useState(false);

  const handleCreateProject = () => {
    toast({
      title: language === "en" ? "Project Created" : "تم إنشاء المشروع",
      description: language === "en" ? "New project has been created successfully" : "تم إنشاء مشروع جديد بنجاح",
    });
    setIsProjectDialogOpen(false);
  };

  const handleEditProject = (project: any) => {
    setEditingProject(project);
    setEditProjectClient(project.client || "");
    setEditProjectType(project.type || "");
    setEditProjectStatus(project.status || "");
    setIsEditProjectDialogOpen(true);
  };

  const handleUpdateProject = () => {
    if (!editingProject) return;
    
    const nameInput = document.getElementById("edit-project-name") as HTMLInputElement;
    const progressInput = document.getElementById("edit-project-progress") as HTMLInputElement;
    const dueDateInput = document.getElementById("edit-project-due-date") as HTMLInputElement;
    const financialYearInput = document.getElementById("edit-project-financial-year") as HTMLInputElement;
    
    setProjects(projects.map(p => 
      p.name === editingProject.name 
        ? {
            ...p,
            name: nameInput?.value || p.name,
            client: editProjectClient || p.client,
            type: editProjectType || p.type,
            status: editProjectStatus || p.status,
            progress: parseInt(progressInput?.value) || p.progress,
            dueDate: dueDateInput?.value || p.dueDate,
            financialYear: parseInt(financialYearInput?.value) || p.financialYear,
          }
        : p
    ));
    
    toast({
      title: language === "en" ? "Project Updated" : "تم تحديث المشروع",
      description: language === "en" ? "Project has been updated successfully" : "تم تحديث المشروع بنجاح",
    });
    setIsEditProjectDialogOpen(false);
    setEditingProject(null);
    setEditProjectClient("");
    setEditProjectType("");
    setEditProjectStatus("");
  };

  const handleDeleteProject = (projectName: string) => {
    setDeleteTarget({ type: 'project', name: projectName });
    setIsDeleteConfirmOpen(true);
  };
  
  const confirmDelete = () => {
    if (!deleteTarget) return;
    
    if (deleteTarget.type === 'project') {
      setProjects(projects.filter(p => p.name !== deleteTarget.name));
      toast({
        title: language === "en" ? "Project Deleted" : "تم حذف المشروع",
        description: language === "en" ? "Project has been deleted successfully" : "تم حذف المشروع بنجاح",
      });
    } else if (deleteTarget.type === 'client') {
      setClients(clients.filter(c => c.name !== deleteTarget.name));
      toast({
        title: language === "en" ? "Client Deleted" : "تم حذف العميل",
        description: language === "en" ? "Client has been deleted successfully" : "تم حذف العميل بنجاح",
      });
    }
    
    setIsDeleteConfirmOpen(false);
    setDeleteTarget(null);
  };
  
  // Client handlers
  const handleEditClient = (client: any) => {
    setEditingClient(client);
    setEditClientRegion(client.region || "central");
    setEditClientSubActivity(client.subActivity || "");
    setEditClientAccountingStandards(client.accountingStandards || "IFRS");
    setIsEditClientDialogOpen(true);
  };
  
  const handleUpdateClient = () => {
    if (!editingClient) return;
    
    const nameInput = document.getElementById("edit-client-name") as HTMLInputElement;
    const contactInput = document.getElementById("edit-client-contact") as HTMLInputElement;
    const emailInput = document.getElementById("edit-client-email") as HTMLInputElement;
    const phoneInput = document.getElementById("edit-client-phone") as HTMLInputElement;
    const industryInput = document.getElementById("edit-client-industry") as HTMLInputElement;
    const subActivityInput = document.getElementById("edit-client-sub-activity") as HTMLInputElement;
    
    setClients(clients.map(c => 
      c.name === editingClient.name 
        ? {
            ...c,
            name: nameInput?.value || c.name,
            contact: contactInput?.value || c.contact,
            email: emailInput?.value || c.email,
            phone: phoneInput?.value || c.phone,
            industry: industryInput?.value || c.industry,
            region: editClientRegion || c.region,
            subActivity: subActivityInput?.value || c.subActivity,
            accountingStandards: editClientAccountingStandards || c.accountingStandards,
          }
        : c
    ));
    
    toast({
      title: language === "en" ? "Client Updated" : "تم تحديث العميل",
      description: language === "en" ? "Client has been updated successfully" : "تم تحديث العميل بنجاح",
    });
    setIsEditClientDialogOpen(false);
    setEditingClient(null);
    setEditClientRegion("");
    setEditClientSubActivity("");
    setEditClientAccountingStandards("");
  };
  
  const handleDeleteClient = (clientName: string) => {
    setDeleteTarget({ type: 'client', name: clientName });
    setIsDeleteConfirmOpen(true);
  };
  
  // Resource handlers
  const handleUpdateResource = () => {
    if (!editingResource) return;
    
    toast({
      title: language === "en" ? "Resource Updated" : "تم تحديث المورد",
      description: language === "en" ? "Resource assignment has been updated successfully" : "تم تحديث تعيين المورد بنجاح",
    });
    setIsEditResourceDialogOpen(false);
    setEditingResource(null);
  };

  const handleExport = (format: "csv" | "xls") => {
    // Get timesheet data
    const timesheetData = [
      { employee: "Ahmed Hassan", project: "Annual Audit 2024", date: "2024-10-20", hours: 8.5, status: "Approved" },
      { employee: "Sarah Ali", project: "Tax Filing Q4", date: "2024-10-20", hours: 7.0, status: "Approved" },
      { employee: "Omar Ali", project: "Financial Review", date: "2024-10-21", hours: 6.5, status: "Pending" },
      { employee: "Fatima Omar", project: "Payroll Audit", date: "2024-10-21", hours: 8.0, status: "Pending" },
      { employee: "Mohammed Khan", project: "Annual Audit 2024", date: "2024-10-19", hours: 9.0, status: "Approved" },
      { employee: "Ali Hassan", project: "Compliance Check", date: "2024-10-21", hours: 5.5, status: "Pending" },
    ];
    
    // Filter data based on selected filter
    let filteredData = timesheetData;
    if (timesheetFilter === "employee") {
      filteredData = timesheetData.filter(d => ["Ahmed Hassan", "Sarah Ali"].includes(d.employee));
    } else if (timesheetFilter === "project") {
      filteredData = timesheetData.filter(d => ["Financial Review", "Payroll Audit"].includes(d.project));
    } else if (timesheetFilter === "client") {
      filteredData = timesheetData.filter(d => ["Annual Audit 2024", "Compliance Check"].includes(d.project));
    }
    
    // Create CSV content
    if (format === "csv") {
      const headers = ["Employee", "Project", "Date", "Hours", "Status"];
      const csvContent = [
        headers.join(","),
        ...filteredData.map(row => 
          [row.employee, row.project, row.date, row.hours, row.status].join(",")
        )
      ].join("\n");
      
      // Create and download file
      const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
      const link = document.createElement("a");
      link.href = URL.createObjectURL(blob);
      link.download = `timesheet_export_${new Date().toISOString().split('T')[0]}.csv`;
      link.click();
      URL.revokeObjectURL(link.href);
    } else {
      // For XLS, create a simple HTML table that Excel can open
      const headers = ["Employee", "Project", "Date", "Hours", "Status"];
      const xlsContent = `
        <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel">
        <head><meta charset="UTF-8"></head>
        <body>
          <table>
            <tr>${headers.map(h => `<th>${h}</th>`).join("")}</tr>
            ${filteredData.map(row => `
              <tr>
                <td>${row.employee}</td>
                <td>${row.project}</td>
                <td>${row.date}</td>
                <td>${row.hours}</td>
                <td>${row.status}</td>
              </tr>
            `).join("")}
          </table>
        </body>
        </html>
      `;
      
      const blob = new Blob([xlsContent], { type: "application/vnd.ms-excel" });
      const link = document.createElement("a");
      link.href = URL.createObjectURL(blob);
      link.download = `timesheet_export_${new Date().toISOString().split('T')[0]}.xls`;
      link.click();
      URL.revokeObjectURL(link.href);
    }
    
    toast({
      title: language === "en" ? "Export Complete" : "اكتمل التصدير",
      description: language === "en" ? `Data exported as ${format.toUpperCase()}` : `تم تصدير البيانات بصيغة ${format.toUpperCase()}`,
    });
  };

  const text = {
    dashboard: t("adminDashboard"),
    createUser: t("createUser"),
    createClient: t("createClient"),
    createProject: t("createProject"),
    activeProjects: t("activeProjects"),
    totalHours: t("totalHours"),
    tasksCompleted: t("tasksCompleted"),
    delayedProjects: t("delayedProjects"),
    name: t("name"),
    email: t("email"),
    role: t("role"),
    phone: t("phone"),
    address: t("address"),
    contactPerson: t("contactPerson"),
    actions: t("actions"),
    edit: t("edit"),
    delete: t("delete"),
    save: t("save"),
    cancel: t("cancel"),
    client: t("clients"),
    status: t("status"),
    budget: t("budget"),
    progress: t("progress"),
    dueDate: t("dueDate"),
    assignResources: t("assignResources"),
    employee: t("employee"),
    manager: t("manager"),
    hoursLogged: t("hoursLogged"),
    exportTimesheets: t("exportTimesheets"),
    startDate: t("startDate"),
    endDate: t("endDate"),
    filterBy: t("filterBy"),
    format: t("format"),
    projectName: t("projectName"),
    description: t("description"),
    plannedHours: t("plannedHours"),
    phases: t("phases"),
    password: t("password"),
    company: t("company"),
    industry: t("industry"),
    projectStatus: t("projectStatus"),
    teamUtilization: t("teamUtilization"),
    projects: t("projects"),
    settings: t("settings"),
  };

  // Chart data

  const projectStatusData = [
    { name: language === "en" ? "Completed" : "مكتمل", value: 8, color: "hsl(var(--success))" },
    { name: language === "en" ? "In Progress" : "قيد التنفيذ", value: 18, color: "hsl(var(--accent))" },
    { name: language === "en" ? "Delayed" : "متأخر", value: 3, color: "hsl(var(--destructive))" },
    { name: language === "en" ? "Pending" : "معلق", value: 5, color: "hsl(var(--muted))" },
  ];

  const monthlyTrendsData = [
    { month: "Jan", hours: 280, projects: 12 },
    { month: "Feb", hours: 320, projects: 14 },
    { month: "Mar", hours: 295, projects: 13 },
    { month: "Apr", hours: 380, projects: 16 },
    { month: "May", hours: 340, projects: 15 },
    { month: "Jun", hours: 420, projects: 18 },
  ];

  const utilizationData = [
    { name: "Ahmed Hassan", utilization: 98 },
    { name: "Sarah Ali", utilization: 89 },
    { name: "Mohammed Khan", utilization: 86 },
    { name: "Fatima Omar", utilization: 80 },
    { name: "Omar Ali", utilization: 72 },
  ];

  return (
    <>
      <DashboardLayout
        sidebar={<AdminSidebar />}
        title={text.dashboard}
      >
      <div className="p-6 space-y-6">
        <AppBreadcrumb items={[
          { label: text.dashboard, href: "/dashboard/admin" },
          { label: t("overview") }
        ]} />

            {currentView === "overview" && (
          <div className="space-y-6">
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
                  <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                      <CardTitle className="text-sm font-medium">{text.activeProjects}</CardTitle>
                      <FolderOpen className="h-4 w-4 text-accent" />
                    </CardHeader>
                    <CardContent>
                      <div className="text-3xl font-bold">18</div>
                      <p className="text-xs text-muted-foreground mt-2">
                        {language === "en" ? "+2 from last month" : "+2 من الشهر الماضي"}
                      </p>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                      <CardTitle className="text-sm font-medium">{text.totalHours}</CardTitle>
                      <Clock className="h-4 w-4 text-success" />
                    </CardHeader>
                    <CardContent>
                      <div className="text-3xl font-bold">3,248</div>
                      <p className="text-xs text-muted-foreground mt-2">
                        {language === "en" ? "This month" : "هذا الشهر"}
                      </p>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                      <CardTitle className="text-sm font-medium">{text.tasksCompleted}</CardTitle>
                      <CheckCircle className="h-4 w-4 text-success" />
                    </CardHeader>
                    <CardContent>
                      <div className="text-3xl font-bold">157</div>
                      <p className="text-xs text-muted-foreground mt-2">
                        {language === "en" ? "+12 this week" : "+12 هذا الأسبوع"}
                      </p>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                      <CardTitle className="text-sm font-medium">{text.delayedProjects}</CardTitle>
                      <AlertCircle className="h-4 w-4 text-destructive" />
                    </CardHeader>
                    <CardContent>
                      <div className="text-3xl font-bold text-destructive">3</div>
                      <p className="text-xs text-muted-foreground mt-2">
                        {language === "en" ? "Needs attention" : "يحتاج إلى اهتمام"}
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
                          <BarChart data={projectStatusData} margin={{ top: 5, right: 5, bottom: 5, left: 5 }}>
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
                          <BarChart data={utilizationData} layout="vertical" margin={{ top: 5, right: 5, bottom: 5, left: 5 }}>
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

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Target className="h-5 w-5" />
                      {text.teamUtilization}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>{text.employee}</TableHead>
                          <TableHead className="text-right">{text.hoursLogged}</TableHead>
                          <TableHead className="text-right">{language === "en" ? "Utilization" : "الاستخدام"}</TableHead>
                          <TableHead className="text-right">{text.status}</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        <TableRow>
                          <TableCell className="font-medium">Ahmed Hassan</TableCell>
                          <TableCell className="text-right">156 hrs</TableCell>
                          <TableCell className="text-right">
                            <div className="flex items-center gap-2 justify-end">
                              <div className="h-2 w-20 bg-secondary rounded-full">
                                <div className="h-full bg-success rounded-full" style={{ width: "98%" }} />
                              </div>
                              98%
                            </div>
                          </TableCell>
                          <TableCell className="text-right">
                            <span className="text-success">{language === "en" ? "Optimal" : "مثالي"}</span>
                          </TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell className="font-medium">Sarah Ali</TableCell>
                          <TableCell className="text-right">142 hrs</TableCell>
                          <TableCell className="text-right">
                            <div className="flex items-center gap-2 justify-end">
                              <div className="h-2 w-20 bg-secondary rounded-full">
                                <div className="h-full bg-success rounded-full" style={{ width: "89%" }} />
                              </div>
                              89%
                            </div>
                          </TableCell>
                          <TableCell className="text-right">
                            <span className="text-success">{language === "en" ? "Good" : "جيد"}</span>
                          </TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell className="font-medium">Mohammed Khan</TableCell>
                          <TableCell className="text-right">138 hrs</TableCell>
                          <TableCell className="text-right">
                            <div className="flex items-center gap-2 justify-end">
                              <div className="h-2 w-20 bg-secondary rounded-full">
                                <div className="h-full bg-accent rounded-full" style={{ width: "86%" }} />
                              </div>
                              86%
                            </div>
                          </TableCell>
                          <TableCell className="text-right">
                            <span className="text-accent">{language === "en" ? "Good" : "جيد"}</span>
                          </TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell className="font-medium">Fatima Omar</TableCell>
                          <TableCell className="text-right">128 hrs</TableCell>
                          <TableCell className="text-right">
                            <div className="flex items-center gap-2 justify-end">
                              <div className="h-2 w-20 bg-secondary rounded-full">
                                <div className="h-full bg-warning rounded-full" style={{ width: "80%" }} />
                              </div>
                              80%
                            </div>
                          </TableCell>
                          <TableCell className="text-right">
                            <span className="text-warning">{language === "en" ? "Average" : "متوسط"}</span>
                          </TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell className="font-medium">Omar Ali</TableCell>
                          <TableCell className="text-right">115 hrs</TableCell>
                          <TableCell className="text-right">
                            <div className="flex items-center gap-2 justify-end">
                              <div className="h-2 w-20 bg-secondary rounded-full">
                                <div className="h-full bg-warning rounded-full" style={{ width: "72%" }} />
                              </div>
                              72%
                            </div>
                          </TableCell>
                          <TableCell className="text-right">
                            <span className="text-warning">{language === "en" ? "Average" : "متوسط"}</span>
                          </TableCell>
                        </TableRow>
                      </TableBody>
                    </Table>
                  </CardContent>
                </Card>
              </div>
            )}

            {currentView === "users" && (
              <div className="space-y-6">
                <div className="flex justify-between items-center">
                  <h2 className="text-2xl font-bold">{t("userManagement")}</h2>
                  <Dialog open={isUserDialogOpen} onOpenChange={setIsUserDialogOpen}>
                    <DialogTrigger asChild>
                      <Button className="gap-2">
                        <Plus className="h-4 w-4" />
                        {text.createUser}
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>{text.createUser}</DialogTitle>
                        <DialogDescription>Add a new user to the system</DialogDescription>
                      </DialogHeader>
                      <div className="grid gap-4 py-4">
                        <div className="grid gap-2">
                          <Label htmlFor="user-name">{text.name}</Label>
                          <Input id="user-name" placeholder="John Doe" />
                        </div>
                        <div className="grid gap-2">
                          <Label htmlFor="user-email">{text.email}</Label>
                          <Input id="user-email" type="email" placeholder="john@example.com" />
                        </div>
                        <div className="grid gap-2">
                          <Label htmlFor="user-phone">{text.phone}</Label>
                          <Input id="user-phone" placeholder="+966 XX XXX XXXX" />
                        </div>
                        <div className="grid gap-2">
                          <Label htmlFor="user-password">{text.password}</Label>
                          <Input id="user-password" type="password" />
                        </div>
                        <div className="grid md:grid-cols-2 gap-4">
                          <div className="grid gap-2">
                            <Label htmlFor="user-hourly-rate">
                              {language === "en" ? "Hourly Rate" : "المعدل الساعي"}
                            </Label>
                            <Input 
                              id="user-hourly-rate" 
                              type="number" 
                              step="0.01" 
                              min="0" 
                              placeholder="85.00" 
                            />
                          </div>
                          <div className="grid gap-2">
                            <Label htmlFor="user-currency">
                              {language === "en" ? "Currency" : "العملة"}
                            </Label>
                            <Select value={newUserCurrency} onValueChange={setNewUserCurrency}>
                              <SelectTrigger id="user-currency">
                                <SelectValue placeholder={language === "en" ? "Select currency" : "اختر العملة"} />
                              </SelectTrigger>
                              <SelectContent>
                                {currencyOptions.map((currency) => (
                                  <SelectItem key={currency.value} value={currency.value}>
                                    {currency.label}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                        </div>
                        <div className="grid gap-2">
                          <Label htmlFor="user-role">{text.role}</Label>
                          <Select value={newUserRole} onValueChange={setNewUserRole}>
                            <SelectTrigger id="user-role">
                              <SelectValue placeholder={language === "en" ? "Select role" : "اختر الدور"} />
                            </SelectTrigger>
                            <SelectContent>
                              {roleOptions.map((role) => (
                                <SelectItem key={role.value} value={role.value}>
                                  {language === "en" ? role.labelEn : role.labelAr}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                        {newUserRole === "regional-partner" && (
                          <div className="grid gap-2">
                            <Label htmlFor="user-region">{language === "en" ? "Assigned Region" : "المنطقة المعينة"}</Label>
                            <Select value={newUserRegion} onValueChange={setNewUserRegion}>
                              <SelectTrigger id="user-region">
                                <SelectValue placeholder={language === "en" ? "Select region" : "اختر المنطقة"} />
                              </SelectTrigger>
                              <SelectContent>
                                {regions.map((region) => (
                                  <SelectItem key={region.value} value={region.value}>
                                    {language === "en" ? region.labelEn : region.labelAr}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                        )}
                        <UserPermissionsEditor
                          role={newUserRole as UserRole}
                          currentOverrides={newUserPermissions}
                          onChange={setNewUserPermissions}
                        />
                      </div>
                      <DialogFooter>
                        <Button variant="outline" onClick={() => setIsUserDialogOpen(false)}>{text.cancel}</Button>
                        <Button onClick={handleCreateUser}>{text.save}</Button>
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>
                </div>

                <Card>
                  <CardContent className="p-0">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>{text.name}</TableHead>
                          <TableHead>{text.email}</TableHead>
                          <TableHead>{text.role}</TableHead>
                          <TableHead>{text.phone}</TableHead>
                          <TableHead>{language === "en" ? "Hourly Rate" : "المعدل الساعي"}</TableHead>
                          <TableHead>{text.status}</TableHead>
                          <TableHead className="text-right">{text.actions}</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {users.map((user, index) => (
                          <TableRow key={index}>
                            <TableCell className="font-medium">{user.name}</TableCell>
                            <TableCell>{user.email}</TableCell>
                            <TableCell>{user.role}</TableCell>
                            <TableCell>{user.phone}</TableCell>
                            <TableCell>
                              {user.currency} {user.hourlyRate.toFixed(2)}/hr
                            </TableCell>
                            <TableCell>
                              <span className="text-success">
                                {language === "en" ? user.status : "نشط"}
                              </span>
                            </TableCell>
                            <TableCell className="text-right">
                              <div className="flex gap-2 justify-end">
                                <Button 
                                  size="sm" 
                                  variant="ghost" 
                                  onClick={() => handleEditUser(user)}
                                >
                                  <Edit className="h-4 w-4" />
                                </Button>
                                <Button size="sm" variant="ghost">
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </CardContent>
                </Card>
                
                {/* Edit User Dialog */}
                <Dialog open={isEditUserDialogOpen} onOpenChange={setIsEditUserDialogOpen}>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>{language === "en" ? "Edit User" : "تعديل المستخدم"}</DialogTitle>
                      <DialogDescription>
                        {language === "en" ? "Update user information" : "تحديث معلومات المستخدم"}
                      </DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                      <div className="grid gap-2">
                        <Label htmlFor="edit-user-name">{text.name}</Label>
                        <Input 
                          id="edit-user-name" 
                          defaultValue={editingUser?.name}
                          placeholder="John Doe" 
                        />
                      </div>
                      <div className="grid gap-2">
                        <Label htmlFor="edit-user-email">{text.email}</Label>
                        <Input 
                          id="edit-user-email" 
                          type="email" 
                          defaultValue={editingUser?.email}
                          placeholder="john@example.com" 
                        />
                      </div>
                      <div className="grid gap-2">
                        <Label htmlFor="edit-user-phone">{text.phone}</Label>
                        <Input 
                          id="edit-user-phone" 
                          defaultValue={editingUser?.phone}
                          placeholder="+966 XX XXX XXXX" 
                        />
                      </div>
                      <div className="grid md:grid-cols-2 gap-4">
                        <div className="grid gap-2">
                          <Label htmlFor="edit-user-hourly-rate">
                            {language === "en" ? "Hourly Rate" : "المعدل الساعي"}
                          </Label>
                          <Input 
                            id="edit-user-hourly-rate" 
                            type="number" 
                            step="0.01" 
                            min="0"
                            defaultValue={editingUser?.hourlyRate}
                            placeholder="85.00" 
                          />
                        </div>
                        <div className="grid gap-2">
                          <Label htmlFor="edit-user-currency">
                            {language === "en" ? "Currency" : "العملة"}
                          </Label>
                          <Select value={editUserCurrency} onValueChange={setEditUserCurrency}>
                            <SelectTrigger id="edit-user-currency">
                              <SelectValue placeholder={language === "en" ? "Select currency" : "اختر العملة"} />
                            </SelectTrigger>
                            <SelectContent>
                              {currencyOptions.map((currency) => (
                                <SelectItem key={currency.value} value={currency.value}>
                                  {currency.label}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                      <div className="grid gap-2">
                        <Label htmlFor="edit-user-role">{text.role}</Label>
                        <Select value={editUserRole} onValueChange={setEditUserRole}>
                          <SelectTrigger id="edit-user-role">
                            <SelectValue placeholder={language === "en" ? "Select role" : "اختر الدور"} />
                          </SelectTrigger>
                          <SelectContent>
                            {roleOptions.map((role) => (
                              <SelectItem key={role.value} value={role.value}>
                                {language === "en" ? role.labelEn : role.labelAr}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      {editUserRole === "regional-partner" && (
                        <div className="grid gap-2">
                          <Label htmlFor="edit-user-region">{language === "en" ? "Assigned Region" : "المنطقة المعينة"}</Label>
                          <Select value={editUserRegion} onValueChange={setEditUserRegion}>
                            <SelectTrigger id="edit-user-region">
                              <SelectValue placeholder={language === "en" ? "Select region" : "اختر المنطقة"} />
                            </SelectTrigger>
                            <SelectContent>
                              {regions.map((region) => (
                                <SelectItem key={region.value} value={region.value}>
                                  {language === "en" ? region.labelEn : region.labelAr}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      )}
                      <UserPermissionsEditor
                        role={editUserRole as UserRole}
                        currentOverrides={editUserPermissions}
                        onChange={setEditUserPermissions}
                      />
                    </div>
                    <DialogFooter>
                      <Button variant="outline" onClick={() => setIsEditUserDialogOpen(false)}>
                        {text.cancel}
                      </Button>
                      <Button onClick={handleUpdateUser}>{text.save}</Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              </div>
            )}

            {currentView === "clients" && (
              <div className="space-y-6">
                <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold">{language === "en" ? "Client Management" : "إدارة العملاء"}</h2>
              <Dialog open={isClientDialogOpen} onOpenChange={setIsClientDialogOpen}>
                <DialogTrigger asChild>
                  <Button className="gap-2">
                    <Plus className="h-4 w-4" />
                    {text.createClient}
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl">
                  <DialogHeader>
                    <DialogTitle>{text.createClient}</DialogTitle>
                    <DialogDescription>Add a new client to the system</DialogDescription>
                  </DialogHeader>
                  <div className="grid gap-4 py-4">
                    <div className="grid md:grid-cols-2 gap-4">
                      <div className="grid gap-2">
                        <Label htmlFor="client-name">{text.company} <span className="text-destructive">*</span></Label>
                        <Input 
                          id="client-name" 
                          placeholder="ABC Corporation" 
                          value={newClientName}
                          onChange={(e) => setNewClientName(e.target.value)}
                        />
                      </div>
                      <div className="grid gap-2">
                        <Label htmlFor="client-region">{language === "en" ? "Region" : "المنطقة"} <span className="text-destructive">*</span></Label>
                        <Select value={newClientRegion} onValueChange={setNewClientRegion}>
                          <SelectTrigger id="client-region">
                            <SelectValue placeholder={language === "en" ? "Select region" : "اختر المنطقة"} />
                          </SelectTrigger>
                          <SelectContent>
                            {regions.map((region) => (
                              <SelectItem key={region.value} value={region.value}>
                                {language === "en" ? region.labelEn : region.labelAr}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    <div className="grid md:grid-cols-2 gap-4">
                      <div className="grid gap-2">
                        <Label htmlFor="client-industry">{text.industry}</Label>
                        <Input id="client-industry" placeholder="Financial Services" />
                      </div>
                      <div className="grid gap-2">
                        <Label htmlFor="client-sub-activity">{language === "en" ? "Sub-Activity" : "النشاط الفرعي"}</Label>
                        <Input 
                          id="client-sub-activity" 
                          placeholder={language === "en" ? "Investment Banking" : "الخدمات المصرفية الاستثمارية"}
                          value={newClientSubActivity}
                          onChange={(e) => setNewClientSubActivity(e.target.value)}
                        />
                      </div>
                    </div>
                    <div className="grid md:grid-cols-2 gap-4">
                      <div className="grid gap-2">
                        <Label htmlFor="client-accounting-standards">{language === "en" ? "Accounting Standards" : "المعايير المحاسبية"}</Label>
                        <Select value={newClientAccountingStandards} onValueChange={setNewClientAccountingStandards}>
                          <SelectTrigger id="client-accounting-standards">
                            <SelectValue placeholder={language === "en" ? "Select standards" : "اختر المعايير"} />
                          </SelectTrigger>
                          <SelectContent>
                            {accountingStandardsOptions.map((option) => (
                              <SelectItem key={option.value} value={option.value}>
                                {language === "en" ? option.labelEn : option.labelAr}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="grid gap-2">
                        <Label htmlFor="client-contact">{text.contactPerson}</Label>
                        <Input id="client-contact" placeholder="John Doe" />
                      </div>
                    </div>
                    <div className="grid md:grid-cols-2 gap-4">
                      <div className="grid gap-2">
                        <Label htmlFor="client-email">{text.email}</Label>
                        <Input id="client-email" type="email" placeholder="contact@company.com" />
                      </div>
                      <div className="grid gap-2">
                        <Label htmlFor="client-phone">{text.phone}</Label>
                        <Input id="client-phone" placeholder="+966 XX XXX XXXX" />
                      </div>
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="client-address">{text.address}</Label>
                      <Textarea id="client-address" placeholder={language === "en" ? "Company address" : "عنوان الشركة"} />
                    </div>
                  </div>
                  <DialogFooter>
                    <Button variant="outline" onClick={() => setIsClientDialogOpen(false)}>{text.cancel}</Button>
                    <Button onClick={handleCreateClient}>{text.save}</Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
                </div>

                <Card>
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>{text.company}</TableHead>
                      <TableHead>{language === "en" ? "Region" : "المنطقة"}</TableHead>
                      <TableHead>{text.industry}</TableHead>
                      <TableHead>{language === "en" ? "Sub-Activity" : "النشاط الفرعي"}</TableHead>
                      <TableHead>{language === "en" ? "Accounting Standards" : "المعايير المحاسبية"}</TableHead>
                      <TableHead>{text.contactPerson}</TableHead>
                      <TableHead className="text-right">{language === "en" ? "Projects" : "المشاريع"}</TableHead>
                      <TableHead className="text-right">{text.actions}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {clients.map((client, index) => {
                      const regionLabel = regions.find(r => r.value === client.region);
                      return (
                        <TableRow key={index}>
                          <TableCell className="font-medium">{client.name}</TableCell>
                          <TableCell>{regionLabel ? (language === "en" ? regionLabel.labelEn : regionLabel.labelAr) : client.region}</TableCell>
                          <TableCell>{client.industry}</TableCell>
                          <TableCell>{client.subActivity || "-"}</TableCell>
                          <TableCell>{client.accountingStandards}</TableCell>
                          <TableCell>{client.contact}</TableCell>
                          <TableCell className="text-right">{client.projects}</TableCell>
                          <TableCell className="text-right">
                            <div className="flex gap-2 justify-end">
                              <Button size="sm" variant="ghost" aria-label={text.edit} onClick={() => handleEditClient(client)}><Edit className="h-4 w-4" /></Button>
                              <Button size="sm" variant="ghost" aria-label={text.delete} onClick={() => handleDeleteClient(client.name)}><Trash2 className="h-4 w-4" /></Button>
                            </div>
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

            {currentView === "projects" && (
              <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold">{language === "en" ? "Project Management" : "إدارة المشاريع"}</h2>
              <Dialog open={isProjectDialogOpen} onOpenChange={setIsProjectDialogOpen}>
                <DialogTrigger asChild>
                  <Button className="gap-2">
                    <Plus className="h-4 w-4" />
                    {text.createProject}
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
                  <DialogHeader>
                    <DialogTitle>{text.createProject}</DialogTitle>
                    <DialogDescription>Create a new project with phases and scopes</DialogDescription>
                  </DialogHeader>
                  <div className="grid gap-4 py-4">
                    <div className="grid md:grid-cols-2 gap-4">
                      <div className="grid gap-2">
                        <Label htmlFor="project-name">{text.projectName}</Label>
                        <Input id="project-name" placeholder="Annual Audit 2024" />
                      </div>
                      <div className="grid gap-2">
                        <Label htmlFor="project-client">{text.client}</Label>
                        <Select>
                          <SelectTrigger id="project-client">
                            <SelectValue placeholder={language === "en" ? "Select client" : "اختر العميل"} />
                          </SelectTrigger>
                          <SelectContent>
                            {clients.map((client) => (
                              <SelectItem key={client.name} value={client.name}>
                                {client.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    <div className="grid md:grid-cols-2 gap-4">
                      <div className="grid gap-2">
                        <Label htmlFor="project-type">{language === "en" ? "Project Type" : "نوع المشروع"}</Label>
                        <Select>
                          <SelectTrigger id="project-type">
                            <SelectValue placeholder={language === "en" ? "Select type" : "اختر النوع"} />
                          </SelectTrigger>
                          <SelectContent>
                            {projectTypeOptions.map((option) => (
                              <SelectItem key={option.value} value={option.value}>
                                {language === "en" ? option.labelEn : option.labelAr}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="grid gap-2">
                        <Label htmlFor="project-financial-year">{language === "en" ? "Financial Year" : "السنة المالية"}</Label>
                        <Input id="project-financial-year" type="number" placeholder="2024" min="2000" max="2100" />
                      </div>
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="project-desc">{text.description}</Label>
                      <Textarea id="project-desc" placeholder={language === "en" ? "Project description" : "وصف المشروع"} />
                    </div>
                    <div className="grid md:grid-cols-2 gap-4">
                      <div className="grid gap-2">
                        <Label htmlFor="project-start">{text.startDate}</Label>
                        <Popover>
                          <PopoverTrigger asChild>
                            <Button variant="outline" className="justify-start text-left font-normal">
                              <CalendarIcon className="h-4 w-4" />
                              {language === "en" ? "Pick a date" : "اختر تاريخ"}
                            </Button>
                          </PopoverTrigger>
                          <PopoverContent className="w-auto p-0" align="start">
                            <Calendar mode="single" initialFocus className="pointer-events-auto" />
                          </PopoverContent>
                        </Popover>
                      </div>
                      <div className="grid gap-2">
                        <Label htmlFor="project-end">{text.dueDate}</Label>
                        <Popover>
                          <PopoverTrigger asChild>
                            <Button variant="outline" className="justify-start text-left font-normal">
                              <CalendarIcon className="h-4 w-4" />
                              {language === "en" ? "Pick a date" : "اختر تاريخ"}
                            </Button>
                          </PopoverTrigger>
                          <PopoverContent className="w-auto p-0" align="start">
                            <Calendar mode="single" initialFocus className="pointer-events-auto" />
                          </PopoverContent>
                        </Popover>
                      </div>
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="project-estimated-hours">{language === "en" ? "Estimated Hours" : "الساعات المقدرة"}</Label>
                      <Input id="project-estimated-hours" type="number" placeholder="100" min="0" />
                    </div>
                    <div className="border-t pt-4">
                      <Label className="text-base">{text.phases}</Label>
                      <div className="space-y-3 mt-3">
                        <div className="grid md:grid-cols-3 gap-3">
                          <Input placeholder={language === "en" ? "Phase name" : "اسم المرحلة"} />
                          <Input type="number" placeholder={language === "en" ? "Planned hours" : "الساعات المخططة"} />
                          <Popover>
                            <PopoverTrigger asChild>
                              <Button variant="outline" size="sm" className="justify-start text-left font-normal">
                                <CalendarIcon className="h-4 w-4" />
                                {language === "en" ? "Due date" : "تاريخ الاستحقاق"}
                              </Button>
                            </PopoverTrigger>
                            <PopoverContent className="w-auto p-0" align="start">
                              <Calendar mode="single" initialFocus className="pointer-events-auto" />
                            </PopoverContent>
                          </Popover>
                        </div>
                        <Button variant="outline" size="sm" className="gap-2">
                          <Plus className="h-4 w-4" />
                          {language === "en" ? "Add Phase" : "إضافة مرحلة"}
                        </Button>
                      </div>
                    </div>
                  </div>
                  <DialogFooter>
                    <Button variant="outline" onClick={() => setIsProjectDialogOpen(false)}>{text.cancel}</Button>
                    <Button onClick={handleCreateProject}>{text.save}</Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </div>

            <Card>
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>{text.projectName}</TableHead>
                      <TableHead>{text.client}</TableHead>
                      <TableHead>{language === "en" ? "Type" : "النوع"}</TableHead>
                      <TableHead>{language === "en" ? "Financial Year" : "السنة المالية"}</TableHead>
                      <TableHead>{text.progress}</TableHead>
                      <TableHead>{text.dueDate}</TableHead>
                      <TableHead>{text.status}</TableHead>
                      <TableHead className="text-right">{text.actions}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {projects.map((project) => {
                      const getStatusIcon = () => {
                        switch (project.status) {
                          case "completed": return <CheckCircle className="h-4 w-4" />;
                          case "delayed": return <AlertCircle className="h-4 w-4" />;
                          case "pending": return <FileText className="h-4 w-4" />;
                          default: return <Clock className="h-4 w-4" />;
                        }
                      };
                      const getStatusColor = () => {
                        switch (project.status) {
                          case "completed": return "text-success";
                          case "delayed": return "text-destructive";
                          case "pending": return "text-muted-foreground";
                          default: return "text-accent";
                        }
                      };
                      const getProgressColor = () => {
                        if (project.progress >= 100) return "bg-success";
                        if (project.status === "delayed") return "bg-warning";
                        if (project.progress < 30) return "bg-destructive";
                        return "bg-accent";
                      };
                      const getTypeLabel = () => {
                        const typeOption = projectTypeOptions.find(t => t.value === project.type);
                        return typeOption ? (language === "en" ? typeOption.labelEn : typeOption.labelAr) : project.type;
                      };
                      const getStatusLabel = () => {
                        switch (project.status) {
                          case "completed": return language === "en" ? "Completed" : "مكتمل";
                          case "delayed": return language === "en" ? "Delayed" : "متأخر";
                          case "pending": return language === "en" ? "Pending" : "معلق";
                          default: return language === "en" ? "In Progress" : "قيد التنفيذ";
                        }
                      };
                      return (
                        <TableRow key={project.name}>
                          <TableCell className="font-medium">{project.name}</TableCell>
                          <TableCell>{project.client}</TableCell>
                          <TableCell>{getTypeLabel()}</TableCell>
                          <TableCell>{project.financialYear}</TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <div className="h-2 w-24 bg-secondary rounded-full">
                                <div className={`h-full ${getProgressColor()} rounded-full`} style={{ width: `${project.progress}%` }} />
                              </div>
                              {project.progress}%
                            </div>
                          </TableCell>
                          <TableCell>{project.dueDate}</TableCell>
                          <TableCell>
                            <span className={`inline-flex items-center gap-1 ${getStatusColor()}`}>
                              {getStatusIcon()}
                              {getStatusLabel()}
                            </span>
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex gap-2 justify-end">
                              <Button size="sm" variant="ghost" onClick={() => handleEditProject(project)}><Edit className="h-4 w-4" /></Button>
                              <Button size="sm" variant="ghost" onClick={() => handleDeleteProject(project.name)}><Trash2 className="h-4 w-4" /></Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
                </CardContent>
              </Card>

              {/* Edit Project Dialog */}
              <Dialog open={isEditProjectDialogOpen} onOpenChange={setIsEditProjectDialogOpen}>
                <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
                  <DialogHeader>
                    <DialogTitle>{language === "en" ? "Edit Project" : "تعديل المشروع"}</DialogTitle>
                    <DialogDescription>{language === "en" ? "Update project details" : "تحديث تفاصيل المشروع"}</DialogDescription>
                  </DialogHeader>
                  {editingProject && (
                    <div className="grid gap-4 py-4">
                      <div className="grid md:grid-cols-2 gap-4">
                        <div className="grid gap-2">
                          <Label htmlFor="edit-project-name">{text.projectName}</Label>
                          <Input id="edit-project-name" defaultValue={editingProject.name} />
                        </div>
                        <div className="grid gap-2">
                          <Label htmlFor="edit-project-client">{text.client}</Label>
                          <Select value={editProjectClient} onValueChange={setEditProjectClient}>
                            <SelectTrigger id="edit-project-client">
                              <SelectValue placeholder={language === "en" ? "Select client" : "اختر العميل"} />
                            </SelectTrigger>
                            <SelectContent>
                              {clients.map((client) => (
                                <SelectItem key={client.name} value={client.name}>
                                  {client.name}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                      <div className="grid md:grid-cols-2 gap-4">
                        <div className="grid gap-2">
                          <Label htmlFor="edit-project-type">{language === "en" ? "Project Type" : "نوع المشروع"}</Label>
                          <Select value={editProjectType} onValueChange={setEditProjectType}>
                            <SelectTrigger id="edit-project-type">
                              <SelectValue placeholder={language === "en" ? "Select type" : "اختر النوع"} />
                            </SelectTrigger>
                            <SelectContent>
                              {projectTypeOptions.map((option) => (
                                <SelectItem key={option.value} value={option.value}>
                                  {language === "en" ? option.labelEn : option.labelAr}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="grid gap-2">
                          <Label htmlFor="edit-project-financial-year">{language === "en" ? "Financial Year" : "السنة المالية"}</Label>
                          <Input id="edit-project-financial-year" type="number" defaultValue={editingProject.financialYear} min="2000" max="2100" />
                        </div>
                      </div>
                      <div className="grid md:grid-cols-2 gap-4">
                        <div className="grid gap-2">
                          <Label htmlFor="edit-project-progress">{text.progress}</Label>
                          <Input id="edit-project-progress" type="number" defaultValue={editingProject.progress} min="0" max="100" />
                        </div>
                        <div className="grid gap-2">
                          <Label htmlFor="edit-project-status">{text.status}</Label>
                          <Select value={editProjectStatus} onValueChange={setEditProjectStatus}>
                            <SelectTrigger id="edit-project-status">
                              <SelectValue placeholder={language === "en" ? "Select status" : "اختر الحالة"} />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="in-progress">{language === "en" ? "In Progress" : "قيد التنفيذ"}</SelectItem>
                              <SelectItem value="completed">{language === "en" ? "Completed" : "مكتمل"}</SelectItem>
                              <SelectItem value="delayed">{language === "en" ? "Delayed" : "متأخر"}</SelectItem>
                              <SelectItem value="pending">{language === "en" ? "Pending" : "معلق"}</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                      <div className="grid gap-2">
                        <Label htmlFor="edit-project-due-date">{text.dueDate}</Label>
                        <Input id="edit-project-due-date" type="date" defaultValue={editingProject.dueDate} />
                      </div>
                    </div>
                  )}
                  <DialogFooter>
                    <Button variant="outline" onClick={() => setIsEditProjectDialogOpen(false)}>{text.cancel}</Button>
                    <Button onClick={handleUpdateProject}>{text.save}</Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </div>
            )}

            {currentView === "resources" && (
              <div className="space-y-6">
                <div className="flex justify-between items-center">
                  <h2 className="text-2xl font-bold">{language === "en" ? "Resource Allocation" : "تخصيص الموارد"}</h2>
                  <Dialog open={isResourceDialogOpen} onOpenChange={setIsResourceDialogOpen}>
                    <DialogTrigger asChild>
                      <Button className="gap-2">
                        <Plus className="h-4 w-4" />
                        {language === "en" ? "Assign Resource" : "تعيين مورد"}
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>{language === "en" ? "Assign Resource to Project" : "تعيين مورد للمشروع"}</DialogTitle>
                        <DialogDescription>{language === "en" ? "Assign employees and managers to projects" : "تعيين الموظفين والمديرين للمشاريع"}</DialogDescription>
                      </DialogHeader>
                      <div className="grid gap-4 py-4">
                        <div className="grid gap-2">
                          <Label>{text.projectName}</Label>
                          <Select>
                            <SelectTrigger>
                              <SelectValue placeholder="Select project" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="audit">Annual Audit 2024</SelectItem>
                              <SelectItem value="tax">Tax Filing Q4</SelectItem>
                              <SelectItem value="review">Financial Review</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="grid gap-2">
                          <Label>{language === "en" ? "Employees" : "الموظفون"}</Label>
                          <Popover>
                            <PopoverTrigger asChild>
                              <Button variant="outline" role="combobox" className="justify-between w-full">
                                {language === "en" ? "Select employees..." : "اختر الموظفين..."}
                                <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                              </Button>
                            </PopoverTrigger>
                            <PopoverContent className="w-full p-0 z-50" align="start">
                              <Command>
                                <CommandInput placeholder={language === "en" ? "Search employees..." : "ابحث عن موظف..."} />
                                <CommandList>
                                  <CommandEmpty>{language === "en" ? "No employee found." : "لم يتم العثور على موظف."}</CommandEmpty>
                                  <CommandGroup>
                                    {users.filter(u => u.role === "employee").map((user) => (
                                      <CommandItem key={user.email} value={user.name}>
                                        <Check className="mr-2 h-4 w-4 opacity-0" />
                                        {user.name}
                                      </CommandItem>
                                    ))}
                                  </CommandGroup>
                                </CommandList>
                              </Command>
                            </PopoverContent>
                          </Popover>
                        </div>
                        <div className="grid gap-2">
                          <Label>{text.manager}</Label>
                          <Select>
                            <SelectTrigger>
                              <SelectValue placeholder="Select manager" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="ahmed">Ahmed Hassan</SelectItem>
                              <SelectItem value="sarah">Sarah Ali</SelectItem>
                              <SelectItem value="mohammed">Mohammed Khan</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                      <DialogFooter>
                        <Button variant="outline" onClick={() => setIsResourceDialogOpen(false)}>{text.cancel}</Button>
                        <Button onClick={() => {
                          toast({
                            title: language === "en" ? "Resource Assigned" : "تم تعيين المورد",
                            description: language === "en" ? "Resource has been assigned successfully" : "تم تعيين المورد بنجاح",
                          });
                          setIsResourceDialogOpen(false);
                        }}>{text.save}</Button>
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>
                </div>
            
                <Card>
                  <CardHeader>
                    <CardTitle>{language === "en" ? "Assign Employees to Projects" : "تعيين الموظفين للمشاريع"}</CardTitle>
                  </CardHeader>
                  <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>{text.projectName}</TableHead>
                      <TableHead>{language === "en" ? "Assigned Employees" : "الموظفون المعينون"}</TableHead>
                      <TableHead>{language === "en" ? "Assigned Manager" : "المدير المعين"}</TableHead>
                      <TableHead className="text-right">{text.actions}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    <TableRow>
                      <TableCell className="font-medium">Annual Audit 2024</TableCell>
                      <TableCell>Ahmed, Sarah, Omar</TableCell>
                      <TableCell>Mohammed Khan</TableCell>
                      <TableCell className="text-right">
                        <Dialog open={isEditResourceDialogOpen} onOpenChange={setIsEditResourceDialogOpen}>
                          <DialogTrigger asChild>
                            <Button size="sm" variant="outline">{text.edit}</Button>
                          </DialogTrigger>
                          <DialogContent>
                            <DialogHeader>
                              <DialogTitle>{language === "en" ? "Edit Resource Assignment" : "تعديل تعيين المورد"}</DialogTitle>
                            </DialogHeader>
                            <div className="grid gap-4 py-4">
                              <div className="grid gap-2">
                                <Label>{language === "en" ? "Employees" : "الموظفون"}</Label>
                                <Popover>
                                  <PopoverTrigger asChild>
                                    <Button variant="outline" role="combobox" className="justify-between w-full">
                                      Ahmed, Sarah, Omar
                                      <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                                    </Button>
                                  </PopoverTrigger>
                                  <PopoverContent className="w-full p-0 z-50" align="start">
                                    <Command>
                                      <CommandInput placeholder={language === "en" ? "Search employees..." : "ابحث عن موظف..."} />
                                      <CommandList>
                                        <CommandEmpty>{language === "en" ? "No employee found." : "لم يتم العثور على موظف."}</CommandEmpty>
                                        <CommandGroup>
                                          {users.filter(u => u.role === "employee").map((user) => (
                                            <CommandItem key={user.email} value={user.name}>
                                              <Check className="mr-2 h-4 w-4 opacity-0" />
                                              {user.name}
                                            </CommandItem>
                                          ))}
                                        </CommandGroup>
                                      </CommandList>
                                    </Command>
                                  </PopoverContent>
                                </Popover>
                              </div>
                              <div className="grid gap-2">
                                <Label>{text.manager}</Label>
                                <Select defaultValue="mohammed">
                                  <SelectTrigger>
                                    <SelectValue />
                                  </SelectTrigger>
                                  <SelectContent>
                                    <SelectItem value="ahmed">Ahmed Hassan</SelectItem>
                                    <SelectItem value="sarah">Sarah Ali</SelectItem>
                                    <SelectItem value="mohammed">Mohammed Khan</SelectItem>
                                  </SelectContent>
                                </Select>
                              </div>
                            </div>
                            <DialogFooter>
                              <Button variant="outline" onClick={() => setIsEditResourceDialogOpen(false)}>{text.cancel}</Button>
                              <Button onClick={() => {
                                toast({
                                  title: language === "en" ? "Updated" : "تم التحديث",
                                  description: language === "en" ? "Resource assignment updated" : "تم تحديث تعيين المورد",
                                });
                                setIsEditResourceDialogOpen(false);
                              }}>{text.save}</Button>
                            </DialogFooter>
                          </DialogContent>
                        </Dialog>
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell className="font-medium">Tax Filing Q4</TableCell>
                      <TableCell>Ahmed, Omar</TableCell>
                      <TableCell>Mohammed Khan</TableCell>
                      <TableCell className="text-right">
                        <Button size="sm" variant="outline" onClick={() => setIsEditResourceDialogOpen(true)}>{text.edit}</Button>
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell className="font-medium">Financial Review</TableCell>
                      <TableCell>Sarah, Fatima, Ali</TableCell>
                      <TableCell>Ahmed Hassan</TableCell>
                      <TableCell className="text-right">
                        <Button size="sm" variant="outline" onClick={() => setIsEditResourceDialogOpen(true)}>{text.edit}</Button>
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell className="font-medium">Payroll Audit</TableCell>
                      <TableCell>Omar, Ali</TableCell>
                      <TableCell>Fatima Omar</TableCell>
                      <TableCell className="text-right">
                        <Button size="sm" variant="outline" onClick={() => setIsEditResourceDialogOpen(true)}>{text.edit}</Button>
                      </TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
                  </CardContent>
                </Card>

                <div className="grid md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>{language === "en" ? "Available Resources" : "الموارد المتاحة"}</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center p-3 bg-muted rounded-lg">
                      <div>
                        <p className="font-medium">Ahmed Hassan</p>
                        <p className="text-sm text-muted-foreground">{language === "en" ? "Senior Auditor" : "مراجع أول"}</p>
                      </div>
                      <span className="text-success">{language === "en" ? "Available" : "متاح"}</span>
                    </div>
                    <div className="flex justify-between items-center p-3 bg-muted rounded-lg">
                      <div>
                        <p className="font-medium">Sarah Ali</p>
                        <p className="text-sm text-muted-foreground">{language === "en" ? "Tax Specialist" : "أخصائي ضرائب"}</p>
                      </div>
                      <span className="text-warning">{language === "en" ? "Partially Assigned" : "معين جزئياً"}</span>
                    </div>
                    <div className="flex justify-between items-center p-3 bg-muted rounded-lg">
                      <div>
                        <p className="font-medium">Omar Ali</p>
                        <p className="text-sm text-muted-foreground">{language === "en" ? "Junior Auditor" : "مراجع مبتدئ"}</p>
                      </div>
                      <span className="text-destructive">{language === "en" ? "Fully Assigned" : "معين بالكامل"}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>{language === "en" ? "Workload Distribution" : "توزيع عبء العمل"}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <div className="flex justify-between text-sm mb-2">
                      <span>Ahmed Hassan</span>
                      <span>3 {text.projects}</span>
                    </div>
                    <div className="h-2 bg-secondary rounded-full">
                      <div className="h-full bg-success rounded-full" style={{ width: "75%" }} />
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between text-sm mb-2">
                      <span>Sarah Ali</span>
                      <span>4 {text.projects}</span>
                    </div>
                    <div className="h-2 bg-secondary rounded-full">
                      <div className="h-full bg-warning rounded-full" style={{ width: "85%" }} />
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between text-sm mb-2">
                      <span>Omar Ali</span>
                      <span>5 {text.projects}</span>
                    </div>
                    <div className="h-2 bg-secondary rounded-full">
                      <div className="h-full bg-destructive rounded-full" style={{ width: "95%" }} />
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between text-sm mb-2">
                      <span>Fatima Omar</span>
                      <span>2 {text.projects}</span>
                    </div>
                    <div className="h-2 bg-secondary rounded-full">
                      <div className="h-full bg-accent rounded-full" style={{ width: "55%" }} />
                    </div>
                  </div>
                </CardContent>
              </Card>
                </div>
              </div>
            )}

            {currentView === "timesheets" && (
              <div className="space-y-6">
                <h2 className="text-2xl font-bold">{text.exportTimesheets}</h2>
            
                <Card>
                  <CardHeader>
                    <CardTitle>{language === "en" ? "Export Filters" : "فلاتر التصدير"}</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="grid gap-2">
                    <Label>{text.startDate}</Label>
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button
                          variant="outline"
                          className={cn(
                            "justify-start text-left font-normal",
                            !exportStartDate && "text-muted-foreground"
                          )}
                        >
                          <CalendarIcon className="h-4 w-4" />
                          {exportStartDate ? format(exportStartDate, "PPP") : <span>{language === "en" ? "Pick a date" : "اختر تاريخ"}</span>}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <Calendar
                          mode="single"
                          selected={exportStartDate}
                          onSelect={setExportStartDate}
                          initialFocus
                          className="pointer-events-auto"
                        />
                      </PopoverContent>
                    </Popover>
                  </div>

                  <div className="grid gap-2">
                    <Label>{text.endDate}</Label>
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button
                          variant="outline"
                          className={cn(
                            "justify-start text-left font-normal",
                            !exportEndDate && "text-muted-foreground"
                          )}
                        >
                          <CalendarIcon className="h-4 w-4" />
                          {exportEndDate ? format(exportEndDate, "PPP") : <span>{language === "en" ? "Pick a date" : "اختر تاريخ"}</span>}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <Calendar
                          mode="single"
                          selected={exportEndDate}
                          onSelect={setExportEndDate}
                          initialFocus
                          className="pointer-events-auto"
                        />
                      </PopoverContent>
                    </Popover>
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div className="grid gap-2">
                    <Label>{text.filterBy}</Label>
                    <Select value={timesheetFilter} onValueChange={setTimesheetFilter}>
                      <SelectTrigger>
                        <SelectValue placeholder={language === "en" ? "Select filter" : "اختر الفلتر"} />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="employee">{language === "en" ? "By Employee" : "حسب الموظف"}</SelectItem>
                        <SelectItem value="client">{language === "en" ? "By Client" : "حسب العميل"}</SelectItem>
                        <SelectItem value="project">{language === "en" ? "By Project" : "حسب المشروع"}</SelectItem>
                        <SelectItem value="all">{language === "en" ? "All Data" : "جميع البيانات"}</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="grid gap-2">
                    <Label>{text.format}</Label>
                    <div className="flex gap-2">
                      <Button onClick={() => handleExport("csv")} className="flex-1 gap-2">
                        <Download className="h-4 w-4" />
                        CSV
                      </Button>
                      <Button onClick={() => handleExport("xls")} variant="secondary" className="flex-1 gap-2">
                        <Download className="h-4 w-4" />
                        XLS
                      </Button>
                    </div>
                  </div>
                </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>
                      {language === "en" ? "Timesheet Entries" : "إدخالات كشف الوقت"}
                      {timesheetFilter !== "all" && (
                        <span className="text-sm font-normal text-muted-foreground ml-2">
                          ({language === "en" ? `Filtered by: ${timesheetFilter}` : `مفلتر حسب: ${timesheetFilter}`})
                        </span>
                      )}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>{text.employee}</TableHead>
                          <TableHead>{text.projectName}</TableHead>
                          <TableHead>{language === "en" ? "Date" : "التاريخ"}</TableHead>
                          <TableHead className="text-right">{text.hoursLogged}</TableHead>
                          <TableHead>{text.status}</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {timesheetFilter === "all" || timesheetFilter === "employee" ? (
                          <>
                            <TableRow>
                              <TableCell className="font-medium">Ahmed Hassan</TableCell>
                              <TableCell>Annual Audit 2024</TableCell>
                              <TableCell>2024-10-20</TableCell>
                              <TableCell className="text-right">8.5</TableCell>
                              <TableCell>
                                <span className="text-success">{language === "en" ? "Approved" : "مُوافق عليه"}</span>
                              </TableCell>
                            </TableRow>
                            <TableRow>
                              <TableCell className="font-medium">Sarah Ali</TableCell>
                              <TableCell>Tax Filing Q4</TableCell>
                              <TableCell>2024-10-20</TableCell>
                              <TableCell className="text-right">7.0</TableCell>
                              <TableCell>
                                <span className="text-success">{language === "en" ? "Approved" : "مُوافق عليه"}</span>
                              </TableCell>
                            </TableRow>
                          </>
                        ) : null}
                        {timesheetFilter === "all" || timesheetFilter === "project" ? (
                          <>
                            <TableRow>
                              <TableCell className="font-medium">Omar Ali</TableCell>
                              <TableCell>Financial Review</TableCell>
                              <TableCell>2024-10-21</TableCell>
                              <TableCell className="text-right">6.5</TableCell>
                              <TableCell>
                                <span className="text-warning">{language === "en" ? "Pending" : "معلق"}</span>
                              </TableCell>
                            </TableRow>
                            <TableRow>
                              <TableCell className="font-medium">Fatima Omar</TableCell>
                              <TableCell>Payroll Audit</TableCell>
                              <TableCell>2024-10-21</TableCell>
                              <TableCell className="text-right">8.0</TableCell>
                              <TableCell>
                                <span className="text-warning">{language === "en" ? "Pending" : "معلق"}</span>
                              </TableCell>
                            </TableRow>
                          </>
                        ) : null}
                        {timesheetFilter === "all" || timesheetFilter === "client" ? (
                          <>
                            <TableRow>
                              <TableCell className="font-medium">Mohammed Khan</TableCell>
                              <TableCell>Annual Audit 2024</TableCell>
                              <TableCell>2024-10-19</TableCell>
                              <TableCell className="text-right">9.0</TableCell>
                              <TableCell>
                                <span className="text-success">{language === "en" ? "Approved" : "مُوافق عليه"}</span>
                              </TableCell>
                            </TableRow>
                            <TableRow>
                              <TableCell className="font-medium">Ali Hassan</TableCell>
                              <TableCell>Compliance Check</TableCell>
                              <TableCell>2024-10-21</TableCell>
                              <TableCell className="text-right">5.5</TableCell>
                              <TableCell>
                                <span className="text-warning">{language === "en" ? "Pending" : "معلق"}</span>
                              </TableCell>
                            </TableRow>
                          </>
                        ) : null}
                      </TableBody>
                    </Table>
                  </CardContent>
              </Card>
            </div>
          )}

          {currentView === "settings" && (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold">{text.settings}</h2>
              
              <div className="grid md:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle>{language === "en" ? "System Settings" : "إعدادات النظام"}</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <Label>{language === "en" ? "Company Name" : "اسم الشركة"}</Label>
                      <Input defaultValue="Acme Corporation" />
                    </div>
                    <div className="space-y-2">
                      <Label>{language === "en" ? "Fiscal Year Start" : "بداية السنة المالية"}</Label>
                      <Select defaultValue="jan">
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="jan">January</SelectItem>
                          <SelectItem value="apr">April</SelectItem>
                          <SelectItem value="jul">July</SelectItem>
                          <SelectItem value="oct">October</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label>{language === "en" ? "Default Currency" : "العملة الافتراضية"}</Label>
                      <Select defaultValue="sar">
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="sar">SAR - Saudi Riyal</SelectItem>
                          <SelectItem value="usd">USD - US Dollar</SelectItem>
                          <SelectItem value="eur">EUR - Euro</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <Button>{text.save}</Button>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>{language === "en" ? "Notifications" : "الإشعارات"}</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-center justify-between">
                      <Label>{language === "en" ? "Email Notifications" : "إشعارات البريد"}</Label>
                      <Input type="checkbox" className="w-4 h-4" defaultChecked />
                    </div>
                    <div className="flex items-center justify-between">
                      <Label>{language === "en" ? "Project Alerts" : "تنبيهات المشاريع"}</Label>
                      <Input type="checkbox" className="w-4 h-4" defaultChecked />
                    </div>
                    <div className="flex items-center justify-between">
                      <Label>{language === "en" ? "Timesheet Reminders" : "تذكيرات الكشوف"}</Label>
                      <Input type="checkbox" className="w-4 h-4" defaultChecked />
                    </div>
                    <div className="flex items-center justify-between">
                      <Label>{language === "en" ? "Weekly Reports" : "تقارير أسبوعية"}</Label>
                      <Input type="checkbox" className="w-4 h-4" />
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>{language === "en" ? "Security" : "الأمان"}</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <Label>{language === "en" ? "Password Policy" : "سياسة كلمة المرور"}</Label>
                      <Select defaultValue="medium">
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="low">{language === "en" ? "Low Security" : "أمان منخفض"}</SelectItem>
                          <SelectItem value="medium">{language === "en" ? "Medium Security" : "أمان متوسط"}</SelectItem>
                          <SelectItem value="high">{language === "en" ? "High Security" : "أمان عالي"}</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label>{language === "en" ? "Session Timeout (minutes)" : "مهلة الجلسة (دقائق)"}</Label>
                      <Input type="number" defaultValue="30" />
                    </div>
                    <div className="flex items-center justify-between">
                      <Label>{language === "en" ? "Two-Factor Authentication" : "المصادقة الثنائية"}</Label>
                      <Input type="checkbox" className="w-4 h-4" />
                    </div>
                    <Button>{text.save}</Button>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>{language === "en" ? "Backup & Data" : "النسخ الاحتياطي والبيانات"}</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <Label>{language === "en" ? "Automatic Backup" : "نسخ احتياطي تلقائي"}</Label>
                      <Select defaultValue="daily">
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="daily">{language === "en" ? "Daily" : "يومي"}</SelectItem>
                          <SelectItem value="weekly">{language === "en" ? "Weekly" : "أسبوعي"}</SelectItem>
                          <SelectItem value="monthly">{language === "en" ? "Monthly" : "شهري"}</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label>{language === "en" ? "Data Retention (months)" : "الاحتفاظ بالبيانات (شهور)"}</Label>
                      <Input type="number" defaultValue="36" />
                    </div>
                    <Button variant="outline" className="w-full">
                      {language === "en" ? "Download Backup" : "تحميل نسخة احتياطية"}
                    </Button>
                  </CardContent>
                </Card>
              </div>
            </div>
          )}

            {currentView === "permissions" && (
              <div className="space-y-6">
                <h2 className="text-2xl font-bold">
                  {language === "en" ? "Permissions Management" : "إدارة الصلاحيات"}
                </h2>
                
                <Tabs defaultValue="roles" className="w-full">
                  <TabsList className="grid w-full max-w-md grid-cols-2">
                    <TabsTrigger value="roles" className="gap-2">
                      <Shield className="h-4 w-4" />
                      {language === "en" ? "Role Defaults" : "افتراضيات الأدوار"}
                    </TabsTrigger>
                    <TabsTrigger value="users" className="gap-2">
                      <Users className="h-4 w-4" />
                      {language === "en" ? "User Overrides" : "تجاوزات المستخدمين"}
                    </TabsTrigger>
                  </TabsList>
                  
                  <TabsContent value="roles" className="mt-6">
                    <RolePermissionsEditor 
                      rolePermissions={rolePermissions}
                      onUpdateRolePermissions={handleUpdateRolePermissions}
                    />
                  </TabsContent>
                  
                  <TabsContent value="users" className="mt-6">
                    <PermissionsMatrix 
                      users={users.map(u => ({ 
                        name: u.name, 
                        email: u.email, 
                        role: u.role as UserRole,
                        permissionOverrides: u.permissionOverrides as Partial<UserPermissions>
                      }))} 
                      onUpdateUserPermissions={(email, overrides) => {
                        setUsers(prev => prev.map(u => 
                          u.email === email 
                            ? { ...u, permissionOverrides: overrides as Record<string, boolean> }
                            : u
                        ));
                      }}
                    />
                  </TabsContent>
                </Tabs>
              </div>
            )}
        </div>
      </DashboardLayout>
      
      {/* Edit Client Dialog */}
      <Dialog open={isEditClientDialogOpen} onOpenChange={setIsEditClientDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{language === "en" ? "Edit Client" : "تعديل العميل"}</DialogTitle>
            <DialogDescription>{language === "en" ? "Update client information" : "تحديث معلومات العميل"}</DialogDescription>
          </DialogHeader>
          {editingClient && (
            <div className="grid gap-4 py-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="edit-client-name">{text.company}</Label>
                  <Input id="edit-client-name" defaultValue={editingClient.name} />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="edit-client-region">{language === "en" ? "Region" : "المنطقة"}</Label>
                  <Select value={editClientRegion} onValueChange={setEditClientRegion}>
                    <SelectTrigger id="edit-client-region">
                      <SelectValue placeholder={language === "en" ? "Select region" : "اختر المنطقة"} />
                    </SelectTrigger>
                    <SelectContent>
                      {regions.map((region) => (
                        <SelectItem key={region.value} value={region.value}>
                          {language === "en" ? region.labelEn : region.labelAr}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid md:grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="edit-client-industry">{text.industry}</Label>
                  <Input id="edit-client-industry" defaultValue={editingClient.industry} />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="edit-client-sub-activity">{language === "en" ? "Sub-Activity" : "النشاط الفرعي"}</Label>
                  <Input id="edit-client-sub-activity" defaultValue={editingClient.subActivity} />
                </div>
              </div>
              <div className="grid md:grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="edit-client-accounting-standards">{language === "en" ? "Accounting Standards" : "المعايير المحاسبية"}</Label>
                  <Select value={editClientAccountingStandards} onValueChange={setEditClientAccountingStandards}>
                    <SelectTrigger id="edit-client-accounting-standards">
                      <SelectValue placeholder={language === "en" ? "Select standards" : "اختر المعايير"} />
                    </SelectTrigger>
                    <SelectContent>
                      {accountingStandardsOptions.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                          {language === "en" ? option.labelEn : option.labelAr}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="edit-client-contact">{text.contactPerson}</Label>
                  <Input id="edit-client-contact" defaultValue={editingClient.contact} />
                </div>
              </div>
              <div className="grid md:grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="edit-client-email">{text.email}</Label>
                  <Input id="edit-client-email" type="email" defaultValue={editingClient.email} />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="edit-client-phone">{text.phone}</Label>
                  <Input id="edit-client-phone" defaultValue={editingClient.phone} />
                </div>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditClientDialogOpen(false)}>{text.cancel}</Button>
            <Button onClick={handleUpdateClient}>{text.save}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      
      {/* Delete Confirmation Dialog */}
      <Dialog open={isDeleteConfirmOpen} onOpenChange={setIsDeleteConfirmOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {language === "en" ? "Confirm Delete" : "تأكيد الحذف"}
            </DialogTitle>
            <DialogDescription>
              {language === "en" 
                ? `Are you sure you want to delete "${deleteTarget?.name}"? This action cannot be undone.` 
                : `هل أنت متأكد من حذف "${deleteTarget?.name}"؟ لا يمكن التراجع عن هذا الإجراء.`}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDeleteConfirmOpen(false)}>
              {text.cancel}
            </Button>
            <Button variant="destructive" onClick={confirmDelete}>
              {text.delete}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default AdminDashboard;
