import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Play, Pause, MapPin, Monitor, Building2, CalendarIcon, Clock, FileText, Paperclip, History } from "lucide-react";
import { format, subDays } from "date-fns";
import { cn } from "@/lib/utils";
import { toast } from "@/hooks/use-toast";
import { Label } from "@/components/ui/label";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";

interface TimeTrackerProps {
  language: "en" | "ar";
}

type ActivityType = "analysis" | "fieldwork" | "documentation" | "meeting" | "review" | "marketing" | "training";

export const EnhancedTimeTracker = ({ language }: TimeTrackerProps) => {
  const [isTracking, setIsTracking] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [workMode, setWorkMode] = useState<string>("remote");
  const [project, setProject] = useState<string>("project-1");
  const [activity, setActivity] = useState<ActivityType | "">("");
  const [notes, setNotes] = useState<string>("");
  
  // Manual entry states
  const [manualDate, setManualDate] = useState<Date>();
  const [startTime, setStartTime] = useState<string>("");
  const [endTime, setEndTime] = useState<string>("");
  const [manualActivity, setManualActivity] = useState<ActivityType | "">("");
  const [manualNotes, setManualNotes] = useState<string>("");

  // Activity feed data
  const [activities] = useState([
    {
      id: 1,
      date: "2024-10-21",
      project: "Annual Audit 2024",
      hours: 8.5,
      notes: "Completed draft financial statements",
      status: "approved"
    },
    {
      id: 2,
      date: "2024-10-20",
      project: "Tax Filing Q4",
      hours: 7.0,
      notes: "Reviewed client tax records",
      status: "approved"
    },
    {
      id: 3,
      date: "2024-10-19",
      project: "Annual Audit 2024",
      hours: 6.5,
      notes: "Assessed internal control procedures",
      status: "pending"
    },
    {
      id: 4,
      date: "2024-10-18",
      project: "Financial Review",
      hours: 8.0,
      notes: "Verified regulatory compliance documentation",
      status: "approved"
    },
    {
      id: 5,
      date: "2024-10-17",
      project: "Tax Filing Q4",
      hours: 5.5,
      notes: "Calculated quarterly tax obligations",
      status: "approved"
    },
  ]);

  useEffect(() => {
    let interval: ReturnType<typeof setInterval> | undefined;
    if (isTracking) {
      interval = setInterval(() => {
        setSeconds((s) => s + 1);
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isTracking]);

  const formatTime = (totalSeconds: number) => {
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const secs = totalSeconds % 60;
    return `${hours.toString().padStart(2, "0")}:${minutes.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  const activityOptions: { value: ActivityType; labelEn: string; labelAr: string }[] = [
    { value: "analysis", labelEn: "Analysis", labelAr: "تحليل" },
    { value: "fieldwork", labelEn: "Fieldwork", labelAr: "العمل الميداني" },
    { value: "documentation", labelEn: "Documentation", labelAr: "التوثيق" },
    { value: "meeting", labelEn: "Meeting", labelAr: "اجتماع" },
    { value: "review", labelEn: "Review", labelAr: "مراجعة" },
    { value: "marketing", labelEn: "Marketing", labelAr: "التسويق" },
    { value: "training", labelEn: "Training", labelAr: "التدريب" },
  ];

  const handleStopTimer = () => {
    // Validate activity is selected
    if (!activity) {
      toast({
        title: language === "en" ? "Activity Required" : "النشاط مطلوب",
        description: language === "en" 
          ? "Please select an activity type"
          : "يرجى اختيار نوع النشاط",
        variant: "destructive",
      });
      return;
    }

    // Validate notes for Marketing or Training activity
    if ((activity === "marketing" || activity === "training") && !notes.trim()) {
      toast({
        title: language === "en" ? "Notes Required" : "الملاحظات مطلوبة",
        description: language === "en" 
          ? `Please add notes for ${activity === "marketing" ? "Marketing" : "Training"} activities`
          : `يرجى إضافة ملاحظات لأنشطة ${activity === "marketing" ? "التسويق" : "التدريب"}`,
        variant: "destructive",
      });
      return;
    }
    
    setIsTracking(false);
    const hours = (seconds / 3600).toFixed(2);
    const projectName = workMode === "marketing" ? "Marketing" : project;
    toast({
      title: language === "en" ? "Time Entry Saved" : "تم حفظ تسجيل الوقت",
      description: language === "en" 
        ? `Logged ${hours} hours to ${projectName}`
        : `تم تسجيل ${hours} ساعة في ${projectName}`,
    });
    setSeconds(0);
    setNotes("");
    setActivity("");
  };

  const handleManualEntry = () => {
    // Basic validation
    if (!manualDate || !startTime || !endTime || !workMode) {
      toast({
        title: language === "en" ? "Missing Information" : "معلومات ناقصة",
        description: language === "en" ? "Please fill in all required fields" : "يرجى ملء جميع الحقول المطلوبة",
        variant: "destructive",
      });
      return;
    }
    
    // Validate project for non-marketing/training modes
    if (workMode !== "marketing" && workMode !== "training" && !project) {
      toast({
        title: language === "en" ? "Missing Information" : "معلومات ناقصة",
        description: language === "en" ? "Please select a project" : "يرجى اختيار المشروع",
        variant: "destructive",
      });
      return;
    }

    // Validate activity is selected
    if (!manualActivity) {
      toast({
        title: language === "en" ? "Activity Required" : "النشاط مطلوب",
        description: language === "en" 
          ? "Please select an activity type"
          : "يرجى اختيار نوع النشاط",
        variant: "destructive",
      });
      return;
    }
    
    // Validate notes for Marketing or Training activity
    if ((manualActivity === "marketing" || manualActivity === "training") && !manualNotes.trim()) {
      toast({
        title: language === "en" ? "Notes Required" : "الملاحظات مطلوبة",
        description: language === "en" 
          ? `Please add notes for ${manualActivity === "marketing" ? "Marketing" : "Training"} activities`
          : `يرجى إضافة ملاحظات لأنشطة ${manualActivity === "marketing" ? "التسويق" : "التدريب"}`,
        variant: "destructive",
      });
      return;
    }

    // Validate 7-day backdating limit
    const sevenDaysAgo = subDays(new Date(), 7);
    if (manualDate < sevenDaysAgo) {
      toast({
        title: language === "en" ? "Invalid Date" : "تاريخ غير صالح",
        description: language === "en" 
          ? "You can only log time up to 7 days in the past" 
          : "يمكنك فقط تسجيل الوقت حتى 7 أيام في الماضي",
        variant: "destructive",
      });
      return;
    }

    toast({
      title: language === "en" ? "Time Entry Logged" : "تم تسجيل الوقت",
      description: language === "en" 
        ? `Logged ${format(manualDate, "PPP")} from ${startTime} to ${endTime}`
        : `تم التسجيل ${format(manualDate, "PPP")} من ${startTime} إلى ${endTime}`,
    });

    // Reset manual entry fields
    setManualDate(undefined);
    setStartTime("");
    setEndTime("");
    setManualActivity("");
    setManualNotes("");
  };

  const text = {
    title: language === "en" ? "Time Tracker" : "تتبع الوقت",
    timer: language === "en" ? "Live Timer" : "المؤقت المباشر",
    manualEntry: language === "en" ? "Manual Entry" : "إدخال يدوي",
    activityFeed: language === "en" ? "Activity Feed" : "سجل النشاط",
    startWork: language === "en" ? "Start Work" : "بدء العمل",
    stopWork: language === "en" ? "Stop Work" : "إيقاف العمل",
    workingFor: language === "en" ? "You've been working for" : "تعمل منذ",
    on: language === "en" ? "on" : "على",
    workMode: language === "en" ? "Work Mode" : "نمط العمل",
    office: language === "en" ? "Office" : "المكتب",
    clientSite: language === "en" ? "Client Site" : "موقع العميل",
    remote: language === "en" ? "Remote" : "عن بعد",
    marketing: language === "en" ? "Marketing" : "التسويق",
    training: language === "en" ? "Training" : "التدريب",
    selectProject: language === "en" ? "Select Project" : "اختر المشروع",
    addNotes: language === "en" ? "Add Notes" : "إضافة ملاحظات",
    notesRequired: language === "en" ? "Add Notes (Required)" : "إضافة ملاحظات (مطلوب)",
    selectDate: language === "en" ? "Select Date" : "اختر التاريخ",
    startTime: language === "en" ? "Start Time" : "وقت البدء",
    endTime: language === "en" ? "End Time" : "وقت الانتهاء",
    logTime: language === "en" ? "Log Time" : "تسجيل الوقت",
    attachFile: language === "en" ? "Attach File" : "إرفاق ملف",
    recentSessions: language === "en" ? "Recent Sessions" : "الجلسات الأخيرة",
    hours: language === "en" ? "hrs" : "س",
    notes: language === "en" ? "Notes" : "ملاحظات",
    status: language === "en" ? "Status" : "الحالة",
    approved: language === "en" ? "Approved" : "موافق عليه",
    pending: language === "en" ? "Pending" : "معلق",
    selectActivity: language === "en" ? "Activity" : "النشاط",
  };

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Clock className="h-5 w-5" />
          {text.title}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <Tabs defaultValue="timer" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="timer">
              <Play className="h-4 w-4 mr-2" />
              {text.timer}
            </TabsTrigger>
            <TabsTrigger value="manual">
              <CalendarIcon className="h-4 w-4 mr-2" />
              {text.manualEntry}
            </TabsTrigger>
            <TabsTrigger value="activity">
              <History className="h-4 w-4 mr-2" />
              {text.activityFeed}
            </TabsTrigger>
          </TabsList>

          {/* Live Timer Tab */}
          <TabsContent value="timer" className="space-y-4 mt-4">
            <div className="text-center space-y-4">
              <div className="text-6xl font-bold text-primary">
                {formatTime(seconds)}
              </div>
              
              {isTracking && (
                <div className="text-sm text-muted-foreground">
                  {text.workingFor} {formatTime(seconds)} {text.on}
                  <br />
                  <span className="font-semibold">{project || text.selectProject}</span>
                </div>
              )}

              <Button
                size="lg"
                variant={isTracking ? "destructive" : "default"}
                onClick={() => isTracking ? handleStopTimer() : setIsTracking(true)}
                className="w-full gap-2 h-14 text-lg"
              >
                {isTracking ? (
                  <>
                    <Pause className="h-6 w-6" />
                    {text.stopWork}
                  </>
                ) : (
                  <>
                    <Play className="h-6 w-6" />
                    {text.startWork}
                  </>
                )}
              </Button>
            </div>

            <div className="space-y-3">
              <div>
                <Label className="text-sm font-medium mb-2 block">{text.workMode}</Label>
                <Select value={workMode} onValueChange={setWorkMode}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="office">
                      <div className="flex items-center gap-2">
                        <Building2 className="h-4 w-4" />
                        {text.office}
                      </div>
                    </SelectItem>
                    <SelectItem value="client-site">
                      <div className="flex items-center gap-2">
                        <MapPin className="h-4 w-4" />
                        {text.clientSite}
                      </div>
                    </SelectItem>
                    <SelectItem value="remote">
                      <div className="flex items-center gap-2">
                        <Monitor className="h-4 w-4" />
                        {text.remote}
                      </div>
                    </SelectItem>
                    <SelectItem value="marketing">
                      <div className="flex items-center gap-2">
                        <Monitor className="h-4 w-4" />
                        {text.marketing}
                      </div>
                    </SelectItem>
                    <SelectItem value="training">
                      <div className="flex items-center gap-2">
                        <Monitor className="h-4 w-4" />
                        {text.training}
                      </div>
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {workMode !== "marketing" && workMode !== "training" && (
                <>
                  <div>
                    <Label className="text-sm font-medium mb-2 block">{text.selectProject}</Label>
                    <Select value={project} onValueChange={setProject}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="project-1">Annual Audit 2024 - ABC Corp</SelectItem>
                        <SelectItem value="project-2">Tax Filing Q4 - XYZ Ltd</SelectItem>
                        <SelectItem value="project-3">Financial Review - DEF Inc</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </>
              )}

              <div>
                <Label className="text-sm font-medium mb-2 block">
                  {text.selectActivity} *
                </Label>
                <Select value={activity} onValueChange={(v) => setActivity(v as ActivityType)}>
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
                  {(activity === "marketing" || activity === "training") ? text.notesRequired : text.addNotes}
                  {(activity === "marketing" || activity === "training") && <span className="text-destructive ml-1">*</span>}
                </Label>
                <Textarea 
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder={language === "en" ? "e.g., Meeting with client, Report drafting" : "مثال: اجتماع مع العميل، صياغة التقرير"}
                  rows={3}
                />
              </div>
            </div>
          </TabsContent>

          {/* Manual Entry Tab */}
          <TabsContent value="manual" className="space-y-4 mt-4">
            <div className="space-y-3">
              <div>
                <Label className="text-sm font-medium mb-2 block">{text.selectDate}</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn(
                        "w-full justify-start text-left font-normal",
                        !manualDate && "text-muted-foreground"
                      )}
                    >
                      <CalendarIcon className="h-4 w-4 mr-2" />
                      {manualDate ? format(manualDate, "PPP") : <span>{text.selectDate}</span>}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={manualDate}
                      onSelect={setManualDate}
                      disabled={(date) => date > new Date() || date < subDays(new Date(), 7)}
                      initialFocus
                      className="pointer-events-auto"
                    />
                  </PopoverContent>
                </Popover>
                <p className="text-xs text-muted-foreground mt-1">
                  {language === "en" ? "Max 7 days backdating" : "حتى 7 أيام للماضي"}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label className="text-sm font-medium mb-2 block">{text.startTime}</Label>
                  <Input
                    type="time"
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                  />
                </div>
                <div>
                  <Label className="text-sm font-medium mb-2 block">{text.endTime}</Label>
                  <Input
                    type="time"
                    value={endTime}
                    onChange={(e) => setEndTime(e.target.value)}
                  />
                </div>
              </div>

              <div>
                <Label className="text-sm font-medium mb-2 block">{text.workMode}</Label>
                <Select value={workMode} onValueChange={setWorkMode}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="office">
                      <div className="flex items-center gap-2">
                        <Building2 className="h-4 w-4" />
                        {text.office}
                      </div>
                    </SelectItem>
                    <SelectItem value="client-site">
                      <div className="flex items-center gap-2">
                        <MapPin className="h-4 w-4" />
                        {text.clientSite}
                      </div>
                    </SelectItem>
                    <SelectItem value="remote">
                      <div className="flex items-center gap-2">
                        <Monitor className="h-4 w-4" />
                        {text.remote}
                      </div>
                    </SelectItem>
                    <SelectItem value="marketing">
                      <div className="flex items-center gap-2">
                        <Monitor className="h-4 w-4" />
                        {text.marketing}
                      </div>
                    </SelectItem>
                    <SelectItem value="training">
                      <div className="flex items-center gap-2">
                        <Monitor className="h-4 w-4" />
                        {text.training}
                      </div>
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {workMode !== "marketing" && workMode !== "training" && (
                <>
                  <div>
                    <Label className="text-sm font-medium mb-2 block">{text.selectProject}</Label>
                    <Select value={project} onValueChange={setProject}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="project-1">Annual Audit 2024 - ABC Corp</SelectItem>
                        <SelectItem value="project-2">Tax Filing Q4 - XYZ Ltd</SelectItem>
                        <SelectItem value="project-3">Financial Review - DEF Inc</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                </>
              )}

              <div>
                <Label className="text-sm font-medium mb-2 block">
                  {text.selectActivity} *
                </Label>
                <Select value={manualActivity} onValueChange={(v) => setManualActivity(v as ActivityType)}>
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
                  {(manualActivity === "marketing" || manualActivity === "training") ? text.notesRequired : text.addNotes}
                  {(manualActivity === "marketing" || manualActivity === "training") && <span className="text-destructive ml-1">*</span>}
                </Label>
                <Textarea 
                  value={manualNotes}
                  onChange={(e) => setManualNotes(e.target.value)}
                  placeholder={language === "en" ? "e.g., Meeting with client, Report drafting" : "مثال: اجتماع مع العميل، صياغة التقرير"}
                  rows={3}
                />
              </div>

              <Button 
                variant="outline"
                className="w-full gap-2"
              >
                <Paperclip className="h-4 w-4" />
                {text.attachFile}
              </Button>

              <Button 
                onClick={handleManualEntry} 
                className="w-full gap-2"
                size="lg"
              >
                <FileText className="h-5 w-5" />
                {text.logTime}
              </Button>
            </div>
          </TabsContent>

          {/* Activity Feed Tab */}
          <TabsContent value="activity" className="mt-4">
            <div className="space-y-2">
              <h4 className="text-sm font-semibold mb-3">{text.recentSessions}</h4>
              <ScrollArea className="h-[500px] pr-4">
                {activities.map((activity) => (
                  <Card key={activity.id} className="mb-3 hover:shadow-md transition-shadow">
                    <CardContent className="p-4">
                      <div className="flex justify-between items-start mb-2">
                        <div className="flex-1">
                          <h5 className="font-semibold text-sm">{activity.project}</h5>
                        </div>
                        <Badge variant={activity.status === "approved" ? "default" : "secondary"}>
                          {activity.status === "approved" ? text.approved : text.pending}
                        </Badge>
                      </div>
                      <div className="flex items-center gap-4 text-xs text-muted-foreground mb-2">
                        <span className="flex items-center gap-1">
                          <CalendarIcon className="h-3 w-3" />
                          {activity.date}
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {activity.hours} {text.hours}
                        </span>
                      </div>
                      {activity.notes && (
                        <p className="text-xs bg-muted p-2 rounded-md">
                          {activity.notes}
                        </p>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </ScrollArea>
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
};
