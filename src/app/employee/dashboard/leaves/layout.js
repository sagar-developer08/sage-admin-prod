'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useEmployeeAuth } from '@/contexts/EmployeeAuthContext';
import { Button } from '@/components/ui/button';
import { User, Calendar, Clock, FileText, CheckSquare, Award, LogOut, Settings } from 'lucide-react';

export default function EmployeeDashboardLayout({ children }) {
  const { employee, loading, logout } = useEmployeeAuth();
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!loading && !employee) {
      router.push('/employee/login');
    } else if (!loading && employee) {
      setIsLoading(false);
    }
  }, [employee, loading, router]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  const menuItems = [
    { name: 'Profile', href: '/employee/dashboard/profile', icon: User },
    { name: 'Attendance', href: '/employee/dashboard/attendance', icon: Clock },
    { name: 'Timesheets', href: '/employee/dashboard/timesheets', icon: FileText },
    { name: 'Tasks', href: '/employee/dashboard/tasks', icon: CheckSquare },
    { name: 'Leaves', href: '/employee/dashboard/leaves', icon: Calendar },
    { name: 'Certifications', href: '/employee/dashboard/certifications', icon: Award },
  ];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* <header className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-4 lg:px-8 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-gray-900 dark:text-white">Employee Portal</h1>
            <p className="text-sm text-gray-500 dark:text-gray-400">Welcome, {employee?.name}</p>
          </div>
          <div className="flex items-center gap-4">
            <Button variant="outline" onClick={() => router.push('/employee/dashboard/profile')}>
              <Settings className="h-4 w-4 mr-2" />
              Profile
            </Button>
            <Button variant="outline" onClick={logout}>
              <LogOut className="h-4 w-4 mr-2" />
              Logout
            </Button>
          </div>
        </div>
      </header> */}

      <main className="max-w-7xl mx-auto px-4 sm:px-4 lg:px-8 py-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <nav className="col-span-1">
            <div className="space-y-2">
              {menuItems.map((item) => {
                const Icon = item.icon;
                return (
                  <Link key={item.name} href={item.href} className="flex items-center gap-3 px-4 py-2 rounded-lg hover:bg-gray-100">
                    <Icon className="h-5 w-5 text-gray-600" />
                    <span className="text-sm font-medium">{item.name}</span>
                  </Link>
                );
              })}
            </div>
          </nav>

          <section className="col-span-1 md:col-span-3">
            {children}
          </section>
        </div>
      </main>
    </div>
  );
}
