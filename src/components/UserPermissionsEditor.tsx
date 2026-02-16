import { useState, useEffect } from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { useLanguage } from "@/contexts/LanguageContext";
import { 
  Permission, 
  UserRole, 
  UserPermissions,
  permissionLabels, 
  defaultRolePermissions 
} from "@/types";
import { getAllPermissions } from "@/hooks/usePermissions";
import { ChevronDown, ChevronRight, RotateCcw, Info } from "lucide-react";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

interface UserPermissionsEditorProps {
  role: UserRole;
  currentOverrides?: Partial<UserPermissions>;
  onChange: (overrides: Partial<UserPermissions>) => void;
}

export const UserPermissionsEditor = ({ 
  role, 
  currentOverrides = {}, 
  onChange 
}: UserPermissionsEditorProps) => {
  const { language } = useLanguage();
  const [localOverrides, setLocalOverrides] = useState<Partial<UserPermissions>>(currentOverrides);
  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>({
    clients: false,
    projects: false,
    timesheets: false,
    reporting: false,
    admin: false,
  });

  useEffect(() => {
    setLocalOverrides(currentOverrides);
  }, [currentOverrides]);

  useEffect(() => {
    onChange(localOverrides);
  }, [localOverrides, onChange]);

  const roleDefaults = defaultRolePermissions[role] || defaultRolePermissions.employee;

  const permissionGroups = {
    clients: ["view_clients", "edit_clients", "delete_clients"] as Permission[],
    projects: ["view_projects", "edit_projects", "delete_projects", "assign_resources"] as Permission[],
    timesheets: ["view_timesheets", "approve_timesheets", "export_timesheets"] as Permission[],
    reporting: ["view_reports", "view_analytics", "view_financial_data"] as Permission[],
    admin: ["manage_users", "manage_settings"] as Permission[],
  };

  const groupLabels = {
    clients: { en: "Clients", ar: "العملاء" },
    projects: { en: "Projects", ar: "المشاريع" },
    timesheets: { en: "Timesheets", ar: "كشوف الوقت" },
    reporting: { en: "Reporting", ar: "التقارير" },
    admin: { en: "Administration", ar: "الإدارة" },
  };

  const getEffectiveValue = (permission: Permission): boolean => {
    if (permission in localOverrides) {
      return localOverrides[permission]!;
    }
    return roleDefaults[permission];
  };

  const isOverridden = (permission: Permission): boolean => {
    return permission in localOverrides;
  };

  const handleToggle = (permission: Permission) => {
    const currentValue = getEffectiveValue(permission);
    const newValue = !currentValue;
    const defaultValue = roleDefaults[permission];

    setLocalOverrides(prev => {
      const newOverrides = { ...prev };
      
      // If new value matches role default, remove override
      if (newValue === defaultValue) {
        delete newOverrides[permission];
      } else {
        newOverrides[permission] = newValue;
      }

      return newOverrides;
    });
  };

  const handleResetAll = () => {
    setLocalOverrides({});
  };

  const toggleGroup = (group: string) => {
    setExpandedGroups(prev => ({
      ...prev,
      [group]: !prev[group]
    }));
  };

  const getGroupOverrideCount = (permissions: Permission[]): number => {
    return permissions.filter(p => isOverridden(p)).length;
  };

  const hasAnyOverrides = Object.keys(localOverrides).length > 0;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Label className="text-base font-semibold">
            {language === "en" ? "Permission Overrides" : "تجاوزات الصلاحيات"}
          </Label>
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger>
                <Info className="h-4 w-4 text-muted-foreground" />
              </TooltipTrigger>
              <TooltipContent side="right" className="max-w-xs">
                <p>
                  {language === "en" 
                    ? "Override specific permissions from the role defaults. Blue checkboxes indicate custom overrides." 
                    : "تجاوز صلاحيات محددة من الافتراضيات. الصناديق الزرقاء تشير إلى تجاوزات مخصصة."}
                </p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
        {hasAnyOverrides && (
          <Button variant="ghost" size="sm" onClick={handleResetAll} className="gap-1">
            <RotateCcw className="h-3 w-3" />
            {language === "en" ? "Reset All" : "إعادة تعيين الكل"}
          </Button>
        )}
      </div>

      <div className="border rounded-lg divide-y">
        {Object.entries(permissionGroups).map(([group, permissions]) => {
          const overrideCount = getGroupOverrideCount(permissions);
          const isExpanded = expandedGroups[group];

          return (
            <Collapsible key={group} open={isExpanded} onOpenChange={() => toggleGroup(group)}>
              <CollapsibleTrigger className="flex items-center justify-between w-full p-3 hover:bg-muted/50 transition-colors">
                <div className="flex items-center gap-2">
                  {isExpanded ? (
                    <ChevronDown className="h-4 w-4" />
                  ) : (
                    <ChevronRight className="h-4 w-4" />
                  )}
                  <span className="font-medium">
                    {language === "en" 
                      ? groupLabels[group as keyof typeof groupLabels].en 
                      : groupLabels[group as keyof typeof groupLabels].ar}
                  </span>
                </div>
                {overrideCount > 0 && (
                  <Badge variant="secondary" className="bg-primary/10 text-primary">
                    {overrideCount} {language === "en" ? "override" : "تجاوز"}{overrideCount > 1 && (language === "en" ? "s" : "")}
                  </Badge>
                )}
              </CollapsibleTrigger>
              <CollapsibleContent>
                <div className="p-3 pt-0 space-y-3">
                  {permissions.map(permission => {
                    const effectiveValue = getEffectiveValue(permission);
                    const overridden = isOverridden(permission);
                    const defaultValue = roleDefaults[permission];

                    return (
                      <div 
                        key={permission} 
                        className={`flex items-center justify-between p-2 rounded ${
                          overridden ? 'bg-primary/5 border border-primary/20' : ''
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <Checkbox
                            id={permission}
                            checked={effectiveValue}
                            onCheckedChange={() => handleToggle(permission)}
                            className={overridden ? 'border-primary' : ''}
                          />
                          <Label htmlFor={permission} className="cursor-pointer">
                            {language === "en" 
                              ? permissionLabels[permission].en 
                              : permissionLabels[permission].ar}
                          </Label>
                        </div>
                        <div className="flex items-center gap-2">
                          {overridden && (
                            <Badge variant="outline" className="text-xs">
                              {language === "en" ? "Overridden" : "متجاوز"}
                            </Badge>
                          )}
                          <span className="text-xs text-muted-foreground">
                            {language === "en" ? "Default: " : "الافتراضي: "}
                            {defaultValue 
                              ? (language === "en" ? "On" : "مفعّل") 
                              : (language === "en" ? "Off" : "معطّل")}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CollapsibleContent>
            </Collapsible>
          );
        })}
      </div>

      {hasAnyOverrides && (
        <div className="text-sm text-muted-foreground">
          {language === "en" 
            ? `${Object.keys(localOverrides).length} permission(s) overridden from role defaults` 
            : `${Object.keys(localOverrides).length} صلاحية متجاوزة عن الافتراضي`}
        </div>
      )}
    </div>
  );
};