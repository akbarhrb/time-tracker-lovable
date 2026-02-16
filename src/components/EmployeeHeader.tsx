import { useState, useEffect } from "react";
import { Bell, User, Globe } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { useLanguage } from "@/contexts/LanguageContext";
import { ScrollArea } from "@/components/ui/scroll-area";

export const EmployeeHeader = () => {
  const { language, setLanguage } = useLanguage();
  const [currentTime, setCurrentTime] = useState(new Date());
  const [notifications] = useState([
    {
      id: 1,
      title: language === "en" ? "Scope Approved" : "تمت الموافقة على النطاق",
      message: language === "en" ? "Financial Statement Prep has been approved" : "تمت الموافقة على إعداد القوائم المالية",
      time: "10 min ago",
      read: false,
    },
    {
      id: 2,
      title: language === "en" ? "Timesheet Reminder" : "تذكير كشف الوقت",
      message: language === "en" ? "Submit your timesheet by Friday" : "قدم كشف الوقت قبل يوم الجمعة",
      time: "2 hours ago",
      read: false,
    },
    {
      id: 3,
      title: language === "en" ? "Project Update" : "تحديث المشروع",
      message: language === "en" ? "Annual Audit 2024 deadline extended" : "تم تمديد موعد المراجعة السنوية 2024",
      time: "1 day ago",
      read: true,
    },
  ]);

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString(language === "en" ? "en-US" : "ar-SA", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
  };

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div className="bg-card border-b border-border px-6 py-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Avatar className="h-10 w-10">
            <AvatarFallback className="bg-primary text-primary-foreground">
              <User className="h-5 w-5" />
            </AvatarFallback>
          </Avatar>
          <div>
            <h3 className="font-semibold text-sm">Ahmed Hassan</h3>
            <p className="text-xs text-muted-foreground">
              {language === "en" ? "Employee" : "موظف"}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          {/* Current Time */}
          <div className="hidden md:flex items-center gap-2 text-sm">
            <span className="font-medium">{formatTime(currentTime)}</span>
          </div>

          {/* Language Switcher */}
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setLanguage(language === "en" ? "ar" : "en")}
            className="gap-2"
          >
            <Globe className="h-4 w-4" />
            <span className="hidden sm:inline">
              {language === "en" ? "العربية" : "English"}
            </span>
          </Button>

          {/* Notifications */}
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="ghost" size="sm" className="relative">
                <Bell className="h-5 w-5" />
                {unreadCount > 0 && (
                  <Badge
                    variant="destructive"
                    className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 text-xs"
                  >
                    {unreadCount}
                  </Badge>
                )}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-80 p-0" align="end">
              <div className="border-b p-4">
                <h4 className="font-semibold">
                  {language === "en" ? "Notifications" : "الإشعارات"}
                </h4>
              </div>
              <ScrollArea className="h-[300px]">
                <div className="p-2">
                  {notifications.map((notification) => (
                    <div
                      key={notification.id}
                      className={`p-3 rounded-lg mb-2 cursor-pointer transition-colors ${
                        notification.read
                          ? "bg-transparent hover:bg-muted/50"
                          : "bg-accent/10 hover:bg-accent/20"
                      }`}
                    >
                      <div className="flex justify-between items-start mb-1">
                        <h5 className="font-medium text-sm">{notification.title}</h5>
                        {!notification.read && (
                          <div className="h-2 w-2 rounded-full bg-primary" />
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground mb-1">
                        {notification.message}
                      </p>
                      <span className="text-xs text-muted-foreground">
                        {notification.time}
                      </span>
                    </div>
                  ))}
                </div>
              </ScrollArea>
              <div className="border-t p-3">
                <Button variant="ghost" size="sm" className="w-full">
                  {language === "en" ? "View All" : "عرض الكل"}
                </Button>
              </div>
            </PopoverContent>
          </Popover>
        </div>
      </div>
    </div>
  );
};
