// Region types
export type Region = "central" | "eastern" | "western" | "northern" | "southern";

// User role types
export type UserRole = 
  | "admin" 
  | "admin-secretary" 
  | "admin-accounting" 
  | "manager" 
  | "employee" 
  | "partner" 
  | "regional-partner";

// Accounting standards
export type AccountingStandard = "IFRS" | "GAAP" | "SOCPA" | "Other";

// Project types
export type ProjectType = "audit" | "tax" | "feasibility" | "advisory" | "compliance" | "other";

// Timesheet status
export type TimesheetStatus = "pending" | "approved" | "rejected";

// Permission types
export type Permission = 
  | "view_clients"
  | "edit_clients"
  | "delete_clients"
  | "view_projects"
  | "edit_projects"
  | "delete_projects"
  | "view_timesheets"
  | "approve_timesheets"
  | "export_timesheets"
  | "view_reports"
  | "view_analytics"
  | "view_financial_data"
  | "manage_users"
  | "manage_settings"
  | "assign_resources";

// User permissions interface
export interface UserPermissions {
  view_clients: boolean;
  edit_clients: boolean;
  delete_clients: boolean;
  view_projects: boolean;
  edit_projects: boolean;
  delete_projects: boolean;
  view_timesheets: boolean;
  approve_timesheets: boolean;
  export_timesheets: boolean;
  view_reports: boolean;
  view_analytics: boolean;
  view_financial_data: boolean;
  manage_users: boolean;
  manage_settings: boolean;
  assign_resources: boolean;
}

// Permission labels
export const permissionLabels: Record<Permission, { en: string; ar: string }> = {
  view_clients: { en: "View Clients", ar: "عرض العملاء" },
  edit_clients: { en: "Edit Clients", ar: "تعديل العملاء" },
  delete_clients: { en: "Delete Clients", ar: "حذف العملاء" },
  view_projects: { en: "View Projects", ar: "عرض المشاريع" },
  edit_projects: { en: "Edit Projects", ar: "تعديل المشاريع" },
  delete_projects: { en: "Delete Projects", ar: "حذف المشاريع" },
  view_timesheets: { en: "View Timesheets", ar: "عرض كشوف الوقت" },
  approve_timesheets: { en: "Approve Timesheets", ar: "الموافقة على كشوف الوقت" },
  export_timesheets: { en: "Export Timesheets", ar: "تصدير كشوف الوقت" },
  view_reports: { en: "View Reports", ar: "عرض التقارير" },
  view_analytics: { en: "View Analytics", ar: "عرض التحليلات" },
  view_financial_data: { en: "View Financial Data", ar: "عرض البيانات المالية" },
  manage_users: { en: "Manage Users", ar: "إدارة المستخدمين" },
  manage_settings: { en: "Manage Settings", ar: "إدارة الإعدادات" },
  assign_resources: { en: "Assign Resources", ar: "تخصيص الموارد" },
};

// Default permissions by role
export const defaultRolePermissions: Record<UserRole, UserPermissions> = {
  admin: {
    view_clients: true,
    edit_clients: true,
    delete_clients: true,
    view_projects: true,
    edit_projects: true,
    delete_projects: true,
    view_timesheets: true,
    approve_timesheets: true,
    export_timesheets: true,
    view_reports: true,
    view_analytics: true,
    view_financial_data: true,
    manage_users: true,
    manage_settings: true,
    assign_resources: true,
  },
  "admin-secretary": {
    view_clients: true,
    edit_clients: true,
    delete_clients: false,
    view_projects: true,
    edit_projects: false,
    delete_projects: false,
    view_timesheets: true,
    approve_timesheets: false,
    export_timesheets: true,
    view_reports: false,
    view_analytics: false,
    view_financial_data: false,
    manage_users: false,
    manage_settings: false,
    assign_resources: false,
  },
  "admin-accounting": {
    view_clients: true,
    edit_clients: false,
    delete_clients: false,
    view_projects: true,
    edit_projects: false,
    delete_projects: false,
    view_timesheets: true,
    approve_timesheets: false,
    export_timesheets: true,
    view_reports: true,
    view_analytics: true,
    view_financial_data: true,
    manage_users: false,
    manage_settings: true,
    assign_resources: false,
  },
  manager: {
    view_clients: true,
    edit_clients: false,
    delete_clients: false,
    view_projects: true,
    edit_projects: true,
    delete_projects: false,
    view_timesheets: true,
    approve_timesheets: true,
    export_timesheets: true,
    view_reports: true,
    view_analytics: true,
    view_financial_data: true,
    manage_users: false,
    manage_settings: false,
    assign_resources: true,
  },
  employee: {
    view_clients: false,
    edit_clients: false,
    delete_clients: false,
    view_projects: true,
    edit_projects: false,
    delete_projects: false,
    view_timesheets: true,
    approve_timesheets: false,
    export_timesheets: false,
    view_reports: false,
    view_analytics: false,
    view_financial_data: false,
    manage_users: false,
    manage_settings: false,
    assign_resources: false,
  },
  partner: {
    view_clients: true,
    edit_clients: false,
    delete_clients: false,
    view_projects: true,
    edit_projects: false,
    delete_projects: false,
    view_timesheets: true,
    approve_timesheets: false,
    export_timesheets: true,
    view_reports: true,
    view_analytics: true,
    view_financial_data: true,
    manage_users: false,
    manage_settings: false,
    assign_resources: false,
  },
  "regional-partner": {
    view_clients: true,
    edit_clients: true,
    delete_clients: false,
    view_projects: true,
    edit_projects: true,
    delete_projects: false,
    view_timesheets: true,
    approve_timesheets: false,
    export_timesheets: true,
    view_reports: true,
    view_analytics: true,
    view_financial_data: true,
    manage_users: false,
    manage_settings: false,
    assign_resources: false,
  },
};

