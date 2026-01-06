'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import {
  LayoutDashboard,
  Home,
  User,
  Briefcase,
  Settings,
  LogOut,
  Menu,
  X,
  Users,
  Clock,
  FileText,
  CheckSquare,
  FolderKanban,
  Megaphone,
  Award,
  Calendar,
  Search,
  Mail,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { Separator } from '@/components/ui/separator';

const cmsNavigation = [
  { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { name: 'Home', href: '/dashboard/home', icon: Home },
  { name: 'About', href: '/dashboard/about', icon: User },
  { name: 'Portfolio', href: '/dashboard/portfolio', icon: Briefcase },
  { name: 'Services', href: '/dashboard/services', icon: Settings },
  { name: 'SEO', href: '/dashboard/seo', icon: Search },
  { name: 'SEO Settings', href: '/dashboard/seo-settings', icon: Settings },
  { name: 'Contacts', href: '/dashboard/contacts', icon: Mail },
  { name: 'Admins', href: '/dashboard/admins', icon: User },
];

const employeeNavigation = [
  { name: 'Employees', href: '/dashboard/employees', icon: Users },
  { name: 'Attendance', href: '/dashboard/attendance', icon: Clock },
  { name: 'Timesheets', href: '/dashboard/timesheets', icon: FileText },
  { name: 'Tasks', href: '/dashboard/tasks', icon: CheckSquare },
  { name: 'Certifications', href: '/dashboard/certifications', icon: Award },
  { name: 'Offer Letters', href: '/dashboard/offer-letters', icon: FileText },
  { name: 'Announcements', href: '/dashboard/announcements', icon: Megaphone },
  { name: 'Holidays', href: '/dashboard/holidays', icon: Calendar },
  { name: 'Leaves', href: '/dashboard/leaves', icon: Calendar },
  { name: 'Org Chart', href: '/dashboard/org-chart', icon: Users },
  { name: 'Company Settings', href: '/dashboard/company-settings', icon: Settings },
];

export default function DashboardLayout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const pathname = usePathname();
  const { logout, admin } = useAuth();
  const router = useRouter();

  const handleLogout = () => {
    logout();
  };

  return (
    <div className="min-h-screen bg-[#F1E2E2]/20 dark:bg-gray-900">
      {/* Mobile sidebar backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          'fixed top-0 left-0 z-50 h-full w-64 bg-white dark:bg-gray-900 border-r border-[#F1E2E2] dark:border-gray-800 backdrop-blur-sm transform transition-transform duration-300 ease-in-out lg:translate-x-0 shadow-lg lg:shadow-none',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        <div className="flex flex-col h-full">
          {/* Logo/Header */}
          <div className="flex items-center justify-between p-4 border-b border-[#F1E2E2] dark:border-gray-800 bg-white dark:bg-gray-900">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-gradient-to-br from-[#301CA0] to-[#2a1a8a] shadow-md shadow-[#301CA0]/20">
                <LayoutDashboard className="h-5 w-5 text-white" />
              </div>
              <h1 className="text-xl font-bold bg-gradient-to-r from-[#301CA0] to-[#2a1a8a] bg-clip-text text-transparent">
              Admin Panel
            </h1>
            </div>
            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden hover:bg-[#F1E2E2]/50 dark:hover:bg-gray-800"
              onClick={() => setSidebarOpen(false)}
            >
              <X className="h-5 w-5" />
            </Button>
          </div>

          {/* Navigation */}
          <nav className="flex-1 p-4 space-y-4 overflow-y-auto">
            {/* CMS Section */}
            <div>
              <div className="px-4 mb-2">
                <h3 className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Content Management
                </h3>
              </div>
              <div className="space-y-1">
                {cmsNavigation.map((item) => {
                  const isActive = pathname === item.href;
                  return (
                    <Link
                      key={item.name}
                      href={item.href}
                      className={cn(
                        'flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group',
                        isActive
                          ? 'bg-gradient-to-r from-[#301CA0] to-[#2a1a8a] text-white shadow-md shadow-[#301CA0]/20'
                          : 'text-gray-700 dark:text-gray-300 hover:bg-[#F1E2E2]/50 dark:hover:bg-gray-800/80 hover:text-[#301CA0]'
                      )}
                      onClick={() => setSidebarOpen(false)}
                    >
                      <item.icon className={cn(
                        'h-5 w-5 transition-transform group-hover:scale-110',
                        isActive ? 'text-white' : ''
                      )} />
                      <span className={cn(
                        'font-medium text-sm',
                        isActive ? 'text-white' : ''
                      )}>{item.name}</span>
                    </Link>
                  );
                })}
              </div>
            </div>

            <Separator className="bg-[#F1E2E2] dark:bg-gray-800" />

            {/* Employee Management Section */}
            <div>
              <div className="px-4 mb-2">
                <h3 className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Employee Management
                </h3>
              </div>
              <div className="space-y-1">
                {employeeNavigation.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  className={cn(
                        'flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group',
                    isActive
                          ? 'bg-gradient-to-r from-[#301CA0] to-[#2a1a8a] text-white shadow-md shadow-[#301CA0]/20'
                          : 'text-gray-700 dark:text-gray-300 hover:bg-[#F1E2E2]/50 dark:hover:bg-gray-800/80 hover:text-[#301CA0]'
                  )}
                  onClick={() => setSidebarOpen(false)}
                >
                      <item.icon className={cn(
                        'h-5 w-5 transition-transform group-hover:scale-110',
                        isActive ? 'text-white' : ''
                      )} />
                      <span className={cn(
                        'font-medium text-sm',
                        isActive ? 'text-white' : ''
                      )}>{item.name}</span>
                </Link>
              );
            })}
              </div>
            </div>
          </nav>

          {/* User info and logout */}
          <div className="p-4 border-t border-[#F1E2E2] dark:border-gray-800 bg-white dark:bg-gray-900">
            <div className="mb-4 px-4 py-3 rounded-xl bg-[#F1E2E2]/50 dark:bg-gray-800/50 border border-[#F1E2E2] dark:border-gray-800">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-full bg-gradient-to-br from-[#301CA0] to-[#2a1a8a] flex items-center justify-center text-white font-semibold text-sm shadow-md shadow-[#301CA0]/20">
                  {(admin?.email || 'A').charAt(0).toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-semibold text-sm text-gray-900 dark:text-white truncate">
                    {admin?.email?.split('@')[0] || 'Admin'}
                  </div>
                  <div className="text-xs text-gray-500 dark:text-gray-400 truncate">
                    {admin?.email || 'admin@example.com'}
                  </div>
                </div>
              </div>
            </div>
            <Button
              variant="outline"
              className="w-full justify-start border-[#F1E2E2] hover:bg-red-50 dark:hover:bg-red-950/20 hover:border-red-200 dark:hover:border-red-900 hover:text-red-600 dark:hover:text-red-400 transition-colors"
              onClick={handleLogout}
            >
              <LogOut className="h-4 w-4 mr-2" />
              Logout
            </Button>
          </div>
        </div>
      </aside>

      {/* Main content */}
      <div className="lg:pl-64">
        {/* Top bar */}
        <header className="sticky top-0 z-30 bg-white/95 dark:bg-gray-900/95 backdrop-blur-md border-b border-[#F1E2E2] dark:border-gray-800 shadow-sm">
          <div className="flex items-center justify-between px-4 py-4">
            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden hover:bg-[#F1E2E2]/50 dark:hover:bg-gray-800"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu className="h-5 w-5 text-[#301CA0]" />
            </Button>
            <div className="flex-1" />
            <div className="flex items-center gap-4">
              <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#F1E2E2]/50 dark:bg-[#F1E2E2]/20 border border-[#F1E2E2] dark:border-[#F1E2E2]/30">
                <div className="h-2 w-2 rounded-full bg-[#301CA0] animate-pulse shadow-sm shadow-[#301CA0]/50" />
                <span className="text-xs font-medium text-[#301CA0]">All Systems Operational</span>
              </div>
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="p-4 lg:p-5 bg-gradient-to-b from-[#F1E2E2]/10 via-white to-white dark:from-gray-950 dark:via-gray-900 dark:to-gray-900 min-h-screen">
          {children}
        </main>
      </div>
    </div>
  );
}

