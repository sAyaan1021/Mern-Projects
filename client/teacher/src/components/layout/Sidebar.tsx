import { useState } from "react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  Users,
  UserPlus,
  List,
  User,
  FileSpreadsheet,
  Upload,
  FileText,
  CalendarCheck,
  MessageSquare,
  FolderOpen,
  Settings,
  ChevronLeft,
  ChevronRight,
  GraduationCap,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";

interface NavItemProps {
  to: string;
  icon: React.ReactNode;
  label: string;
  collapsed: boolean;
}

const NavItem = ({ to, icon, label, collapsed }: NavItemProps) => {
  const location = useLocation();
  const isActive = location.pathname === to;

  return (
    <NavLink
      to={to}
      className={cn(
        "flex items-center gap-3 px-4 py-3 rounded-xl text-muted-foreground transition-all duration-200 hover:bg-secondary hover:text-foreground group relative",
        isActive && "bg-primary/10 text-primary font-medium",
        collapsed && "justify-center px-3"
      )}
    >
      {isActive && (
        <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-primary rounded-r-full" />
      )}
      <span className={cn("transition-colors", isActive && "text-primary")}>
        {icon}
      </span>
      {!collapsed && (
        <span className="text-sm whitespace-nowrap">{label}</span>
      )}
    </NavLink>
  );
};

interface NavGroupProps {
  title: string;
  children: React.ReactNode;
  collapsed: boolean;
}

const NavGroup = ({ title, children, collapsed }: NavGroupProps) => (
  <div className="mb-6">
    {!collapsed && (
      <h3 className="px-4 mb-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
        {title}
      </h3>
    )}
    <div className="space-y-1">{children}</div>
  </div>
);

export const Sidebar = () => {
  const [collapsed, setCollapsed] = useState(false);
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  return (
    <aside
      className={cn(
        "fixed left-0 top-0 h-screen bg-card border-r border-border/50 flex flex-col transition-all duration-300 z-50",
        collapsed ? "w-20" : "w-64"
      )}
    >
      {/* Logo */}
      <div className="h-16 flex items-center justify-between px-4 border-b border-border/50">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-primary/70 flex items-center justify-center shadow-md">
            <GraduationCap className="w-5 h-5 text-primary-foreground" />
          </div>
          {!collapsed && (
            <div>
              <h1 className="font-semibold text-foreground">EduDash</h1>
              <p className="text-xs text-muted-foreground">Teacher Portal</p>
            </div>
          )}
        </div>
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="p-2 rounded-lg hover:bg-secondary transition-colors"
        >
          {collapsed ? (
            <ChevronRight className="w-4 h-4 text-muted-foreground" />
          ) : (
            <ChevronLeft className="w-4 h-4 text-muted-foreground" />
          )}
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-6 px-3">
        <NavGroup title="Overview" collapsed={collapsed}>
          <NavItem
            to="/dashboard"
            icon={<LayoutDashboard className="w-5 h-5" />}
            label="Dashboard"
            collapsed={collapsed}
          />
        </NavGroup>

        <NavGroup title="Students" collapsed={collapsed}>
          <NavItem
            to="/students/add"
            icon={<UserPlus className="w-5 h-5" />}
            label="Add Student"
            collapsed={collapsed}
          />
          <NavItem
            to="/students"
            icon={<List className="w-5 h-5" />}
            label="Student List"
            collapsed={collapsed}
          />
        </NavGroup>

        <NavGroup title="Marks" collapsed={collapsed}>
          <NavItem
            to="/marks/entry"
            icon={<FileSpreadsheet className="w-5 h-5" />}
            label="Individual Entry"
            collapsed={collapsed}
          />
          <NavItem
            to="/marks/upload"
            icon={<Upload className="w-5 h-5" />}
            label="Upload Excel"
            collapsed={collapsed}
          />
          <NavItem
            to="/marks/marksheet"
            icon={<FileText className="w-5 h-5" />}
            label="Marksheet Upload"
            collapsed={collapsed}
          />
        </NavGroup>

        <NavGroup title="Management" collapsed={collapsed}>
          <NavItem
            to="/attendance"
            icon={<CalendarCheck className="w-5 h-5" />}
            label="Attendance"
            collapsed={collapsed}
          />
          <NavItem
            to="/guidance"
            icon={<MessageSquare className="w-5 h-5" />}
            label="Guidance Notes"
            collapsed={collapsed}
          />
          <NavItem
            to="/documents"
            icon={<FolderOpen className="w-5 h-5" />}
            label="Documents"
            collapsed={collapsed}
          />
        </NavGroup>

        <NavGroup title="System" collapsed={collapsed}>
          <NavItem
            to="/settings"
            icon={<Settings className="w-5 h-5" />}
            label="Settings"
            collapsed={collapsed}
          />
        </NavGroup>
      </nav>

      {/* User Info + Logout */}
      <div className="p-4 border-t border-border/50 space-y-3">
        <div className={cn("flex items-center gap-3", collapsed && "justify-center")}>
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-accent to-accent/70 flex items-center justify-center">
            <span className="text-sm font-medium text-accent-foreground">
              {(user?.username || user?.email || "User")
                .split("@")[0]
                .split(" ")
                .map((n) => n[0]?.toUpperCase())
                .join("")}
            </span>
          </div>
          {!collapsed && (
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-foreground truncate">
                {user?.username || user?.email || "Teacher"}
              </p>
              <p className="text-xs text-muted-foreground truncate">
                {user?.role ? user.role.charAt(0).toUpperCase() + user.role.slice(1) : "Teacher"}
              </p>
            </div>
          )}
        </div>
        <button
          onClick={() => {
            logout();
            navigate("/login", { replace: true });
          }}
          className={cn(
            "w-full text-xs font-medium rounded-xl border border-border/60 text-muted-foreground hover:bg-destructive hover:text-destructive-foreground hover:border-destructive/60 transition-colors px-3 py-2",
            collapsed && "px-0 text-center"
          )}
        >
          Logout
        </button>
      </div>
    </aside>
  );
};
