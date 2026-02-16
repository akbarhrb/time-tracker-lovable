import { useLocation, NavLink } from "react-router-dom";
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
import { BarChart3, CheckCircle, FolderKanban, Users, Clock, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export const ManagerSidebar = () => {
  const { state } = useSidebar();
  const { t } = useTranslation();
  const { dir, language } = useLanguage();
  const location = useLocation();
  const collapsed = state === "collapsed";
  const { toggleSidebar } = useSidebar();

  const menuItems = [
    { 
      title: t("overview"), 
      icon: BarChart3, 
      path: "/dashboard/manager#overview",
      id: "overview" 
    },
    { 
      title: t("pendingApprovals"), 
      icon: CheckCircle, 
      path: "/dashboard/manager#approvals",
      id: "approvals" 
    },
    { 
      title: t("myProjects"), 
      icon: FolderKanban, 
      path: "/dashboard/manager#projects",
      id: "projects" 
    },
    { 
      title: t("team"), 
      icon: Users, 
      path: "/dashboard/manager#team",
      id: "team" 
    },
    { 
      title: t("timeTracking"), 
      icon: Clock, 
      path: "/dashboard/manager#time-tracking",
      id: "time-tracking" 
    },
  ];

  return (
    <Sidebar 
      collapsible="icon"
      side={dir === "rtl" ? "right" : "left"}
    >
      <SidebarContent>
        <SidebarGroup>
          {!collapsed && (
            <SidebarGroupLabel className="px-2 py-3 text-xs font-semibold uppercase tracking-wider">
              {t("managerDashboard")}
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
                      <NavLink 
                        to={item.path} 
                        className="flex items-center gap-3"
                      >
                        <Icon className="h-4 w-4 shrink-0" />
                        {!collapsed && <span className="text-sm">{item.title}</span>}
                      </NavLink>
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
