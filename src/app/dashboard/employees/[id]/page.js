'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { employeeAPI, timesheetAPI, holidayAPI } from '@/lib/api';
import { showToast, getErrorMessage } from '@/lib/toast';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  ArrowLeft,
  Loader2,
  User,
  FileText,
  Calendar,
  Mail,
  Phone,
  Building2,
  UserCircle,
  Clock,
  MapPin,
  CheckCircle2,
  XCircle,
  CalendarDays,
} from 'lucide-react';
import { cn } from '@/lib/utils';

export default function EmployeeDetailPage() {
  const params = useParams();
  const router = useRouter();
  const employeeId = params.id;
  
  const [loading, setLoading] = useState(true);
  const [employee, setEmployee] = useState(null);
  const [timesheets, setTimesheets] = useState([]);
  const [holidays, setHolidays] = useState([]);
  const [activeTab, setActiveTab] = useState('details');
  const [timesheetsLoading, setTimesheetsLoading] = useState(false);
  const [holidaysLoading, setHolidaysLoading] = useState(false);

  useEffect(() => {
    if (employeeId) {
      loadEmployeeData();
    }
  }, [employeeId]);

  useEffect(() => {
    if (employee && activeTab === 'timesheets') {
      loadTimesheets();
    } else if (activeTab === 'holidays') {
      loadHolidays();
    }
  }, [activeTab, employee]);

  const loadEmployeeData = async () => {
    try {
      setLoading(true);
      const response = await employeeAPI.getById(employeeId);
      setEmployee(response);
    } catch (error) {
      console.error('Error loading employee:', error);
      showToast.error(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  const loadTimesheets = async () => {
    try {
      setTimesheetsLoading(true);
      const response = await timesheetAPI.getAll({ employeeId });
      setTimesheets(response.timesheets || []);
    } catch (error) {
      console.error('Error loading timesheets:', error);
      // Check if it's an authentication error
      if (error.response?.status === 401) {
        // Token might be expired - try to refresh auth
        const token = localStorage.getItem('token');
        if (!token) {
          showToast.error('Please log in again to view timesheets');
          router.push('/login');
          return;
        }
      } else {
        showToast.error('Failed to load timesheets. Please try again.');
      }
      setTimesheets([]);
    } finally {
      setTimesheetsLoading(false);
    }
  };

  const loadHolidays = async () => {
    try {
      setHolidaysLoading(true);
      const currentYear = new Date().getFullYear();
      const response = await holidayAPI.getAll({ year: currentYear, isActive: true });
      setHolidays(response.holidays || []);
    } catch (error) {
      console.error('Error loading holidays:', error);
      // Check if it's an authentication error
      if (error.response?.status === 401) {
        // Token might be expired - try to refresh auth
        const token = localStorage.getItem('token');
        if (!token) {
          showToast.error('Please log in again to view holidays');
          router.push('/login');
          return;
        }
      } else {
        showToast.error('Failed to load holidays. Please try again.');
      }
      setHolidays([]);
    } finally {
      setHolidaysLoading(false);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const formatDateTime = (dateString) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const formatTime = (dateString) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getStatusBadge = (status) => {
    const configs = {
      draft: { color: 'bg-gray-100 text-gray-700', icon: FileText },
      submitted: { color: 'bg-blue-100 text-blue-700', icon: Clock },
      approved: { color: 'bg-emerald-100 text-emerald-700', icon: CheckCircle2 },
      rejected: { color: 'bg-red-100 text-red-700', icon: XCircle },
    };
    const config = configs[status] || configs.draft;
    const Icon = config.icon;
    return (
      <span className={cn('inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium', config.color)}>
        <Icon className="h-3 w-3" />
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </span>
    );
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-8 w-8 animate-spin text-[#301CA0]" />
          <p className="text-sm text-muted-foreground">Loading employee data...</p>
        </div>
      </div>
    );
  }

  if (!employee) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <p className="text-muted-foreground mb-4">Employee not found</p>
          <Button onClick={() => router.push('/dashboard/employees')}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Employees
          </Button>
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
              onClick={() => router.push('/dashboard/employees')}
              className="mr-2"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back
            </Button>
            <div className="p-3 rounded-xl bg-gradient-to-br from-[#301CA0] to-[#2a1a8a] shadow-lg shadow-[#301CA0]/20">
              <User className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold bg-gradient-to-r from-[#301CA0] to-[#2a1a8a] bg-clip-text text-transparent">
                {employee.name}
              </h1>
              <p className="text-muted-foreground mt-1.5">
                {employee.employeeId} • {employee.email}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-3 mb-6">
          <TabsTrigger value="details" className="flex items-center gap-2">
            <UserCircle className="h-4 w-4" />
            Employee Details
          </TabsTrigger>
          <TabsTrigger value="timesheets" className="flex items-center gap-2">
            <FileText className="h-4 w-4" />
            Timesheets
          </TabsTrigger>
          <TabsTrigger value="holidays" className="flex items-center gap-2">
            <CalendarDays className="h-4 w-4" />
            Holidays
          </TabsTrigger>
        </TabsList>

        {/* Employee Details Tab */}
        <TabsContent value="details" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            {/* Basic Information */}
            <Card className="border-2 border-[#F1E2E2]">
              <CardHeader>
                <CardTitle>Basic Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-3">
                  <Mail className="h-5 w-5 text-muted-foreground" />
                  <div>
                    <p className="text-sm text-muted-foreground">Email</p>
                    <p className="font-medium">{employee.email}</p>
                  </div>
                </div>
                {employee.phone && (
                  <div className="flex items-center gap-3">
                    <Phone className="h-5 w-5 text-muted-foreground" />
                    <div>
                      <p className="text-sm text-muted-foreground">Phone</p>
                      <p className="font-medium">{employee.phone}</p>
                    </div>
                  </div>
                )}
                {employee.department && (
                  <div className="flex items-center gap-3">
                    <Building2 className="h-5 w-5 text-muted-foreground" />
                    <div>
                      <p className="text-sm text-muted-foreground">Department</p>
                      <p className="font-medium">{employee.department}</p>
                    </div>
                  </div>
                )}
                {employee.position && (
                  <div className="flex items-center gap-3">
                    <UserCircle className="h-5 w-5 text-muted-foreground" />
                    <div>
                      <p className="text-sm text-muted-foreground">Position</p>
                      <p className="font-medium">{employee.position}</p>
                    </div>
                  </div>
                )}
                <div className="flex items-center gap-3">
                  <User className="h-5 w-5 text-muted-foreground" />
                  <div>
                    <p className="text-sm text-muted-foreground">Role</p>
                    <p className="font-medium capitalize">{employee.role || 'employee'}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <CheckCircle2 className={cn(
                    "h-5 w-5",
                    employee.status === 'active' ? 'text-emerald-600' : 'text-red-600'
                  )} />
                  <div>
                    <p className="text-sm text-muted-foreground">Status</p>
                    <p className="font-medium capitalize">{employee.status}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Additional Information */}
            <Card className="border-2 border-[#F1E2E2]">
              <CardHeader>
                <CardTitle>Additional Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {employee.joiningDate && (
                  <div className="flex items-center gap-3">
                    <Calendar className="h-5 w-5 text-muted-foreground" />
                    <div>
                      <p className="text-sm text-muted-foreground">Joining Date</p>
                      <p className="font-medium">{formatDate(employee.joiningDate)}</p>
                    </div>
                  </div>
                )}
                {employee.employeeRecords?.address && (
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Address</p>
                    <p className="font-medium">{employee.employeeRecords.address}</p>
                  </div>
                )}
                {employee.employeeRecords?.emergencyContact && (
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Emergency Contact</p>
                    <p className="font-medium">
                      {employee.employeeRecords.emergencyContact.name} ({employee.employeeRecords.emergencyContact.relationship})
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {employee.employeeRecords.emergencyContact.phone}
                    </p>
                  </div>
                )}
                {employee.lastLogin && (
                  <div className="flex items-center gap-3">
                    <Clock className="h-5 w-5 text-muted-foreground" />
                    <div>
                      <p className="text-sm text-muted-foreground">Last Login</p>
                      <p className="font-medium">{formatDateTime(employee.lastLogin.loginTime)}</p>
                      {employee.lastLogin.ipAddress && (
                        <div className="flex items-center gap-1 text-xs text-muted-foreground mt-1">
                          <MapPin className="h-3 w-3" />
                          {employee.lastLogin.ipAddress}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Timesheets Tab */}
        <TabsContent value="timesheets" className="space-y-4">
          {timesheetsLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-6 w-6 animate-spin text-[#301CA0]" />
            </div>
          ) : (
          <Card className="border-2 border-[#F1E2E2] shadow-lg">
            <CardHeader className="bg-gradient-to-r from-[#301CA0]/5 to-[#F1E2E2]/20 border-b border-[#F1E2E2]">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Timesheets</CardTitle>
                  <CardDescription>
                    {timesheets.length} timesheet{timesheets.length !== 1 ? 's' : ''} found
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow className="bg-[#F1E2E2]/30">
                    <TableHead className="font-semibold">Date</TableHead>
                    <TableHead className="font-semibold">Start Time</TableHead>
                    <TableHead className="font-semibold">End Time</TableHead>
                    <TableHead className="font-semibold">Break</TableHead>
                    <TableHead className="font-semibold">Total Hours</TableHead>
                    <TableHead className="font-semibold">Project</TableHead>
                    <TableHead className="font-semibold">Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {timesheets.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-12">
                        <div className="flex flex-col items-center gap-2">
                          <FileText className="h-8 w-8 text-muted-foreground" />
                          <p className="text-muted-foreground">No timesheets found</p>
                        </div>
                      </TableCell>
                    </TableRow>
                  ) : (
                    timesheets.map((ts) => (
                      <TableRow key={ts._id} className="hover:bg-[#F1E2E2]/20">
                        <TableCell>{formatDate(ts.date)}</TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1">
                            <Clock className="h-3 w-3 text-muted-foreground" />
                            {formatTime(ts.startTime)}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1">
                            <Clock className="h-3 w-3 text-muted-foreground" />
                            {formatTime(ts.endTime)}
                          </div>
                        </TableCell>
                        <TableCell>{ts.breakDuration || 0} min</TableCell>
                        <TableCell>
                          <span className="font-semibold text-[#301CA0]">
                            {parseFloat(ts.totalHours || 0).toFixed(1)}h
                          </span>
                        </TableCell>
                        <TableCell>
                          <span className="text-sm">{ts.project || '-'}</span>
                        </TableCell>
                        <TableCell>{getStatusBadge(ts.status)}</TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
          )}
        </TabsContent>

        {/* Holidays Tab */}
        <TabsContent value="holidays" className="space-y-4">
          {holidaysLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-6 w-6 animate-spin text-[#301CA0]" />
            </div>
          ) : (
          <Card className="border-2 border-[#F1E2E2] shadow-lg">
            <CardHeader className="bg-gradient-to-r from-[#301CA0]/5 to-[#F1E2E2]/20 border-b border-[#F1E2E2]">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Holidays ({new Date().getFullYear()})</CardTitle>
                  <CardDescription>
                    {holidays.length} holiday{holidays.length !== 1 ? 's' : ''} found
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow className="bg-[#F1E2E2]/30">
                    <TableHead className="font-semibold">Date</TableHead>
                    <TableHead className="font-semibold">Name</TableHead>
                    <TableHead className="font-semibold">Type</TableHead>
                    <TableHead className="font-semibold">Description</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {holidays.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={4} className="text-center py-12">
                        <div className="flex flex-col items-center gap-2">
                          <CalendarDays className="h-8 w-8 text-muted-foreground" />
                          <p className="text-muted-foreground">No holidays found</p>
                        </div>
                      </TableCell>
                    </TableRow>
                  ) : (
                    holidays.map((holiday) => (
                      <TableRow key={holiday._id} className="hover:bg-[#F1E2E2]/20">
                        <TableCell>
                          <div className="flex items-center gap-1">
                            <Calendar className="h-3 w-3 text-muted-foreground" />
                            {formatDate(holiday.date)}
                          </div>
                        </TableCell>
                        <TableCell>
                          <span className="font-medium">{holiday.name}</span>
                        </TableCell>
                        <TableCell>
                          <span className="text-sm capitalize">{holiday.type || 'national'}</span>
                        </TableCell>
                        <TableCell>
                          <span className="text-sm text-muted-foreground">
                            {holiday.description || '-'}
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
        </TabsContent>
      </Tabs>
    </div>
  );
}

