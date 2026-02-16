import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatusBadge } from "./StatusBadge";
import { Calendar, Users } from "lucide-react";

interface ProjectCardProps {
  title: string;
  client: string;
  status: "completed" | "pending" | "in-progress" | "delayed";
  dueDate: string;
  team: number;
  progress: number;
  language?: "en" | "ar";
}

export const ProjectCard = ({
  title,
  client,
  status,
  dueDate,
  team,
  progress,
  language = "en",
}: ProjectCardProps) => {
  const text = {
    client: language === "en" ? "Client" : "العميل",
    dueDate: language === "en" ? "Due Date" : "تاريخ الاستحقاق",
    team: language === "en" ? "Team Members" : "أعضاء الفريق",
    progress: language === "en" ? "Progress" : "التقدم",
  };

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardHeader>
        <div className="flex justify-between items-start">
          <CardTitle className="text-lg">{title}</CardTitle>
          <StatusBadge status={status} language={language} />
        </div>
        <p className="text-sm text-muted-foreground">
          {text.client}: {client}
        </p>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex items-center gap-2 text-sm">
          <Calendar className="h-4 w-4 text-muted-foreground" />
          <span className="text-muted-foreground">{text.dueDate}:</span>
          <span className="font-medium">{dueDate}</span>
        </div>
        <div className="flex items-center gap-2 text-sm">
          <Users className="h-4 w-4 text-muted-foreground" />
          <span className="text-muted-foreground">{text.team}:</span>
          <span className="font-medium">{team}</span>
        </div>
        <div className="space-y-1.5">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">{text.progress}</span>
            <span className="font-medium">{progress}%</span>
          </div>
          <div className="h-2 bg-secondary rounded-full overflow-hidden">
            <div
              className="h-full bg-accent transition-all"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
