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
import { BarChart3, Building2, FolderOpen, Clock, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export const RegionalPartnerSidebar = () => {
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
      path: "/dashboard/regional-partner#overview",
      id: "overview" 
    },
    { 
      title: t("clients"), 
      icon: Building2, 
      path: "/dashboard/regional-partner#clients",
      id: "clients" 
    },
    { 
      title: t("projects"), 
      icon: FolderOpen, 
      path: "/dashboard/regional-partner#projects",
      id: "projects" 
    },
    { 
      title: t("timesheets"), 
      icon: Clock, 
      path: "/dashboard/regional-partner#timesheets",
      id: "timesheets" 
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
              {t("partnerDashboard")}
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
