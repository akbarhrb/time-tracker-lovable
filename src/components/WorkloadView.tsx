import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Users, CheckCircle, XCircle } from "lucide-react";
import { regionLabels, roleLabels, type Region, type UserRole } from "@/types";

interface WorkloadViewProps {
  language: "en" | "ar";
}

export const WorkloadView = ({ language }: WorkloadViewProps) => {
  // Mock employee workload data
  const employees = [
    { 
      id: "1", 
      name: "Ahmed Hassan", 
      role: "manager" as UserRole, 
      region: "central" as Region,
      activeProjects: 3, 
      maxProjects: 5,
      hoursThisWeek: 38,
      maxHours: 40 
    },
    { 
      id: "2", 
      name: "Sarah Ali", 
      role: "employee" as UserRole, 
      region: "eastern" as Region,
      activeProjects: 5, 
      maxProjects: 4,
      hoursThisWeek: 42,
      maxHours: 40 
    },
    { 
      id: "3", 
      name: "Mohammed Khan", 
      role: "manager" as UserRole, 
      region: "western" as Region,
      activeProjects: 2, 
      maxProjects: 5,
      hoursThisWeek: 28,
      maxHours: 40 
    },
    { 
      id: "4", 
      name: "Fatima Omar", 
      role: "employee" as UserRole, 
      region: "central" as Region,
      activeProjects: 4, 
      maxProjects: 4,
      hoursThisWeek: 40,
      maxHours: 40 
    },
    { 
      id: "5", 
      name: "Omar Ali", 
      role: "employee" as UserRole, 
      region: "northern" as Region,
      activeProjects: 1, 
      maxProjects: 4,
      hoursThisWeek: 15,
      maxHours: 40 
    },
    { 
      id: "6", 
      name: "Ali Hassan", 
      role: "employee" as UserRole, 
      region: "southern" as Region,
      activeProjects: 3, 
      maxProjects: 4,
      hoursThisWeek: 32,
      maxHours: 40 
    },
  ];

  const canTakeWork = (emp: typeof employees[0]) => emp.activeProjects < emp.maxProjects;

  const text = {
    title: language === "en" ? "Team Workload" : "عبء العمل",
    employee: language === "en" ? "Employee" : "الموظف",
    role: language === "en" ? "Role" : "الدور",
    region: language === "en" ? "Region" : "المنطقة",
    activeProjects: language === "en" ? "Active Projects" : "المشاريع النشطة",
    hoursThisWeek: language === "en" ? "Hours This Week" : "ساعات هذا الأسبوع",
    availability: language === "en" ? "Can Take New Work" : "متاح لعمل جديد",
    yes: language === "en" ? "Yes" : "نعم",
    no: language === "en" ? "No" : "لا",
    available: language === "en" ? "Available" : "متاح",
    overloaded: language === "en" ? "Overloaded" : "مثقل",
  };

  const availableCount = employees.filter(canTakeWork).length;
  const overloadedCount = employees.filter(e => !canTakeWork(e)).length;

  return (
    <div className="space-y-6">
      {/* Summary cards */}
      <div className="grid md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">
              {language === "en" ? "Total Team" : "إجمالي الفريق"}
            </CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{employees.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">{text.available}</CardTitle>
            <CheckCircle className="h-4 w-4 text-success" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-success">{availableCount}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">{text.overloaded}</CardTitle>
            <XCircle className="h-4 w-4 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-destructive">{overloadedCount}</div>
          </CardContent>
        </Card>
      </div>

      {/* Workload table */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            {text.title}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{text.employee}</TableHead>
                <TableHead>{text.role}</TableHead>
                <TableHead>{text.region}</TableHead>
                <TableHead className="text-center">{text.activeProjects}</TableHead>
                <TableHead className="text-center">{text.hoursThisWeek}</TableHead>
                <TableHead className="text-center">{text.availability}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {employees.map((emp) => {
                const available = canTakeWork(emp);
                const utilizationPercent = (emp.hoursThisWeek / emp.maxHours) * 100;
                
                return (
                  <TableRow key={emp.id}>
                    <TableCell className="font-medium">{emp.name}</TableCell>
                    <TableCell>{roleLabels[emp.role][language]}</TableCell>
                    <TableCell>{regionLabels[emp.region][language]}</TableCell>
                    <TableCell className="text-center">
                      <span className={emp.activeProjects >= emp.maxProjects ? "text-destructive font-medium" : ""}>
                        {emp.activeProjects} / {emp.maxProjects}
                      </span>
                    </TableCell>
                    <TableCell className="text-center">
                      <div className="flex items-center justify-center gap-2">
                        <div className="h-2 w-16 bg-secondary rounded-full">
                          <div 
                            className={`h-full rounded-full ${
                              utilizationPercent > 100 ? "bg-destructive" :
                              utilizationPercent > 85 ? "bg-warning" : "bg-success"
                            }`} 
                            style={{ width: `${Math.min(utilizationPercent, 100)}%` }} 
                          />
                        </div>
                        <span className="text-sm">{emp.hoursThisWeek}h</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-center">
                      <Badge variant={available ? "default" : "destructive"}>
                        {available ? (
                          <><CheckCircle className="h-3 w-3 mr-1" />{text.yes}</>
                        ) : (
                          <><XCircle className="h-3 w-3 mr-1" />{text.no}</>
                        )}
                      </Badge>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
};
