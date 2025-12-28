import { FileText, Upload, UserPlus, CalendarCheck } from "lucide-react";
import { cn } from "@/lib/utils";

const activities = [
  {
    id: 1,
    type: "student",
    message: "New student Sarah Johnson added to Class 10A",
    time: "2 min ago",
    icon: UserPlus,
    iconBg: "bg-primary/10",
    iconColor: "text-primary",
  },
  {
    id: 2,
    type: "marks",
    message: "Marks uploaded for Mathematics - Class 9B",
    time: "15 min ago",
    icon: Upload,
    iconBg: "bg-success/10",
    iconColor: "text-success",
  },
  {
    id: 3,
    type: "attendance",
    message: "Attendance marked for Class 8A - 45 present",
    time: "1 hour ago",
    icon: CalendarCheck,
    iconBg: "bg-warning/10",
    iconColor: "text-warning",
  },
  {
    id: 4,
    type: "document",
    message: "Report card uploaded for Michael Brown",
    time: "2 hours ago",
    icon: FileText,
    iconBg: "bg-accent/10",
    iconColor: "text-accent",
  },
  {
    id: 5,
    type: "student",
    message: "Student profile updated - Emma Wilson",
    time: "3 hours ago",
    icon: UserPlus,
    iconBg: "bg-primary/10",
    iconColor: "text-primary",
  },
];

export const RecentActivity = () => {
  return (
    <div className="stat-card animate-fade-in">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-lg font-semibold text-foreground">Recent Activity</h3>
          <p className="text-sm text-muted-foreground">Latest actions and updates</p>
        </div>
        <button className="text-sm text-primary hover:underline">View all</button>
      </div>
      <div className="space-y-4">
        {activities.map((activity, index) => (
          <div
            key={activity.id}
            className="flex items-start gap-4 animate-slide-in"
            style={{ animationDelay: `${index * 50}ms` }}
          >
            <div
              className={cn(
                "w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0",
                activity.iconBg
              )}
            >
              <activity.icon className={cn("w-5 h-5", activity.iconColor)} />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm text-foreground">{activity.message}</p>
              <p className="text-xs text-muted-foreground mt-1">{activity.time}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
