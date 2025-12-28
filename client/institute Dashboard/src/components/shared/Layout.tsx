import { ReactNode, useState } from 'react';
import { Sidebar } from './Sidebar';
import { Navbar } from './Navbar';

interface LayoutProps {
  children: ReactNode;
  currentPage: string;
  setCurrentPage: (page: string) => void;
  onLogout: () => void;
  role: 'school' | 'institution';
}

export function Layout({ children, currentPage, setCurrentPage, onLogout, role }: LayoutProps) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar onToggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)} role={role} />
      
      <div className="flex">
        <Sidebar 
          currentPage={currentPage} 
          setCurrentPage={setCurrentPage}
          onLogout={onLogout}
          isOpen={isSidebarOpen}
          onClose={() => setIsSidebarOpen(false)}
          role={role}
        />
        
        <main className="flex-1 p-6 md:p-10 md:ml-64 mt-16 max-w-[1920px] mx-auto w-full">
          {children}
        </main>
      </div>
    </div>
  );
}
