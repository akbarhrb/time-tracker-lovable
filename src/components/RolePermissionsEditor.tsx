import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useLanguage } from "@/contexts/LanguageContext";
import { 
  Permission, 
  UserRole, 
  UserPermissions,
  permissionLabels, 
  roleLabels,
  roleDescriptions,
  defaultRolePermissions 
} from "@/types";
import { 
  Building2, 
  FolderOpen, 
  Clock, 
  BarChart3, 
  Shield,
  Save,
  RotateCcw,
  Info,
  Users,
  UserCheck,
  Briefcase,
  Globe,
  KeyRound,
  Calculator
} from "lucide-react";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { toast } from "@/hooks/use-toast";

interface RolePermissionsEditorProps {
  rolePermissions: Record<UserRole, UserPermissions>;
  onUpdateRolePermissions: (role: UserRole, permissions: UserPermissions) => void;
}

const roleIcons: Record<UserRole, React.ElementType> = {
  admin: Shield,
  "admin-secretary": KeyRound,
  "admin-accounting": Calculator,
  manager: Briefcase,
  employee: UserCheck,
  partner: Users,
  "regional-partner": Globe,
};

export const RolePermissionsEditor = ({ 
  rolePermissions, 
  onUpdateRolePermissions 
}: RolePermissionsEditorProps) => {
  const { language } = useLanguage();
  const [localPermissions, setLocalPermissions] = useState<Record<UserRole, UserPermissions>>(rolePermissions);
  const [hasChanges, setHasChanges] = useState<Record<UserRole, boolean>>({
    admin: false,
    "admin-secretary": false,
    "admin-accounting": false,
    manager: false,
    employee: false,
    partner: false,
    "regional-partner": false,
  });

  const permissionGroups = {
    clients: {
      icon: Building2,
      label: { en: "Clients", ar: "العملاء" },
      permissions: ["view_clients", "edit_clients", "delete_clients"] as Permission[],
    },
    projects: {
      icon: FolderOpen,
      label: { en: "Projects", ar: "المشاريع" },
      permissions: ["view_projects", "edit_projects", "delete_projects", "assign_resources"] as Permission[],
    },
    timesheets: {
      icon: Clock,
      label: { en: "Timesheets", ar: "كشوف الوقت" },
      permissions: ["view_timesheets", "approve_timesheets", "export_timesheets"] as Permission[],
    },
    reporting: {
      icon: BarChart3,
      label: { en: "Reporting", ar: "التقارير" },
      permissions: ["view_reports", "view_analytics", "view_financial_data"] as Permission[],
    },
    admin: {
      icon: Shield,
      label: { en: "Administration", ar: "الإدارة" },
      permissions: ["manage_users", "manage_settings"] as Permission[],
    },
  };

  const roles: UserRole[] = [
    "admin",
    "admin-secretary", 
    "admin-accounting",
    "manager",
    "employee",
    "partner",
    "regional-partner"
  ];

  const handleTogglePermission = (role: UserRole, permission: Permission) => {
    setLocalPermissions(prev => {
      const newPermissions = {
        ...prev,
        [role]: {
          ...prev[role],
          [permission]: !prev[role][permission],
        },
      };
      return newPermissions;
    });
    setHasChanges(prev => ({ ...prev, [role]: true }));
  };

  const handleSaveRole = (role: UserRole) => {
    onUpdateRolePermissions(role, localPermissions[role]);
    setHasChanges(prev => ({ ...prev, [role]: false }));
    toast({
      title: language === "en" ? "Permissions Saved" : "تم حفظ الصلاحيات",
      description: language === "en" 
        ? `Role permissions for ${roleLabels[role].en} have been updated.`
        : `تم تحديث صلاحيات دور ${roleLabels[role].ar}.`,
    });
  };

  const handleResetRole = (role: UserRole) => {
    setLocalPermissions(prev => ({
      ...prev,
      [role]: defaultRolePermissions[role],
    }));
    setHasChanges(prev => ({ ...prev, [role]: true }));
  };

  const getEnabledCount = (role: UserRole) => {
    return Object.values(localPermissions[role]).filter(Boolean).length;
  };

  const getTotalPermissions = () => {
    return Object.keys(defaultRolePermissions.admin).length;
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold">
            {language === "en" ? "Role Default Permissions" : "الصلاحيات الافتراضية للأدوار"}
          </h3>
          <p className="text-sm text-muted-foreground">
            {language === "en" 
              ? "Configure default permissions for each role. Users inherit these unless overridden."
              : "قم بتكوين الصلاحيات الافتراضية لكل دور. يرث المستخدمون هذه الصلاحيات ما لم يتم تجاوزها."}
          </p>
        </div>
      </div>

      <Tabs defaultValue="admin" className="w-full">
        <ScrollArea className="w-full">
          <TabsList className="w-full justify-start h-auto flex-wrap gap-1 bg-muted/50 p-2">
            {roles.map((role) => {
              const Icon = roleIcons[role];
              return (
                <TabsTrigger 
                  key={role} 
                  value={role}
                  className="flex items-center gap-2 data-[state=active]:bg-background"
                >
                  <Icon className="h-4 w-4" />
                  <span className="hidden sm:inline">
                    {language === "en" ? roleLabels[role].en : roleLabels[role].ar}
                  </span>
                  {hasChanges[role] && (
                    <Badge variant="secondary" className="h-5 px-1.5 bg-warning/20 text-warning">
                      •
                    </Badge>
                  )}
                </TabsTrigger>
              );
            })}
          </TabsList>
        </ScrollArea>

        {roles.map((role) => {
          const Icon = roleIcons[role];
          return (
            <TabsContent key={role} value={role} className="mt-6">
              <Card>
                <CardHeader className="pb-4">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-lg bg-primary/10">
                        <Icon className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <CardTitle className="text-xl">
                          {language === "en" ? roleLabels[role].en : roleLabels[role].ar}
                        </CardTitle>
                        <CardDescription className="mt-1">
                          {language === "en" ? roleDescriptions[role].en : roleDescriptions[role].ar}
                        </CardDescription>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant="outline">
                        {getEnabledCount(role)}/{getTotalPermissions()} {language === "en" ? "enabled" : "مفعّل"}
                      </Badge>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-6">
                  {Object.entries(permissionGroups).map(([groupKey, group]) => {
                    const GroupIcon = group.icon;
                    const enabledInGroup = group.permissions.filter(p => localPermissions[role][p]).length;
                    
                    return (
                      <div key={groupKey} className="space-y-3">
                        <div className="flex items-center gap-2 pb-2 border-b">
                          <GroupIcon className="h-4 w-4 text-muted-foreground" />
                          <span className="font-medium">
                            {language === "en" ? group.label.en : group.label.ar}
                          </span>
                          <Badge variant="secondary" className="ms-auto text-xs">
                            {enabledInGroup}/{group.permissions.length}
                          </Badge>
                        </div>
                        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                          {group.permissions.map((permission) => {
                            const isEnabled = localPermissions[role][permission];
                            const isDefault = defaultRolePermissions[role][permission];
                            const isModified = isEnabled !== isDefault;
                            
                            return (
                              <div 
                                key={permission}
                                className={`flex items-center gap-3 p-3 rounded-lg border transition-colors ${
                                  isModified 
                                    ? 'bg-warning/5 border-warning/30' 
                                    : isEnabled 
                                      ? 'bg-success/5 border-success/30' 
                                      : 'bg-muted/30'
                                }`}
                              >
                                <Checkbox
                                  id={`${role}-${permission}`}
                                  checked={isEnabled}
                                  onCheckedChange={() => handleTogglePermission(role, permission)}
                                  className={isEnabled ? 'border-primary' : ''}
                                />
                                <Label 
                                  htmlFor={`${role}-${permission}`} 
                                  className="cursor-pointer flex-1 text-sm"
                                >
                                  {language === "en" 
                                    ? permissionLabels[permission].en 
                                    : permissionLabels[permission].ar}
                                </Label>
                                {isModified && (
                                  <TooltipProvider>
                                    <Tooltip>
                                      <TooltipTrigger>
                                        <Info className="h-3.5 w-3.5 text-warning" />
                                      </TooltipTrigger>
                                      <TooltipContent>
                                        <p>
                                          {language === "en" 
                                            ? `Modified from default (${isDefault ? 'enabled' : 'disabled'})`
                                            : `تم التعديل من الافتراضي (${isDefault ? 'مفعّل' : 'معطّل'})`}
                                        </p>
                                      </TooltipContent>
                                    </Tooltip>
                                  </TooltipProvider>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}

                  <div className="flex items-center justify-between pt-4 border-t">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleResetRole(role)}
                      className="gap-2"
                    >
                      <RotateCcw className="h-4 w-4" />
                      {language === "en" ? "Reset to Default" : "إعادة للافتراضي"}
                    </Button>
                    <Button
                      size="sm"
                      onClick={() => handleSaveRole(role)}
                      disabled={!hasChanges[role]}
                      className="gap-2"
                    >
                      <Save className="h-4 w-4" />
                      {language === "en" ? "Save Changes" : "حفظ التغييرات"}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          );
        })}
      </Tabs>
    </div>
  );
};
