'use client';

import { useState, useEffect } from 'react';
import { useEmployeeAuth } from '@/contexts/EmployeeAuthContext';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { 
  User, 
  Calendar, 
  Clock, 
  FileText, 
  CheckSquare,
  Award,
  LogOut,
  Settings
} from 'lucide-react';

export default function EmployeeDashboard() {
  const { employee, logout } = useEmployeeAuth();
  const router = useRouter();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!employee) {
      router.push('/employee/login');
    } else {
      setLoading(false);
    }
  }, [employee, router]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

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

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      {/* <header className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-4 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-xl font-bold text-gray-900 dark:text-white">
                Employee Portal
              </h1>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Welcome, {employee.name} ({employee.employeeId})
              </p>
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
        </div>
      </header> */}

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-4 lg:px-8 py-8">
        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Department</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-xl font-bold">{employee.department || 'N/A'}</div>
              <p className="text-xs text-muted-foreground">{employee.position || 'N/A'}</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Status</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-xl font-bold capitalize">{employee.status || 'Active'}</div>
              <p className="text-xs text-muted-foreground">
                {employee.onboardingCompleted ? 'Onboarding Complete' : 'Onboarding Pending'}
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Role</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-xl font-bold capitalize">{employee.role || 'Employee'}</div>
              <p className="text-xs text-muted-foreground">Employee ID: {employee.employeeId}</p>
            </CardContent>
          </Card>
        </div>

        {/* Menu Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {menuItems.map((item) => {
            const Icon = item.icon;
            return (
              <Card 
                key={item.name} 
                className="cursor-pointer hover:shadow-lg transition-shadow"
                onClick={() => router.push(item.href)}
              >
                <CardHeader>
                  <CardTitle className="flex items-center gap-3">
                    <Icon className="h-6 w-6" />
                    {item.name}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription>
                    Access your {item.name.toLowerCase()} information and manage your records
                  </CardDescription>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Onboarding Notice */}
        {!employee.onboardingCompleted && (
          <Card className="mt-8 border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-900/20">
            <CardHeader>
              <CardTitle className="text-blue-900 dark:text-blue-100">
                Complete Your Onboarding
              </CardTitle>
              <CardDescription className="text-blue-700 dark:text-blue-300">
                Please complete your onboarding to access all features
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button onClick={() => router.push('/employee/onboarding')}>
                Complete Onboarding
              </Button>
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  );
}

