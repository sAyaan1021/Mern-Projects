import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { StatCard } from "@/components/dashboard/StatCard";
import { AttendanceChart } from "@/components/dashboard/AttendanceChart";
import { MarksDistributionChart } from "@/components/dashboard/MarksDistributionChart";
import { RecentActivity } from "@/components/dashboard/RecentActivity";
import { QuickActions } from "@/components/dashboard/QuickActions";
import { Users, CalendarCheck, Award, Upload } from "lucide-react";

const Dashboard = () => {
  return (
    <DashboardLayout>
      {/* Header */}
      <div className="mb-8 animate-fade-in">
        <h1 className="text-2xl font-bold text-foreground">Good Morning, John! 👋</h1>
        <p className="text-muted-foreground mt-1">Here's what's happening in your classes today.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard
          title="Total Students"
          value="248"
          subtitle="Across 8 classes"
          icon={Users}
          variant="primary"
          trend={{ value: 12, isPositive: true }}
        />
        <StatCard
          title="Attendance Rate"
          value="94.2%"
          subtitle="This week average"
          icon={CalendarCheck}
          variant="success"
          trend={{ value: 2.5, isPositive: true }}
        />
        <StatCard
          title="Average Marks"
          value="78.5"
          subtitle="Class average score"
          icon={Award}
          variant="warning"
          trend={{ value: 3.2, isPositive: true }}
        />
        <StatCard
          title="Recent Uploads"
          value="12"
          subtitle="Documents this week"
          icon={Upload}
          variant="accent"
        />
      </div>

      {/* Quick Actions */}
      <div className="mb-8">
        <QuickActions />
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <AttendanceChart />
        <MarksDistributionChart />
      </div>

      {/* Recent Activity */}
      <RecentActivity />
    </DashboardLayout>
  );
};

export default Dashboard;
