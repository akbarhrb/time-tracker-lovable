import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { toast } from "@/hooks/use-toast";
import { DollarSign, Save } from "lucide-react";

interface HourlyRateManagerProps {
  language: "en" | "ar";
}

export const HourlyRateManager = ({ language }: HourlyRateManagerProps) => {
  const [hourlyRate, setHourlyRate] = useState<string>("");
  const [currency, setCurrency] = useState<string>("USD");

  useEffect(() => {
    const savedRate = localStorage.getItem("employee_hourly_rate");
    const savedCurrency = localStorage.getItem("employee_currency");
    if (savedRate) setHourlyRate(savedRate);
    if (savedCurrency) setCurrency(savedCurrency);
  }, []);

  const handleSave = () => {
    if (!hourlyRate || parseFloat(hourlyRate) <= 0) {
      toast({
        title: language === "en" ? "Invalid Rate" : "معدل غير صالح",
        description: language === "en" 
          ? "Please enter a valid hourly rate" 
          : "الرجاء إدخال معدل ساعي صالح",
        variant: "destructive"
      });
      return;
    }

    localStorage.setItem("employee_hourly_rate", hourlyRate);
    localStorage.setItem("employee_currency", currency);
    
    toast({
      title: language === "en" ? "Rate Saved" : "تم حفظ المعدل",
      description: language === "en" 
        ? "Your hourly rate has been updated successfully" 
        : "تم تحديث معدلك الساعي بنجاح",
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <DollarSign className="h-5 w-5" />
          {language === "en" ? "Hourly Rate Settings" : "إعدادات المعدل الساعي"}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="hourlyRate">
              {language === "en" ? "Hourly Rate" : "المعدل الساعي"}
            </Label>
            <Input
              id="hourlyRate"
              type="number"
              step="0.01"
              min="0"
              value={hourlyRate}
              onChange={(e) => setHourlyRate(e.target.value)}
              placeholder={language === "en" ? "Enter rate" : "أدخل المعدل"}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="currency">
              {language === "en" ? "Currency" : "العملة"}
            </Label>
            <Input
              id="currency"
              type="text"
              value={currency}
              onChange={(e) => setCurrency(e.target.value)}
              placeholder="USD"
              maxLength={3}
            />
          </div>
        </div>
        <Button onClick={handleSave} className="w-full gap-2">
          <Save className="h-4 w-4" />
          {language === "en" ? "Save Rate" : "حفظ المعدل"}
        </Button>
        {hourlyRate && (
          <div className="text-center p-4 bg-muted rounded-lg">
            <p className="text-sm text-muted-foreground">
              {language === "en" ? "Current Rate:" : "المعدل الحالي:"}
            </p>
            <p className="text-2xl font-bold text-primary mt-1">
              {currency} {parseFloat(hourlyRate).toFixed(2)}/hr
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};
