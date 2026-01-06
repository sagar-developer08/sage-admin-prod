'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { employeeAPI } from '@/lib/api';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  ArrowLeft,
  Loader2,
  Search,
  Filter,
  Clock,
  MapPin,
  Monitor,
  Calendar,
  User,
  AlertCircle,
} from 'lucide-react';
import { cn } from '@/lib/utils';

export default function EmployeeLoginHistoryPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const employeeId = searchParams.get('employeeId');
  
  const [loading, setLoading] = useState(true);
  const [employee, setEmployee] = useState(null);
  const [loginHistory, setLoginHistory] = useState([]);
  const [allEmployees, setAllEmployees] = useState([]);
  const [viewMode, setViewMode] = useState(employeeId ? 'single' : 'all');
  const [searchTerm, setSearchTerm] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [selectedEmployee, setSelectedEmployee] = useState(employeeId || '');
  const [historyDialogOpen, setHistoryDialogOpen] = useState(false);
  const [selectedEmployeeHistory, setSelectedEmployeeHistory] = useState(null);

  useEffect(() => {
    if (viewMode === 'all') {
      loadAllEmployees();
    } else if (selectedEmployee) {
      loadEmployeeHistory(selectedEmployee);
    }
  }, [viewMode, selectedEmployee, startDate, endDate]);

  // Load employees list for dropdown when switching to single mode
  useEffect(() => {
    if (viewMode === 'single' && allEmployees.length === 0) {
      employeeAPI.getAll().then((res) => {
        setAllEmployees(res.employees || []);
      }).catch(() => {
        setAllEmployees([]);
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [viewMode]);

  const loadAllEmployees = async () => {
    try {
      setLoading(true);
      const params = {};
      if (searchTerm) params.search = searchTerm;
      
      const response = await employeeAPI.getAllLoginHistory(params);
      setAllEmployees(response.employees || []);
    } catch (error) {
      console.error('Error loading employees:', error);
      setAllEmployees([]);
    } finally {
      setLoading(false);
    }
  };

  const loadEmployeeHistory = async (empId) => {
    try {
      setLoading(true);
      const params = {};
      if (startDate) params.startDate = startDate;
      if (endDate) params.endDate = endDate;
      
      const response = await employeeAPI.getLoginHistory(empId, params);
      setEmployee(response.employee);
      setLoginHistory(response.loginHistory || []);
    } catch (error) {
      console.error('Error loading login history:', error);
      setLoginHistory([]);
    } finally {
      setLoading(false);
    }
  };

  const handleViewHistory = (emp) => {
    setSelectedEmployeeHistory(emp);
    setHistoryDialogOpen(true);
  };

  const formatDateTime = (dateString) => {
    if (!dateString) return '-';
    const date = new Date(dateString);
    return date.toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const formatDate = (dateString) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const getTimeAgo = (dateString) => {
    if (!dateString) return '-';
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins} minute${diffMins !== 1 ? 's' : ''} ago`;
    if (diffHours < 24) return `${diffHours} hour${diffHours !== 1 ? 's' : ''} ago`;
    if (diffDays < 30) return `${diffDays} day${diffDays !== 1 ? 's' : ''} ago`;
    return formatDate(dateString);
  };

  if (loading && viewMode === 'single' && !employee) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-8 w-8 animate-spin text-[#301CA0]" />
          <p className="text-sm text-muted-foreground">Loading login history...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between pb-6 border-b border-[#F1E2E2]">
        <div className="space-y-1">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => router.back()}
              className="mr-2"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back
            </Button>
            <div className="p-3 rounded-xl bg-gradient-to-br from-[#301CA0] to-[#2a1a8a] shadow-lg shadow-[#301CA0]/20">
              <Clock className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold bg-gradient-to-r from-[#301CA0] to-[#2a1a8a] bg-clip-text text-transparent">
                Employee Login History
              </h1>
              <p className="text-muted-foreground mt-1.5">
                {viewMode === 'single' && employee
                  ? `Login history for ${employee.name}`
                  : 'View login history for all employees'}
              </p>
            </div>
          </div>
        </div>
        <div className="flex gap-2">
          <Button
            variant={viewMode === 'all' ? 'default' : 'outline'}
            onClick={() => {
              setViewMode('all');
              setSelectedEmployee('');
            }}
            className={viewMode === 'all' ? 'bg-[#301CA0] text-white' : ''}
          >
            All Employees
          </Button>
          <Button
            variant={viewMode === 'single' ? 'default' : 'outline'}
            onClick={() => setViewMode('single')}
            className={viewMode === 'single' ? 'bg-[#301CA0] text-white' : ''}
          >
            Single Employee
          </Button>
        </div>
      </div>

      {viewMode === 'all' ? (
        <>
          {/* Filters */}
          <Card className="border-2 border-[#F1E2E2]">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Filter className="h-5 w-5 text-[#301CA0]" />
                Filters
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-xs font-medium">Search</Label>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                    <Input
                      placeholder="Search employees..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          loadAllEmployees();
                        }
                      }}
                      className="pl-10 border-[#F1E2E2] focus:border-[#301CA0]"
                    />
                  </div>
                </div>
                <div className="flex items-end">
                  <Button
                    onClick={loadAllEmployees}
                    className="bg-[#301CA0] hover:bg-[#2a1a8a] text-white"
                  >
                    Search
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* All Employees Login Summary */}
          <Card className="border-2 border-[#F1E2E2] shadow-lg">
            <CardHeader className="bg-gradient-to-r from-[#301CA0]/5 to-[#F1E2E2]/20 border-b border-[#F1E2E2]">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>All Employees Login Summary</CardTitle>
                  <CardDescription>
                    {allEmployees.length} employee{allEmployees.length !== 1 ? 's' : ''} found
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow className="bg-[#F1E2E2]/30">
                    <TableHead className="font-semibold">Employee</TableHead>
                    <TableHead className="font-semibold">Department</TableHead>
                    <TableHead className="font-semibold">Last Login</TableHead>
                    <TableHead className="font-semibold">Last IP Address</TableHead>
                    <TableHead className="font-semibold">Total Logins</TableHead>
                    <TableHead className="font-semibold text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {allEmployees.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-12">
                        <div className="flex flex-col items-center gap-2">
                          <User className="h-8 w-8 text-muted-foreground" />
                          <p className="text-muted-foreground">No employees found</p>
                        </div>
                      </TableCell>
                    </TableRow>
                  ) : (
                    allEmployees.map((emp) => (
                      <TableRow key={emp._id} className="hover:bg-[#F1E2E2]/20">
                        <TableCell>
                          <div>
                            <div className="font-medium">{emp.name}</div>
                            <div className="text-xs text-muted-foreground">{emp.email}</div>
                            <div className="text-xs text-muted-foreground font-mono">
                              {emp.employeeId}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>{emp.department || '-'}</TableCell>
                        <TableCell>
                          {emp.lastLogin?.loginTime ? (
                            <div className="flex items-center gap-1">
                              <Clock className="h-3 w-3 text-muted-foreground" />
                              <span className="text-sm">{getTimeAgo(emp.lastLogin.loginTime)}</span>
                            </div>
                          ) : (
                            '-'
                          )}
                        </TableCell>
                        <TableCell>
                          {emp.lastLogin?.ipAddress ? (
                            <div className="flex items-center gap-1 text-xs">
                              <MapPin className="h-3 w-3 text-muted-foreground" />
                              {emp.lastLogin.ipAddress}
                            </div>
                          ) : (
                            '-'
                          )}
                        </TableCell>
                        <TableCell>
                          <span className="font-semibold text-[#301CA0]">
                            {emp.totalLogins || 0}
                          </span>
                        </TableCell>
                        <TableCell className="text-right">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleViewHistory(emp)}
                            className="h-7 px-2 text-xs"
                          >
                            View History
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </>
      ) : (
        <>
          {/* Employee Selector */}
          <Card className="border-2 border-[#F1E2E2]">
            <CardHeader>
              <CardTitle>Select Employee</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>Employee</Label>
                  <select
                    value={selectedEmployee}
                    onChange={(e) => {
                      setSelectedEmployee(e.target.value);
                      if (e.target.value) {
                        loadEmployeeHistory(e.target.value);
                      }
                    }}
                    className="flex h-9 w-full rounded-md border border-[#F1E2E2] bg-transparent px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#301CA0]"
                  >
                    <option value="">Select an employee...</option>
                    {allEmployees.map((emp) => (
                      <option key={emp._id} value={emp._id}>
                        {emp.name} ({emp.employeeId})
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Filters */}
          {selectedEmployee && (
            <Card className="border-2 border-[#F1E2E2]">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Filter className="h-5 w-5 text-[#301CA0]" />
                  Filters
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="text-xs font-medium">Start Date</Label>
                    <Input
                      type="date"
                      value={startDate}
                      onChange={(e) => setStartDate(e.target.value)}
                      className="border-[#F1E2E2] focus:border-[#301CA0]"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-xs font-medium">End Date</Label>
                    <Input
                      type="date"
                      value={endDate}
                      onChange={(e) => setEndDate(e.target.value)}
                      className="border-[#F1E2E2] focus:border-[#301CA0]"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Login History Table */}
          {selectedEmployee && employee && (
            <Card className="border-2 border-[#F1E2E2] shadow-lg">
              <CardHeader className="bg-gradient-to-r from-[#301CA0]/5 to-[#F1E2E2]/20 border-b border-[#F1E2E2]">
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Login History for {employee.name}</CardTitle>
                    <CardDescription>
                      {employee.email} • {employee.employeeId}
                    </CardDescription>
                    {employee.lastLogin && (
                      <CardDescription className="mt-1">
                        Last login: {formatDateTime(employee.lastLogin.loginTime)} from{' '}
                        {employee.lastLogin.ipAddress}
                      </CardDescription>
                    )}
                  </div>
                </div>
              </CardHeader>
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-[#F1E2E2]/30">
                      <TableHead className="font-semibold">Login Time</TableHead>
                      <TableHead className="font-semibold">IP Address</TableHead>
                      <TableHead className="font-semibold">User Agent</TableHead>
                      <TableHead className="font-semibold">Time Ago</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {loginHistory.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={4} className="text-center py-12">
                          <div className="flex flex-col items-center gap-2">
                            <Clock className="h-8 w-8 text-muted-foreground" />
                            <p className="text-muted-foreground">No login history found</p>
                          </div>
                        </TableCell>
                      </TableRow>
                    ) : (
                      loginHistory.map((entry, index) => (
                        <TableRow key={index} className="hover:bg-[#F1E2E2]/20">
                          <TableCell>
                            <div className="flex items-center gap-1">
                              <Calendar className="h-3 w-3 text-muted-foreground" />
                              {formatDateTime(entry.loginTime)}
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-1 text-xs">
                              <MapPin className="h-3 w-3 text-muted-foreground" />
                              {entry.ipAddress || 'Unknown'}
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-1 text-xs max-w-md truncate" title={entry.userAgent}>
                              <Monitor className="h-3 w-3 text-muted-foreground" />
                              {entry.userAgent || 'Unknown'}
                            </div>
                          </TableCell>
                          <TableCell>
                            <span className="text-sm text-muted-foreground">
                              {getTimeAgo(entry.loginTime)}
                            </span>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          )}
        </>
      )}

      {/* View History Dialog */}
      <Dialog open={historyDialogOpen} onOpenChange={setHistoryDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold text-[#301CA0]">
              Login History - {selectedEmployeeHistory?.name}
            </DialogTitle>
            <DialogDescription>
              {selectedEmployeeHistory?.email} • {selectedEmployeeHistory?.employeeId}
            </DialogDescription>
          </DialogHeader>
          <div className="mt-4">
            {selectedEmployeeHistory?.recentLogins && selectedEmployeeHistory.recentLogins.length > 0 ? (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Login Time</TableHead>
                    <TableHead>IP Address</TableHead>
                    <TableHead>User Agent</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {selectedEmployeeHistory.recentLogins.map((entry, index) => (
                    <TableRow key={index}>
                      <TableCell>{formatDateTime(entry.loginTime)}</TableCell>
                      <TableCell>{entry.ipAddress || 'Unknown'}</TableCell>
                      <TableCell className="max-w-md truncate" title={entry.userAgent}>
                        {entry.userAgent || 'Unknown'}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <AlertCircle className="h-8 w-8 mx-auto mb-2" />
                <p>No login history available</p>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

