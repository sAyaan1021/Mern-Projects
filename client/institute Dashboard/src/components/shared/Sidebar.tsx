import { 
  LayoutDashboard, 
  Users, 
  UserCheck, 
  BookOpen, 
  Building2, 
  ClipboardCheck, 
  FileText, 
  Settings, 
  LogOut,
  X,
  Award
} from 'lucide-react';

interface SidebarProps {
  currentPage: string;
  setCurrentPage: (page: string) => void;
  onLogout: () => void;
  isOpen: boolean;
  onClose: () => void;
  role: 'school' | 'institution';
}

const schoolMenuItems = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'students', label: 'Student Management', icon: Users },
  { id: 'teachers', label: 'Teacher Management', icon: UserCheck },
  { id: 'courses', label: 'Courses', icon: BookOpen },
  { id: 'departments', label: 'Departments', icon: Building2 },
  { id: 'attendance', label: 'Attendance', icon: ClipboardCheck },
  { id: 'reports', label: 'Reports', icon: FileText },
  { id: 'settings', label: 'Settings', icon: Settings },
];

const institutionMenuItems = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'students', label: 'Student Management', icon: Users },
  { id: 'teachers', label: 'Teacher Management', icon: UserCheck },
  { id: 'courses', label: 'Courses', icon: BookOpen },
  { id: 'departments', label: 'Departments', icon: Building2 },
  { id: 'attendance', label: 'Attendance', icon: ClipboardCheck },
  { id: 'schemes', label: 'Schemes', icon: Award },
  { id: 'reports', label: 'Reports', icon: FileText },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export function Sidebar({ currentPage, setCurrentPage, onLogout, isOpen, onClose, role }: SidebarProps) {
  const handleNavigation = (page: string) => {
    setCurrentPage(page);
    onClose();
  };

  const menuItems = role === 'school' ? schoolMenuItems : institutionMenuItems;

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-40 md:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed top-16 left-0 h-[calc(100vh-4rem)] bg-white border-r border-gray-200 z-50 transition-transform duration-300 ease-in-out ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        } md:translate-x-0 w-64 overflow-y-auto`}
      >
        {/* Close button for mobile */}
        <div className="md:hidden flex justify-end p-4">
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 active:bg-gray-200 active:scale-95 rounded-lg transition"
          >
            <X size={20} className="text-gray-600" />
          </button>
        </div>

        {/* Menu Items */}
        <nav className="p-4 space-y-2">
          {menuItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => handleNavigation(item.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition ${
                  currentPage === item.id
                    ? 'bg-blue-50 text-blue-600 active:bg-blue-100 active:scale-95'
                    : 'text-gray-700 hover:bg-gray-50 active:bg-gray-100 active:scale-95'
                }`}
              >
                <Icon size={20} />
                <span className="text-sm">{item.label}</span>
              </button>
            );
          })}

          {/* Logout Button */}
          <button
            onClick={onLogout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-red-600 hover:bg-red-50 active:bg-red-100 active:scale-95 transition mt-4"
          >
            <LogOut size={20} />
            <span className="text-sm">Logout</span>
          </button>
        </nav>
      </aside>
    </>
  );
}
