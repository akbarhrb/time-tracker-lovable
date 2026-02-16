import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Download, Grid3X3 } from "lucide-react";
import { useState } from "react";
import type { Region } from "@/types";

interface TimesheetMatrixProps {
  language: "en" | "ar";
  regionFilter?: Region;
}

export const TimesheetMatrix = ({ language, regionFilter }: TimesheetMatrixProps) => {
  const [viewMode, setViewMode] = useState<"daily" | "weekly">("daily");
  
  // Mock data for the matrix - projects with region info
  const allProjects = [
    { id: "1", name: "Annual Audit 2024", client: "ABC Corp", region: "central" as Region },
    { id: "2", name: "Tax Filing Q4", client: "XYZ Ltd", region: "eastern" as Region },
    { id: "3", name: "Financial Review", client: "DEF Inc", region: "central" as Region },
    { id: "4", name: "Compliance Check", client: "GHI Trading", region: "western" as Region },
    { id: "5", name: "Payroll Audit", client: "JKL Services", region: "central" as Region },
  ];

  // Filter projects by region if regionFilter is provided
  const projects = regionFilter 
    ? allProjects.filter(p => p.region === regionFilter)
    : allProjects;

  const dailyData = [
    { date: "Mon 9", label: language === "en" ? "Mon 9" : "الإثنين 9" },
    { date: "Tue 10", label: language === "en" ? "Tue 10" : "الثلاثاء 10" },
    { date: "Wed 11", label: language === "en" ? "Wed 11" : "الأربعاء 11" },
    { date: "Thu 12", label: language === "en" ? "Thu 12" : "الخميس 12" },
    { date: "Fri 13", label: language === "en" ? "Fri 13" : "الجمعة 13" },
    { date: "Sat 14", label: language === "en" ? "Sat 14" : "السبت 14" },
    { date: "Sun 15", label: language === "en" ? "Sun 15" : "الأحد 15" },
  ];

  const weeklyData = [
    { week: "Week 1", label: language === "en" ? "Week 1" : "الأسبوع 1" },
    { week: "Week 2", label: language === "en" ? "Week 2" : "الأسبوع 2" },
    { week: "Week 3", label: language === "en" ? "Week 3" : "الأسبوع 3" },
    { week: "Week 4", label: language === "en" ? "Week 4" : "الأسبوع 4" },
  ];

  // Mock hours data
  const hoursMatrix: Record<string, Record<string, number>> = {
    "1": { "Mon 9": 4, "Tue 10": 6, "Wed 11": 8, "Thu 12": 5, "Fri 13": 0, "Sat 14": 0, "Sun 15": 3, "Week 1": 26, "Week 2": 32, "Week 3": 28, "Week 4": 24 },
    "2": { "Mon 9": 2, "Tue 10": 0, "Wed 11": 4, "Thu 12": 3, "Fri 13": 0, "Sat 14": 0, "Sun 15": 0, "Week 1": 9, "Week 2": 12, "Week 3": 8, "Week 4": 15 },
    "3": { "Mon 9": 0, "Tue 10": 2, "Wed 11": 0, "Thu 12": 4, "Fri 13": 0, "Sat 14": 0, "Sun 15": 2, "Week 1": 8, "Week 2": 6, "Week 3": 10, "Week 4": 12 },
    "4": { "Mon 9": 2, "Tue 10": 0, "Wed 11": 0, "Thu 12": 0, "Fri 13": 0, "Sat 14": 0, "Sun 15": 0, "Week 1": 2, "Week 2": 4, "Week 3": 3, "Week 4": 5 },
    "5": { "Mon 9": 0, "Tue 10": 0, "Wed 11": 0, "Thu 12": 0, "Fri 13": 0, "Sat 14": 0, "Sun 15": 3, "Week 1": 3, "Week 2": 8, "Week 3": 6, "Week 4": 4 },
  };

  const columns = viewMode === "daily" ? dailyData : weeklyData;
  const columnKey = viewMode === "daily" ? "date" : "week";

  const text = {
    title: language === "en" ? "Timesheet Matrix" : "جدول كشف الوقت",
    project: language === "en" ? "Project" : "المشروع",
    client: language === "en" ? "Client" : "العميل",
    total: language === "en" ? "Total" : "الإجمالي",
    daily: language === "en" ? "Daily" : "يومي",
    weekly: language === "en" ? "Weekly" : "أسبوعي",
    export: language === "en" ? "Export" : "تصدير",
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="flex items-center gap-2">
          <Grid3X3 className="h-5 w-5" />
          {text.title}
        </CardTitle>
        <div className="flex items-center gap-2">
          <Select value={viewMode} onValueChange={(v) => setViewMode(v as "daily" | "weekly")}>
            <SelectTrigger className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="daily">{text.daily}</SelectItem>
              <SelectItem value="weekly">{text.weekly}</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" size="sm" className="gap-2">
            <Download className="h-4 w-4" />
            {text.export}
          </Button>
        </div>
      </CardHeader>
      <CardContent className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="min-w-[200px]">{text.project}</TableHead>
              <TableHead className="min-w-[120px]">{text.client}</TableHead>
              {columns.map((col) => (
                <TableHead key={col[columnKey as keyof typeof col]} className="text-center min-w-[80px]">
                  {col.label}
                </TableHead>
              ))}
              <TableHead className="text-center font-bold min-w-[80px]">{text.total}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {projects.map((project) => {
              const projectHours = hoursMatrix[project.id] || {};
              const total = columns.reduce((sum, col) => {
                const key = col[columnKey as keyof typeof col];
                return sum + (projectHours[key] || 0);
              }, 0);

              return (
                <TableRow key={project.id}>
                  <TableCell className="font-medium">{project.name}</TableCell>
                  <TableCell className="text-muted-foreground">{project.client}</TableCell>
                  {columns.map((col) => {
                    const key = col[columnKey as keyof typeof col];
                    const hours = projectHours[key] || 0;
                    return (
                      <TableCell key={key} className="text-center">
                        <span className={hours > 0 ? "font-medium" : "text-muted-foreground"}>
                          {hours > 0 ? hours : "-"}
                        </span>
                      </TableCell>
                    );
                  })}
                  <TableCell className="text-center font-bold text-primary">{total}</TableCell>
                </TableRow>
              );
            })}
            {/* Total row */}
            <TableRow className="bg-muted/50 font-bold">
              <TableCell colSpan={2}>{text.total}</TableCell>
              {columns.map((col) => {
                const key = col[columnKey as keyof typeof col];
                const columnTotal = projects.reduce((sum, project) => {
                  const projectHours = hoursMatrix[project.id] || {};
                  return sum + (projectHours[key] || 0);
                }, 0);
                return (
                  <TableCell key={key} className="text-center font-bold">
                    {columnTotal}
                  </TableCell>
                );
              })}
              <TableCell className="text-center font-bold text-primary">
                {projects.reduce((sum, project) => {
                  const projectHours = hoursMatrix[project.id] || {};
                  return sum + columns.reduce((s, col) => {
                    const key = col[columnKey as keyof typeof col];
                    return s + (projectHours[key] || 0);
                  }, 0);
                }, 0)}
              </TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
};
