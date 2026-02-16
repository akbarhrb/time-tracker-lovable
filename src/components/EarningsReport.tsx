import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { DollarSign, TrendingUp, Calendar } from "lucide-react";

interface EarningsReportProps {
  language: "en" | "ar";
}

export const EarningsReport = ({ language }: EarningsReportProps) => {
  const [hourlyRate, setHourlyRate] = useState<number>(0);
  const [currency, setCurrency] = useState<string>("USD");
  const [period, setPeriod] = useState<string>("month");

  useEffect(() => {
    const savedRate = localStorage.getItem("employee_hourly_rate");
    const savedCurrency = localStorage.getItem("employee_currency");
    if (savedRate) setHourlyRate(parseFloat(savedRate));
    if (savedCurrency) setCurrency(savedCurrency);
  }, []);

  // Mock data - in a real app, this would come from time tracking data
  const weeklyData = [
    { week: language === "en" ? "Week 1" : "الأسبوع 1", hours: 40, overtime: 2 },
    { week: language === "en" ? "Week 2" : "الأسبوع 2", hours: 38, overtime: 0 },
    { week: language === "en" ? "Week 3" : "الأسبوع 3", hours: 42, overtime: 4 },
    { week: language === "en" ? "Week 4" : "الأسبوع 4", hours: 36, overtime: 0 },
  ];

  const calculateEarnings = (hours: number, overtime: number) => {
    const regularEarnings = hours * hourlyRate;
    const overtimeEarnings = overtime * hourlyRate * 1.5; // 1.5x for overtime
    return regularEarnings + overtimeEarnings;
  };

  const totalHours = weeklyData.reduce((sum, week) => sum + week.hours, 0);
  const totalOvertime = weeklyData.reduce((sum, week) => sum + week.overtime, 0);
  const totalEarnings = weeklyData.reduce((sum, week) => 
    sum + calculateEarnings(week.hours, week.overtime), 0
  );

  return (
    <div className="space-y-6">
      <div className="grid md:grid-cols-3 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">
              {language === "en" ? "Total Earnings" : "إجمالي الأرباح"}
            </CardTitle>
            <DollarSign className="h-5 w-5 text-success" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-success">
              {currency} {totalEarnings.toFixed(2)}
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              {language === "en" ? "This Month" : "هذا الشهر"}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">
              {language === "en" ? "Regular Hours" : "الساعات العادية"}
            </CardTitle>
            <Calendar className="h-5 w-5 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{totalHours} hrs</div>
            <p className="text-xs text-muted-foreground mt-2">
              {currency} {(totalHours * hourlyRate).toFixed(2)}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">
              {language === "en" ? "Overtime Hours" : "ساعات إضافية"}
            </CardTitle>
            <TrendingUp className="h-5 w-5 text-accent" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{totalOvertime} hrs</div>
            <p className="text-xs text-muted-foreground mt-2">
              {currency} {(totalOvertime * hourlyRate * 1.5).toFixed(2)}
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <CardTitle>
              {language === "en" ? "Earnings Breakdown" : "تفاصيل الأرباح"}
            </CardTitle>
            <div className="w-48">
              <Select value={period} onValueChange={setPeriod}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="week">{language === "en" ? "This Week" : "هذا الأسبوع"}</SelectItem>
                  <SelectItem value="month">{language === "en" ? "This Month" : "هذا الشهر"}</SelectItem>
                  <SelectItem value="quarter">{language === "en" ? "This Quarter" : "هذا الربع"}</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{language === "en" ? "Period" : "الفترة"}</TableHead>
                <TableHead className="text-right">{language === "en" ? "Regular Hours" : "ساعات عادية"}</TableHead>
                <TableHead className="text-right">{language === "en" ? "Overtime" : "وقت إضافي"}</TableHead>
                <TableHead className="text-right">{language === "en" ? "Regular Pay" : "الأجر العادي"}</TableHead>
                <TableHead className="text-right">{language === "en" ? "Overtime Pay" : "أجر إضافي"}</TableHead>
                <TableHead className="text-right">{language === "en" ? "Total" : "الإجمالي"}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {weeklyData.map((week, index) => {
                const regularPay = week.hours * hourlyRate;
                const overtimePay = week.overtime * hourlyRate * 1.5;
                const total = regularPay + overtimePay;
                
                return (
                  <TableRow key={index}>
                    <TableCell className="font-medium">{week.week}</TableCell>
                    <TableCell className="text-right">{week.hours}</TableCell>
                    <TableCell className="text-right">{week.overtime}</TableCell>
                    <TableCell className="text-right">{currency} {regularPay.toFixed(2)}</TableCell>
                    <TableCell className="text-right">{currency} {overtimePay.toFixed(2)}</TableCell>
                    <TableCell className="text-right font-bold">{currency} {total.toFixed(2)}</TableCell>
                  </TableRow>
                );
              })}
              <TableRow className="bg-muted font-bold">
                <TableCell>{language === "en" ? "Total" : "الإجمالي"}</TableCell>
                <TableCell className="text-right">{totalHours}</TableCell>
                <TableCell className="text-right">{totalOvertime}</TableCell>
                <TableCell className="text-right">{currency} {(totalHours * hourlyRate).toFixed(2)}</TableCell>
                <TableCell className="text-right">{currency} {(totalOvertime * hourlyRate * 1.5).toFixed(2)}</TableCell>
                <TableCell className="text-right">{currency} {totalEarnings.toFixed(2)}</TableCell>
              </TableRow>
            </TableBody>
          </Table>

          {hourlyRate === 0 && (
            <div className="text-center py-8 text-muted-foreground">
              <p>
                {language === "en" 
                  ? "Please set your hourly rate in the settings to see earnings calculations" 
                  : "الرجاء تعيين معدلك الساعي في الإعدادات لرؤية حسابات الأرباح"}
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