// Client interface with new fields
export interface Client {
  id: string;
  name: string;
  contact: string;
  email: string;
  phone: string;
  region: Region;
  industry: string;
  subActivity: string;
  accountingStandards: AccountingStandard;
  projects: number;
  address?: string;
  logoUrl?: string;
}

// User interface with new fields
export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  phone: string;
  status: "active" | "inactive";
  hourlyRate: number;
  costPerHour: number;
  currency: string;
  assignedRegion?: Region;
  permissionOverrides?: Partial<UserPermissions>;
}

// Project interface with new fields
export interface Project {
  id: string;
  name: string;
  clientId: string;
  clientName: string;
  region: Region; // Auto-inherited from client
  projectType: ProjectType;
  financialYear: number;
  startDate: string;
  endDate: string;
  estimatedHours: number;
  actualHours: number;
  progress: number;
  status: "pending" | "in-progress" | "completed" | "delayed";
  description?: string;
}

// Timesheet entry interface
export interface TimesheetEntry {
  id: string;
  employeeId: string;
  employeeName: string;
  projectId: string;
  projectName: string;
  date: string;
  hours: number;
  activity: string;
  notes?: string;
  status: TimesheetStatus;
  approvedBy?: string;
}

// Region labels
export const regionLabels: Record<Region, { en: string; ar: string }> = {
  central: { en: "Central", ar: "المنطقة الوسطى" },
  eastern: { en: "Eastern", ar: "المنطقة الشرقية" },
  western: { en: "Western", ar: "المنطقة الغربية" },
  northern: { en: "Northern", ar: "المنطقة الشمالية" },
  southern: { en: "Southern", ar: "المنطقة الجنوبية" },
};

// Role labels
export const roleLabels: Record<UserRole, { en: string; ar: string }> = {
  admin: { en: "Admin", ar: "مسؤول" },
  "admin-secretary": { en: "Admin-Secretary", ar: "مسؤول-سكرتارية" },
  "admin-accounting": { en: "Admin-Accounting", ar: "مسؤول-محاسبة" },
  manager: { en: "Manager", ar: "مدير" },
  employee: { en: "Employee", ar: "موظف" },
  partner: { en: "Partner", ar: "شريك" },
  "regional-partner": { en: "Regional Partner", ar: "شريك إقليمي" },
};

