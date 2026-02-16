import { useState, useEffect, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { toast } from "@/hooks/use-toast";
import { useLanguage } from "@/contexts/LanguageContext";
import { 
  Permission, 
  UserRole, 
  UserPermissions,
  permissionLabels, 
  roleLabels,
  defaultRolePermissions 
} from "@/types";
import { getAllPermissions, getEffectivePermissions } from "@/hooks/usePermissions";
import { Search, RotateCcw, Save, Shield, ChevronDown, ChevronRight, Check, X, Users, Building2, FolderOpen, Clock, FileText, Settings } from "lucide-react";

interface UserData {
  name: string;
  email: string;
  role: UserRole;
  permissionOverrides?: Partial<UserPermissions>;
}

interface PermissionsMatrixProps {
  users: UserData[];
  onUpdateUserPermissions: (email: string, overrides: Partial<UserPermissions>) => void;
}

export const PermissionsMatrix = ({ users, onUpdateUserPermissions }: PermissionsMatrixProps) => {
  const { language } = useLanguage();
  const [searchTerm, setSearchTerm] = useState("");
  const [roleFilter, setRoleFilter] = useState<string>("all");
  const [localOverrides, setLocalOverrides] = useState<Record<string, Partial<UserPermissions>>>({});
  const [hasChanges, setHasChanges] = useState(false);
  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>({
    clients: true,
    projects: true,
    timesheets: true,
    reporting: true,
    admin: true,
  });
  const [selectedUser, setSelectedUser] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<"grid" | "user">("grid");

  const allPermissions = getAllPermissions();

  // Initialize local overrides from users
  useEffect(() => {
    const initial: Record<string, Partial<UserPermissions>> = {};
    users.forEach(user => {
      if (user.permissionOverrides) {
        initial[user.email] = { ...user.permissionOverrides };
      }
    });
    setLocalOverrides(initial);
  }, [users]);

  const filteredUsers = users.filter(user => {
    const matchesSearch = user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         user.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRole = roleFilter === "all" || user.role === roleFilter;
    return matchesSearch && matchesRole;
  });

  const getEffectiveValue = (user: UserData, permission: Permission): boolean => {
    const overrides = localOverrides[user.email] || user.permissionOverrides;
    const effective = getEffectivePermissions(user.role, overrides);
    return effective[permission];
  };

  const isOverridden = (user: UserData, permission: Permission): boolean => {
    const overrides = localOverrides[user.email];
    if (!overrides) return false;
    return Object.prototype.hasOwnProperty.call(overrides, permission);
  };

  const getRoleDefault = (role: UserRole, permission: Permission): boolean => {
    return defaultRolePermissions[role][permission];
  };

  const handleTogglePermission = (userEmail: string, permission: Permission, currentValue: boolean) => {
    const user = users.find(u => u.email === userEmail);
    if (!user) return;

    const roleDefault = getRoleDefault(user.role, permission);
    const newValue = !currentValue;

    setLocalOverrides(prev => {
      const existingOverrides = prev[userEmail] || {};
      const userOverrides = { ...existingOverrides };
      
      // If new value equals role default, remove the override
      if (newValue === roleDefault) {
        delete userOverrides[permission];
      } else {
        userOverrides[permission] = newValue;
      }

      // If no overrides left, remove the user entry
      if (Object.keys(userOverrides).length === 0) {
        const { [userEmail]: _, ...rest } = prev;
        return rest;
      }

      return { ...prev, [userEmail]: userOverrides };
    });
    setHasChanges(true);
  };

  const handleResetUser = (userEmail: string) => {
    setLocalOverrides(prev => {
      const { [userEmail]: _, ...rest } = prev;
      return rest;
    });
    setHasChanges(true);
  };

  const handleSaveAll = () => {
    users.forEach(user => {
      const overrides = localOverrides[user.email] || {};
      onUpdateUserPermissions(user.email, overrides);
    });
    setHasChanges(false);
    toast({
      title: language === "en" ? "Permissions Saved" : "تم حفظ الصلاحيات",
      description: language === "en" 
        ? "All permission changes have been saved" 
        : "تم حفظ جميع تغييرات الصلاحيات",
    });
  };

  // Group permissions by category
  const permissionGroups = {
    clients: ["view_clients", "edit_clients", "delete_clients"] as Permission[],
    projects: ["view_projects", "edit_projects", "delete_projects", "assign_resources"] as Permission[],
    timesheets: ["view_timesheets", "approve_timesheets", "export_timesheets"] as Permission[],
    reporting: ["view_reports", "view_analytics", "view_financial_data"] as Permission[],
    admin: ["manage_users", "manage_settings"] as Permission[],
  };

  const groupLabels: Record<string, { en: string; ar: string; icon: any }> = {
    clients: { en: "Clients", ar: "العملاء", icon: Building2 },
    projects: { en: "Projects", ar: "المشاريع", icon: FolderOpen },
    timesheets: { en: "Timesheets", ar: "كشوف الوقت", icon: Clock },
    reporting: { en: "Reporting", ar: "التقارير", icon: FileText },
    admin: { en: "Administration", ar: "الإدارة", icon: Settings },
  };

  const toggleGroup = (group: string) => {
    setExpandedGroups(prev => ({ ...prev, [group]: !prev[group] }));
  };

  // Count overrides per user
  const getOverrideCount = (userEmail: string) => {
    return Object.keys(localOverrides[userEmail] || {}).length;
  };

  // Render permission status icon
  const PermissionIcon = ({ enabled, isOverride }: { enabled: boolean; isOverride: boolean }) => (
    <div className={`flex items-center justify-center w-6 h-6 rounded ${
      enabled 
        ? isOverride ? 'bg-blue-500 text-white' : 'bg-green-500/20 text-green-600' 
        : isOverride ? 'bg-orange-500 text-white' : 'bg-muted text-muted-foreground'
    }`}>
      {enabled ? <Check className="h-3 w-3" /> : <X className="h-3 w-3" />}
    </div>
  );

  return (
    <TooltipProvider>
      <div className="space-y-4">
        {/* Header Card */}
        <Card>
          <CardHeader className="pb-3">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-5 w-5" />
                {language === "en" ? "Permissions Matrix" : "مصفوفة الصلاحيات"}
              </CardTitle>
              <CardDescription className="mt-1">
                {language === "en" 
                  ? "Manage granular permissions for each user. Toggle permissions to override role defaults." 
                  : "إدارة الصلاحيات التفصيلية لكل مستخدم. يتم تمييز التجاوزات باللون الأزرق."}
              </CardDescription>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Filters Row */}
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="absolute start-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder={language === "en" ? "Search users..." : "البحث عن المستخدمين..."}
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="ps-10"
                />
              </div>
              <Select value={roleFilter} onValueChange={setRoleFilter}>
                <SelectTrigger className="w-full sm:w-[180px]">
                  <SelectValue placeholder={language === "en" ? "Filter by role" : "تصفية حسب الدور"} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">
                    {language === "en" ? "All Roles" : "جميع الأدوار"}
                  </SelectItem>
                  {Object.entries(roleLabels).map(([role, labels]) => (
                    <SelectItem key={role} value={role}>
                      {language === "en" ? labels.en : labels.ar}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {hasChanges && (
                <Button onClick={handleSaveAll} className="gap-2">
                  <Save className="h-4 w-4" />
                  <span className="hidden sm:inline">{language === "en" ? "Save Changes" : "حفظ التغييرات"}</span>
                  <span className="sm:hidden">{language === "en" ? "Save" : "حفظ"}</span>
                </Button>
              )}
            </div>

            {/* Legend */}
            <div className="flex flex-wrap gap-4 text-xs border rounded-lg p-3 bg-muted/30">
              <div className="flex items-center gap-2">
                <div className="w-5 h-5 rounded bg-green-500/20 flex items-center justify-center">
                  <Check className="h-3 w-3 text-green-600" />
                </div>
                <span>{language === "en" ? "Role Default On" : "مفعّل افتراضياً"}</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-5 h-5 rounded bg-muted flex items-center justify-center">
                  <X className="h-3 w-3 text-muted-foreground" />
                </div>
                <span>{language === "en" ? "Role Default Off" : "معطّل افتراضياً"}</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-5 h-5 rounded bg-blue-500 flex items-center justify-center">
                  <Check className="h-3 w-3 text-white" />
                </div>
                <span>{language === "en" ? "Override: Enabled" : "تجاوز: مفعّل"}</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-5 h-5 rounded bg-orange-500 flex items-center justify-center">
                  <X className="h-3 w-3 text-white" />
                </div>
                <span>{language === "en" ? "Override: Disabled" : "تجاوز: معطّل"}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Users List with Permissions */}
        <div className="space-y-3">
          {filteredUsers.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center text-muted-foreground">
                <Users className="h-12 w-12 mx-auto mb-4 opacity-20" />
                {language === "en" ? "No users found" : "لم يتم العثور على مستخدمين"}
              </CardContent>
            </Card>
          ) : (
            filteredUsers.map((user) => {
              const overrideCount = getOverrideCount(user.email);
              
              return (
                <Card key={user.email} className="overflow-hidden">
                  <Collapsible 
                    open={selectedUser === user.email}
                    onOpenChange={(open) => setSelectedUser(open ? user.email : null)}
                  >
                    <CollapsibleTrigger asChild>
                      <div className="flex items-center justify-between p-4 cursor-pointer hover:bg-muted/50 transition-colors">
                        <div className="flex items-center gap-4">
                          <div className="flex items-center justify-center w-10 h-10 rounded-full bg-primary/10 text-primary font-medium">
                            {user.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)}
                          </div>
                          <div>
                            <div className="font-medium">{user.name}</div>
                            <div className="text-sm text-muted-foreground">{user.email}</div>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <Badge variant="secondary">
                            {language === "en" 
                              ? roleLabels[user.role]?.en 
                              : roleLabels[user.role]?.ar}
                          </Badge>
                          {overrideCount > 0 && (
                            <Badge variant="default" className="bg-blue-500">
                              {overrideCount} {language === "en" ? "override" : "تجاوز"}{overrideCount > 1 && (language === "en" ? "s" : "")}
                            </Badge>
                          )}
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleResetUser(user.email);
                            }}
                            disabled={overrideCount === 0}
                          >
                            <RotateCcw className="h-4 w-4" />
                          </Button>
                          {selectedUser === user.email ? (
                            <ChevronDown className="h-5 w-5 text-muted-foreground" />
                          ) : (
                            <ChevronRight className="h-5 w-5 text-muted-foreground" />
                          )}
                        </div>
                      </div>
                    </CollapsibleTrigger>
                    
                    <CollapsibleContent>
                      <div className="border-t bg-muted/20 p-4">
                        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
                          {Object.entries(permissionGroups).map(([group, permissions]) => {
                            const GroupIcon = groupLabels[group].icon;
                            return (
                              <div key={group} className="space-y-2">
                                <div className="flex items-center gap-2 font-medium text-sm border-b pb-2">
                                  <GroupIcon className="h-4 w-4 text-muted-foreground" />
                                  {language === "en" ? groupLabels[group].en : groupLabels[group].ar}
                                </div>
                                <div className="space-y-1">
                                  {permissions.map(permission => {
                                    const effectiveValue = getEffectiveValue(user, permission);
                                    const overridden = isOverridden(user, permission);
                                    const roleDefault = getRoleDefault(user.role, permission);
                                    
                                    return (
                                      <div 
                                        key={permission}
                                        className={`flex items-center justify-between p-2 rounded-md cursor-pointer transition-colors hover:bg-background ${
                                          overridden ? 'bg-primary/5 ring-1 ring-primary/20' : ''
                                        }`}
                                        onClick={() => handleTogglePermission(user.email, permission, effectiveValue)}
                                      >
                                        <span className="text-sm">
                                          {language === "en" 
                                            ? permissionLabels[permission].en 
                                            : permissionLabels[permission].ar}
                                        </span>
                                        <PermissionIcon enabled={effectiveValue} isOverride={overridden} />
                                      </div>
                                    );
                                  })}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </CollapsibleContent>
                  </Collapsible>
                </Card>
              );
            })
          )}
        </div>
      </div>
    </TooltipProvider>
  );
};