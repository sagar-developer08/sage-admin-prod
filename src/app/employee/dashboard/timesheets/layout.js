'use client';

import { useEmployeeAuth } from '@/contexts/EmployeeAuthContext';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import {
  User,
  Clock,
  FileText,
  CheckSquare,
  Calendar,
  Award,
  LogOut,
} from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export default function EmployeeDashboardLayout({ children }) {
  const { employee, logout } = useEmployeeAuth();
  const router = useRouter();

  useEffect(() => {
    if (!employee) {
      router.push('/employee/login');
    }
  }, [employee, router]);

  if (!employee) {
    return null;
  }

  const menuItems = [
    { name: 'Profile', href: '/employee/dashboard/profile', icon: User },
    { name: 'Attendance', href: '/employee/dashboard/attendance', icon: Clock },
    { name: 'Timesheets', href: '/employee/dashboard/timesheets', icon: FileText },
    { name: 'Tasks', href: '/employee/dashboard/tasks', icon: CheckSquare },
    { name: 'Leaves', href: '/employee/dashboard/leaves', icon: Calendar },
    { name: 'Certifications', href: '/employee/dashboard/certifications', icon: Award },
  ];

  const currentPath = typeof window !== 'undefined' ? window.location.pathname : '';

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="flex">
        {/* Sidebar */}
        <aside className="w-64 bg-white border-r border-[#F1E2E2] min-h-screen sticky top-0">
          <div className="p-4 border-b border-[#F1E2E2]">
            <h2 className="text-xl font-bold text-[#301CA0]">Employee Portal</h2>
            <p className="text-sm text-muted-foreground mt-1">{employee.name}</p>
          </div>
          <nav className="p-4 space-y-2">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentPath === item.href;
              return (
                <Link key={item.href} href={item.href}>
                  <div
                    className={cn(
                      'flex items-center gap-3 px-4 py-3 rounded-lg transition-colors',
                      isActive
                        ? 'bg-[#301CA0] text-white'
                        : 'text-gray-700 hover:bg-gray-100'
                    )}
                  >
                    <Icon className="h-5 w-5" />
                    <span className="font-medium">{item.name}</span>
                  </div>
                </Link>
              );
            })}
          </nav>
          <div className="p-4 border-t border-[#F1E2E2]">
            <Button
              onClick={logout}
              variant="outline"
              className="w-full border-red-200 text-red-600 hover:bg-red-50"
            >
              <LogOut className="h-4 w-4 mr-2" />
              Logout
            </Button>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-5">
          {children}
        </main>
      </div>
    </div>
  );
}

