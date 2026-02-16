import { useLocation } from "react-router-dom";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import { useTranslation } from "@/hooks/useTranslation";
import { useLanguage } from "@/contexts/LanguageContext";
import { useAuth } from "@/contexts/AuthContext";
import { usePermissions } from "@/hooks/usePermissions";
import { BarChart3, Building2, FolderOpen, Users, Clock, Shield } from "lucide-react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export const AdminSidebar = () => {
  const { state } = useSidebar();
  const { t } = useTranslation();
  const { dir, language } = useLanguage();
  const location = useLocation();
  const { role } = useAuth();
  const collapsed = state === "collapsed";
  const { toggleSidebar } = useSidebar();

  // Get permissions based on current user's role
  const { hasPermission } = usePermissions(role ? { role } : null);

  // Define all menu items with their required permissions
  const allMenuItems = [
    { 
      title: t("overview"), 
      icon: BarChart3, 
      path: "/dashboard/admin#overview",
      id: "overview",
      requiredPermission: null, // Always visible
    },
    { 
      title: t("userManagement"), 
      icon: Users, 
      path: "/dashboard/admin#users",
      id: "users",
      requiredPermission: "manage_users" as const,
    },
    { 
      title: language === "en" ? "Permissions" : "الصلاحيات", 
      icon: Shield, 
      path: "/dashboard/admin#permissions",
      id: "permissions",
      requiredPermission: "manage_users" as const,
    },
    { 
      title: t("clients"), 
      icon: Building2, 
      path: "/dashboard/admin#clients",
      id: "clients",
      requiredPermission: "view_clients" as const,
    },
    { 
      title: t("projects"), 
      icon: FolderOpen, 
      path: "/dashboard/admin#projects",
      id: "projects",
      requiredPermission: "view_projects" as const,
    },
    { 
      title: t("resources"), 
      icon: Users, 
      path: "/dashboard/admin#resources",
      id: "resources",
      requiredPermission: "assign_resources" as const,
    },
    { 
      title: t("timesheets"), 
      icon: Clock, 
      path: "/dashboard/admin#timesheets",
      id: "timesheets",
      requiredPermission: "view_timesheets" as const,
    },
  ];

  // Filter menu items based on permissions
  const menuItems = allMenuItems.filter(item => 
    item.requiredPermission === null || hasPermission(item.requiredPermission)
  );

  return (
    <Sidebar 
      collapsible="icon"
      side={dir === "rtl" ? "right" : "left"}
    >
      <SidebarContent>
        <SidebarGroup>
          {!collapsed && (
            <SidebarGroupLabel className="px-2 py-3 text-xs font-semibold uppercase tracking-wider">
              {t("adminDashboard")}
            </SidebarGroupLabel>
          )}
          <SidebarGroupContent>
            <SidebarMenu>
              {menuItems.map((item) => {
                const Icon = item.icon;
                const isActive = location.hash === `#${item.id}` || (location.hash === "" && item.id === "overview");
                
                return (
                  <SidebarMenuItem key={item.id}>
                    <SidebarMenuButton asChild isActive={isActive} tooltip={item.title}>
                      <a 
                        href={item.path} 
                        onClick={(e) => {
                          e.preventDefault();
                          window.location.hash = item.id;
                        }}
                        className="flex items-center gap-3"
                      >
                        <Icon className="h-4 w-4 shrink-0" />
                        {!collapsed && <span className="text-sm">{item.title}</span>}
                      </a>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
        
        {/* Collapse toggle button at bottom */}
        <div className="mt-auto p-2 border-t">
          <Button
            variant="ghost"
            size="sm"
            onClick={toggleSidebar}
            className="w-full justify-center"
          >
            {collapsed ? (
              dir === "rtl" ? <ChevronLeft className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />
            ) : (
              dir === "rtl" ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />
            )}
            {!collapsed && <span className="ms-2">{language === "en" ? "Collapse" : "طي"}</span>}
          </Button>
        </div>
      </SidebarContent>
    </Sidebar>
  );
};
