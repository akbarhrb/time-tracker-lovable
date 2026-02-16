import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Download, Grid3X3, Save, Plus } from "lucide-react";
import { toast } from "@/hooks/use-toast";

interface EditableTimesheetMatrixProps {
  language: "en" | "ar";
}

type ActivityType = "analysis" | "fieldwork" | "documentation" | "meeting" | "review" | "marketing" | "training";

interface TimeEntry {
  hours: number;
  activity: ActivityType | "";
  notes: string;
}

export const EditableTimesheetMatrix = ({ language }: EditableTimesheetMatrixProps) => {
  const [viewMode, setViewMode] = useState<"daily" | "weekly">("daily");
  const [entryDialogOpen, setEntryDialogOpen] = useState(false);
  const [selectedCell, setSelectedCell] = useState<{ projectId: string; columnKey: string } | null>(null);
  const [currentEntry, setCurrentEntry] = useState<TimeEntry>({ hours: 0, activity: "", notes: "" });
  
  // Mock data for assigned projects
  const projects = [
    { id: "1", name: "Annual Audit 2024", client: "ABC Corp" },
    { id: "2", name: "Tax Filing Q4", client: "XYZ Ltd" },
    { id: "3", name: "Financial Review", client: "DEF Inc" },
  ];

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

  // State for hours matrix with activity and notes
  const [entriesMatrix, setEntriesMatrix] = useState<Record<string, Record<string, TimeEntry>>>({
    "1": { 
      "Mon 9": { hours: 4, activity: "fieldwork", notes: "Client visit" }, 
      "Tue 10": { hours: 6, activity: "documentation", notes: "" }, 
      "Wed 11": { hours: 8, activity: "analysis", notes: "" } 
    },
    "2": { 
      "Mon 9": { hours: 2, activity: "meeting", notes: "Tax review meeting" }, 
      "Wed 11": { hours: 4, activity: "review", notes: "" } 
    },
    "3": { 
      "Tue 10": { hours: 2, activity: "analysis", notes: "" }, 
      "Thu 12": { hours: 4, activity: "documentation", notes: "" } 
    },
  });

  const columns = viewMode === "daily" ? dailyData : weeklyData;
  const columnKey = viewMode === "daily" ? "date" : "week";

  const activityOptions: { value: ActivityType; labelEn: string; labelAr: string }[] = [
    { value: "analysis", labelEn: "Analysis", labelAr: "تحليل" },
    { value: "fieldwork", labelEn: "Fieldwork", labelAr: "العمل الميداني" },
    { value: "documentation", labelEn: "Documentation", labelAr: "التوثيق" },
    { value: "meeting", labelEn: "Meeting", labelAr: "اجتماع" },
    { value: "review", labelEn: "Review", labelAr: "مراجعة" },
    { value: "marketing", labelEn: "Marketing", labelAr: "التسويق" },
    { value: "training", labelEn: "Training", labelAr: "التدريب" },
  ];

  const text = {
    title: language === "en" ? "Timesheet Matrix" : "جدول كشف الوقت",
    project: language === "en" ? "Project" : "المشروع",
    client: language === "en" ? "Client" : "العميل",
    total: language === "en" ? "Total" : "الإجمالي",
    daily: language === "en" ? "Daily" : "يومي",
    weekly: language === "en" ? "Weekly" : "أسبوعي",
    export: language === "en" ? "Export" : "تصدير",
    save: language === "en" ? "Save All" : "حفظ الكل",
    hours: language === "en" ? "Hours" : "الساعات",
    activity: language === "en" ? "Activity" : "النشاط",
    notes: language === "en" ? "Notes" : "ملاحظات",
    notesRequired: language === "en" ? "Notes (Required)" : "ملاحظات (مطلوب)",
    selectActivity: language === "en" ? "Select Activity" : "اختر النشاط",
    editEntry: language === "en" ? "Edit Time Entry" : "تعديل إدخال الوقت",
    saveEntry: language === "en" ? "Save Entry" : "حفظ الإدخال",
    cancel: language === "en" ? "Cancel" : "إلغاء",
    clickToAdd: language === "en" ? "Click cell to add hours" : "انقر على الخلية لإضافة ساعات",
  };

  const handleCellClick = (projectId: string, colKey: string) => {
    const existingEntry = entriesMatrix[projectId]?.[colKey] || { hours: 0, activity: "", notes: "" };
    setSelectedCell({ projectId, columnKey: colKey });
    setCurrentEntry(existingEntry);
    setEntryDialogOpen(true);
  };

  const handleSaveEntry = () => {
    if (!selectedCell) return;
    
    // Validate: Notes required for Marketing or Training
    if ((currentEntry.activity === "marketing" || currentEntry.activity === "training") && !currentEntry.notes.trim()) {
      toast({
        title: language === "en" ? "Notes Required" : "الملاحظات مطلوبة",
        description: language === "en" 
          ? `Notes are required for ${currentEntry.activity === "marketing" ? "Marketing" : "Training"} activities`
          : `الملاحظات مطلوبة لأنشطة ${currentEntry.activity === "marketing" ? "التسويق" : "التدريب"}`,
        variant: "destructive",
      });
      return;
    }

    // Validate: Activity required if hours > 0
    if (currentEntry.hours > 0 && !currentEntry.activity) {
      toast({
        title: language === "en" ? "Activity Required" : "النشاط مطلوب",
        description: language === "en" 
          ? "Please select an activity type"
          : "يرجى اختيار نوع النشاط",
        variant: "destructive",
      });
      return;
    }

    setEntriesMatrix(prev => ({
      ...prev,
      [selectedCell.projectId]: {
        ...prev[selectedCell.projectId],
        [selectedCell.columnKey]: currentEntry
      }
    }));

    setEntryDialogOpen(false);
    setSelectedCell(null);
    setCurrentEntry({ hours: 0, activity: "", notes: "" });
    
    toast({
      title: language === "en" ? "Entry Saved" : "تم حفظ الإدخال",
      description: language === "en" ? "Time entry has been updated" : "تم تحديث إدخال الوقت",
    });
  };

  const handleSaveAll = () => {
    toast({
      title: language === "en" ? "Timesheet Saved" : "تم حفظ كشف الوقت",
      description: language === "en" ? "All time entries have been saved" : "تم حفظ جميع إدخالات الوقت",
    });
  };

  const handleExport = () => {
    toast({
      title: language === "en" ? "Export Started" : "بدأ التصدير",
      description: language === "en" ? "Your timesheet is being prepared for download" : "جاري تحضير كشف الوقت للتحميل",
    });
  };

  const getActivityLabel = (activity: ActivityType | ""): string => {
    if (!activity) return "";
    const opt = activityOptions.find(a => a.value === activity);
    return opt ? (language === "en" ? opt.labelEn : opt.labelAr) : "";
  };

  return (
    <>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Grid3X3 className="h-5 w-5" />
              {text.title}
            </CardTitle>
            <p className="text-sm text-muted-foreground mt-1">{text.clickToAdd}</p>
          </div>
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
            <Button variant="outline" size="sm" className="gap-2" onClick={handleExport}>
              <Download className="h-4 w-4" />
              {text.export}
            </Button>
            <Button size="sm" className="gap-2" onClick={handleSaveAll}>
              <Save className="h-4 w-4" />
              {text.save}
            </Button>
          </div>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="min-w-[180px]">{text.project}</TableHead>
                <TableHead className="min-w-[100px]">{text.client}</TableHead>
                {columns.map((col) => (
                  <TableHead key={col[columnKey as keyof typeof col]} className="text-center min-w-[80px]">
                    {col.label}
                  </TableHead>
                ))}
                <TableHead className="text-center font-bold min-w-[70px]">{text.total}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {projects.map((project) => {
                const projectEntries = entriesMatrix[project.id] || {};
                const total = columns.reduce((sum, col) => {
                  const key = col[columnKey as keyof typeof col];
                  return sum + (projectEntries[key]?.hours || 0);
                }, 0);

                return (
                  <TableRow key={project.id}>
                    <TableCell className="font-medium">{project.name}</TableCell>
                    <TableCell className="text-muted-foreground">{project.client}</TableCell>
                    {columns.map((col) => {
                      const key = col[columnKey as keyof typeof col];
                      const entry = projectEntries[key];
                      const hours = entry?.hours || 0;
                      const activity = entry?.activity || "";
                      
                      return (
                        <TableCell 
                          key={key} 
                          className="text-center p-1"
                        >
                          <button
                            onClick={() => handleCellClick(project.id, key)}
                            className="w-full min-h-[48px] p-2 rounded-md border border-transparent hover:border-primary hover:bg-accent/50 transition-all cursor-pointer flex flex-col items-center justify-center gap-0.5"
                          >
                            <span className={hours > 0 ? "font-semibold text-foreground" : "text-muted-foreground"}>
                              {hours > 0 ? hours : <Plus className="h-4 w-4 opacity-50" />}
                            </span>
                            {activity && (
                              <span className="text-[10px] text-muted-foreground truncate max-w-[60px]">
                                {getActivityLabel(activity)}
                              </span>
                            )}
                          </button>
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
                    const projectEntries = entriesMatrix[project.id] || {};
                    return sum + (projectEntries[key]?.hours || 0);
                  }, 0);
                  return (
                    <TableCell key={key} className="text-center font-bold">
                      {columnTotal || "-"}
                    </TableCell>
                  );
                })}
                <TableCell className="text-center font-bold text-primary">
                  {projects.reduce((sum, project) => {
                    const projectEntries = entriesMatrix[project.id] || {};
                    return sum + columns.reduce((s, col) => {
                      const key = col[columnKey as keyof typeof col];
                      return s + (projectEntries[key]?.hours || 0);
                    }, 0);
                  }, 0)}
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Entry Dialog */}
      <Dialog open={entryDialogOpen} onOpenChange={setEntryDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{text.editEntry}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <Label className="text-sm font-medium mb-2 block">{text.hours}</Label>
              <Input
                type="number"
                min="0"
                max="24"
                step="0.5"
                value={currentEntry.hours}
                onChange={(e) => setCurrentEntry(prev => ({ ...prev, hours: parseFloat(e.target.value) || 0 }))}
              />
            </div>
            <div>
              <Label className="text-sm font-medium mb-2 block">{text.activity} *</Label>
              <Select 
                value={currentEntry.activity} 
                onValueChange={(v) => setCurrentEntry(prev => ({ ...prev, activity: v as ActivityType }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder={text.selectActivity} />
                </SelectTrigger>
                <SelectContent>
                  {activityOptions.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      {language === "en" ? opt.labelEn : opt.labelAr}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-sm font-medium mb-2 block">
                {(currentEntry.activity === "marketing" || currentEntry.activity === "training") 
                  ? text.notesRequired 
                  : text.notes}
                {(currentEntry.activity === "marketing" || currentEntry.activity === "training") && (
                  <span className="text-destructive ml-1">*</span>
                )}
              </Label>
              <Textarea
                value={currentEntry.notes}
                onChange={(e) => setCurrentEntry(prev => ({ ...prev, notes: e.target.value }))}
                placeholder={language === "en" ? "Add notes..." : "أضف ملاحظات..."}
                rows={3}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEntryDialogOpen(false)}>
              {text.cancel}
            </Button>
            <Button onClick={handleSaveEntry}>
              {text.saveEntry}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};
