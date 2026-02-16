import { Badge } from "@/components/ui/badge";
import { CheckCircle, Clock, AlertCircle } from "lucide-react";

type StatusType = "completed" | "pending" | "in-progress" | "delayed";

interface StatusBadgeProps {
  status: StatusType;
  language?: "en" | "ar";
}

const statusConfig = {
  completed: {
    label: { en: "Completed", ar: "مكتمل" },
    icon: CheckCircle,
    className: "bg-success text-success-foreground",
  },
  pending: {
    label: { en: "Pending", ar: "قيد الانتظار" },
    icon: Clock,
    className: "bg-warning text-warning-foreground",
  },
  "in-progress": {
    label: { en: "In Progress", ar: "قيد التنفيذ" },
    icon: Clock,
    className: "bg-accent text-accent-foreground",
  },
  delayed: {
    label: { en: "Delayed", ar: "متأخر" },
    icon: AlertCircle,
    className: "bg-destructive text-destructive-foreground",
  },
};

export const StatusBadge = ({ status, language = "en" }: StatusBadgeProps) => {
  const config = statusConfig[status];
  const Icon = config.icon;

  return (
    <Badge className={`gap-1.5 ${config.className}`}>
      <Icon className="h-3 w-3" />
      {config.label[language]}
    </Badge>
  );
};