// Role descriptions
export const roleDescriptions: Record<UserRole, { en: string; ar: string }> = {
  admin: {
    en: "The Admin has full system control. They can manage all users, roles, clients, projects, financial settings, and regional configurations. Admins can view and edit all timesheets, approve or reject submissions, update hourly cost, set estimated hours, and access all reports and profitability dashboards without restrictions.",
    ar: "المدير لديه سيطرة كاملة على النظام. يمكنه إدارة جميع المستخدمين والأدوار والعملاء والمشاريع والإعدادات المالية والتكوينات الإقليمية. يمكن للمدير عرض وتحرير جميع الجداول الزمنية والموافقة على الطلبات أو رفضها وتحديث التكلفة بالساعة وتعيين الساعات المقدرة والوصول إلى جميع التقارير ولوحات الربحية دون قيود."
  },
  "admin-secretary": {
    en: "The Admin Secretary handles client data entry and can export timesheet reports.",
    ar: "يتولى السكرتير الإداري إدخال بيانات العملاء ويمكنه تصدير تقارير الجداول الزمنية."
  },
  "admin-accounting": {
    en: "The Admin Accounting manages financial settings and handles invoicing operations.",
    ar: "يدير المحاسب الإداري الإعدادات المالية ويتعامل مع عمليات الفوترة."
  },
  manager: {
    en: "The Manager supervises project execution and employee workload. They can review, approve, or reject timesheets, assign team members to projects, monitor estimated vs actual hours, and view profitability results for all projects under their supervision. Managers cannot change system-level settings but have full operational control.",
    ar: "يشرف المدير على تنفيذ المشاريع وعبء عمل الموظفين. يمكنه مراجعة الجداول الزمنية والموافقة عليها أو رفضها، وتعيين أعضاء الفريق للمشاريع، ومراقبة الساعات المقدرة مقابل الفعلية، وعرض نتائج الربحية لجميع المشاريع تحت إشرافه. لا يمكن للمديرين تغيير إعدادات النظام ولكن لديهم سيطرة تشغيلية كاملة."
  },
  employee: {
    en: "The Employee records their work by submitting daily timesheets, logs non-billable tasks with required notes, and can view only the projects assigned to them. They can track their progress across the week but cannot access financial data, client details, or reports.",
    ar: "يسجل الموظف عمله من خلال تقديم الجداول الزمنية اليومية، وتسجيل المهام غير القابلة للفوترة مع ملاحظات مطلوبة، ويمكنه عرض المشاريع المخصصة له فقط. يمكنه تتبع تقدمه خلال الأسبوع ولكن لا يمكنه الوصول إلى البيانات المالية أو تفاصيل العملاء أو التقارير."
  },
  partner: {
    en: "The Partner has full visibility across all clients and projects in the firm. They can review overall performance, access profitability dashboards, and generate reports for any region. Partners cannot modify financial settings or manage users but have complete read and reporting access across the system.",
    ar: "الشريك لديه رؤية كاملة عبر جميع العملاء والمشاريع في الشركة. يمكنه مراجعة الأداء العام والوصول إلى لوحات الربحية وإنشاء تقارير لأي منطقة. لا يمكن للشركاء تعديل الإعدادات المالية أو إدارة المستخدمين ولكن لديهم وصول كامل للقراءة والتقارير عبر النظام."
  },
  "regional-partner": {
    en: "The Regional Partner can view all clients, projects, and reports in the system, but can only edit, update, or generate detailed reports for items within their assigned region. They have read-only access to other regions and can monitor assigned-region profitability, project progress, employee hours, and deadlines, but cannot manage users or financial settings.",
    ar: "يمكن للشريك الإقليمي عرض جميع العملاء والمشاريع والتقارير في النظام، ولكن يمكنه فقط تحرير وتحديث وإنشاء تقارير مفصلة للعناصر ضمن منطقته المخصصة. لديه وصول للقراءة فقط للمناطق الأخرى ويمكنه مراقبة ربحية المنطقة المخصصة وتقدم المشاريع وساعات الموظفين والمواعيد النهائية، ولكن لا يمكنه إدارة المستخدمين أو الإعدادات المالية."
  },
};

// Project type labels
export const projectTypeLabels: Record<ProjectType, { en: string; ar: string }> = {
  audit: { en: "Audit", ar: "تدقيق" },
  tax: { en: "Tax", ar: "ضريبة" },
  feasibility: { en: "Feasibility Study", ar: "دراسة جدوى" },
  advisory: { en: "Advisory", ar: "استشارات" },
  compliance: { en: "Compliance", ar: "امتثال" },
  other: { en: "Other", ar: "أخرى" },
};

// Accounting standards labels
export const accountingStandardsLabels: Record<AccountingStandard, { en: string; ar: string }> = {
  IFRS: { en: "IFRS", ar: "المعايير الدولية" },
  GAAP: { en: "GAAP", ar: "مبادئ المحاسبة المقبولة" },
  SOCPA: { en: "SOCPA", ar: "الهيئة السعودية" },
  Other: { en: "Other", ar: "أخرى" },
};
