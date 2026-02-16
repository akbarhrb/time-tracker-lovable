import { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { useLanguage } from "@/contexts/LanguageContext";
import { useTranslation } from "@/hooks/useTranslation";
import { useAuth } from "@/contexts/AuthContext";
import { SidebarProvider, SidebarTrigger, useSidebar } from "@/components/ui/sidebar";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useIsMobile } from "@/hooks/use-mobile";
import logo from "@/assets/logo.png";

interface DashboardLayoutProps {
  children: ReactNode;
  sidebar: ReactNode;
  title: string;
  actions?: ReactNode;
}

const DashboardContent = ({ children, sidebar, title, actions }: DashboardLayoutProps) => {
  const { language, setLanguage } = useLanguage();
  const { t } = useTranslation();
  const { signOut, profile } = useAuth();
  const isMobile = useIsMobile();

  const handleLogout = async () => {
    await signOut();
  };

  // Get initials from name
  const getInitials = (name: string | null | undefined) => {
    if (!name) return "U";
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <div className="min-h-screen flex w-full bg-background">
      {sidebar}
      
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Header */}
        <header className="border-b bg-card sticky top-0 z-40">
          <div className="flex items-center justify-between h-14 sm:h-16 px-3 sm:px-6 gap-2 sm:gap-4">
            <div className="flex items-center gap-2 sm:gap-4">
              {/* Mobile menu trigger */}
              <SidebarTrigger className="-ms-1 sm:-ms-2" />
              <img src={logo} alt="AS Partners" className="h-8 sm:h-10 w-auto" />
              <div className="hidden md:block">
                <p className="text-sm font-semibold">{title}</p>
              </div>
            </div>
            
            <div className="flex items-center gap-1 sm:gap-3">
              {!isMobile && actions}
              <LanguageSwitcher language={language} onLanguageChange={setLanguage} />
              
              {/* User info */}
              <div className="flex items-center gap-2">
                <Avatar className="h-7 w-7 sm:h-8 sm:w-8">
                  <AvatarFallback className="bg-primary text-primary-foreground text-xs">
                    {getInitials(profile?.full_name)}
                  </AvatarFallback>
                </Avatar>
                {profile?.full_name && (
                  <span className="hidden lg:inline text-sm font-medium">
                    {profile.full_name}
                  </span>
                )}
              </div>
              
              <Button 
                variant="outline" 
                size={isMobile ? "sm" : "default"}
                onClick={handleLogout}
                aria-label={t("logout")}
                className="text-xs sm:text-sm"
              >
                {isMobile ? t("logout").slice(0, 6) : t("logout")}
              </Button>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 overflow-auto p-3 sm:p-6">
          {children}
        </main>
      </div>
    </div>
  );
};

export const DashboardLayout = (props: DashboardLayoutProps) => {
  return (
    <SidebarProvider>
      <DashboardContent {...props} />
    </SidebarProvider>
  );
};
