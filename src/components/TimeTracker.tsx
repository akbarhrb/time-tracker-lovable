import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Play, Pause, MapPin, Monitor, Building2, CalendarIcon, Clock } from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { toast } from "@/hooks/use-toast";

interface TimeTrackerProps {
  language: "en" | "ar";
}

export const TimeTracker = ({ language }: TimeTrackerProps) => {
  const [isTracking, setIsTracking] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [workMode, setWorkMode] = useState<string>("");
  const [project, setProject] = useState<string>("");
  
  // Manual entry states
  const [manualDate, setManualDate] = useState<Date>();
  const [startTime, setStartTime] = useState<string>("");
  const [endTime, setEndTime] = useState<string>("");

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

  const handleManualEntry = () => {
    if (!manualDate || !startTime || !endTime || !workMode || !project) {
      toast({
        title: language === "en" ? "Missing Information" : "معلومات ناقصة",
        description: language === "en" ? "Please fill in all fields" : "يرجى ملء جميع الحقول",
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
  };

  const text = {
    title: language === "en" ? "Time Tracker" : "تتبع الوقت",
    clockIn: language === "en" ? "Clock In" : "بدء العمل",
    clockOut: language === "en" ? "Clock Out" : "إنهاء العمل",
    workMode: language === "en" ? "Work Mode" : "نمط العمل",
    office: language === "en" ? "Office" : "المكتب",
    clientSite: language === "en" ? "Client Site" : "موقع العميل",
    remote: language === "en" ? "Remote" : "عن بعد",
    selectProject: language === "en" ? "Select Project" : "اختر المشروع",
    timer: language === "en" ? "Timer" : "المؤقت",
    manualEntry: language === "en" ? "Manual Entry" : "إدخال يدوي",
    selectDate: language === "en" ? "Select Date" : "اختر التاريخ",
    startTime: language === "en" ? "Start Time" : "وقت البدء",
    endTime: language === "en" ? "End Time" : "وقت الانتهاء",
    logTime: language === "en" ? "Log Time" : "تسجيل الوقت",
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>{text.title}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <Tabs defaultValue="timer" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="timer">{text.timer}</TabsTrigger>
            <TabsTrigger value="manual">{text.manualEntry}</TabsTrigger>
          </TabsList>

          <TabsContent value="timer" className="space-y-4 mt-4">
            <div className="text-center">
              <div className="text-5xl font-bold text-primary mb-4">
                {formatTime(seconds)}
              </div>
              <Button
                size="lg"
                variant={isTracking ? "destructive" : "default"}
                onClick={() => setIsTracking(!isTracking)}
                className="w-full gap-2"
              >
                {isTracking ? (
                  <>
                    <Pause className="h-5 w-5" />
                    {text.clockOut}
                  </>
                ) : (
                  <>
                    <Play className="h-5 w-5" />
                    {text.clockIn}
                  </>
                )}
              </Button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="text-sm font-medium mb-2 block">{text.workMode}</label>
                <Select value={workMode} onValueChange={setWorkMode}>
                  <SelectTrigger>
                    <SelectValue placeholder={text.workMode} />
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
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="text-sm font-medium mb-2 block">{text.selectProject}</label>
                <Select value={project} onValueChange={setProject}>
                  <SelectTrigger>
                    <SelectValue placeholder={text.selectProject} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="project-1">Annual Audit 2024 - ABC Corp</SelectItem>
                    <SelectItem value="project-2">Tax Filing - XYZ Ltd</SelectItem>
                    <SelectItem value="project-3">Financial Review - DEF Inc</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="manual" className="space-y-4 mt-4">
            <div className="space-y-3">
              <div>
                <label className="text-sm font-medium mb-2 block">{text.selectDate}</label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn(
                        "w-full justify-start text-left font-normal",
                        !manualDate && "text-muted-foreground"
                      )}
                    >
                      <CalendarIcon className="h-4 w-4" />
                      {manualDate ? format(manualDate, "PPP") : <span>{text.selectDate}</span>}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={manualDate}
                      onSelect={setManualDate}
                      disabled={(date) => date > new Date()}
                      initialFocus
                      className="pointer-events-auto"
                    />
                  </PopoverContent>
                </Popover>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-sm font-medium mb-2 block">{text.startTime}</label>
                  <div className="relative">
                    <Clock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      type="time"
                      value={startTime}
                      onChange={(e) => setStartTime(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium mb-2 block">{text.endTime}</label>
                  <div className="relative">
                    <Clock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      type="time"
                      value={endTime}
                      onChange={(e) => setEndTime(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="text-sm font-medium mb-2 block">{text.workMode}</label>
                <Select value={workMode} onValueChange={setWorkMode}>
                  <SelectTrigger>
                    <SelectValue placeholder={text.workMode} />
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
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="text-sm font-medium mb-2 block">{text.selectProject}</label>
                <Select value={project} onValueChange={setProject}>
                  <SelectTrigger>
                    <SelectValue placeholder={text.selectProject} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="project-1">Annual Audit 2024 - ABC Corp</SelectItem>
                    <SelectItem value="project-2">Tax Filing - XYZ Ltd</SelectItem>
                    <SelectItem value="project-3">Financial Review - DEF Inc</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <Button 
                onClick={handleManualEntry} 
                className="w-full gap-2"
                size="lg"
              >
                <Clock className="h-5 w-5" />
                {text.logTime}
              </Button>
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
};
