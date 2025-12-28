import { Link } from "react-router-dom";
import { UserPlus, FileSpreadsheet, Upload, CalendarCheck, FolderOpen } from "lucide-react";
import { cn } from "@/lib/utils";

const actions = [
  {
    label: "Add Student",
    icon: UserPlus,
    href: "/students/add",
    color: "bg-primary/10 hover:bg-primary/20",
    iconColor: "text-primary",
  },
  {
    label: "Upload Marks",
    icon: FileSpreadsheet,
    href: "/marks/entry",
    color: "bg-success/10 hover:bg-success/20",
    iconColor: "text-success",
  },
  {
    label: "Excel Upload",
    icon: Upload,
    href: "/marks/upload",
    color: "bg-warning/10 hover:bg-warning/20",
    iconColor: "text-warning",
  },
  {
    label: "Attendance",
    icon: CalendarCheck,
    href: "/attendance",
    color: "bg-accent/10 hover:bg-accent/20",
    iconColor: "text-accent",
  },
  {
    label: "Documents",
    icon: FolderOpen,
    href: "/documents",
    color: "bg-danger/10 hover:bg-danger/20",
    iconColor: "text-danger",
  },
];

export const QuickActions = () => {
  return (
    <div className="stat-card animate-fade-in">
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-foreground">Quick Actions</h3>
        <p className="text-sm text-muted-foreground">Frequently used features</p>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        {actions.map((action, index) => (
          <Link
            key={action.label}
            to={action.href}
            className={cn(
              "flex flex-col items-center gap-3 p-4 rounded-2xl transition-all duration-200 animate-scale-in",
              action.color
            )}
            style={{ animationDelay: `${index * 50}ms` }}
          >
            <action.icon className={cn("w-6 h-6", action.iconColor)} />
            <span className="text-sm font-medium text-foreground text-center">
              {action.label}
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
};
