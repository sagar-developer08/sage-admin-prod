'use client';

import { useState, useEffect } from 'react';
import { timesheetAPI, employeeAPI } from '@/lib/api';
import { showToast, getErrorMessage } from '@/lib/toast';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  FileText,
  Loader2,
  Search,
  Filter,
  CheckCircle2,
  XCircle,
  Clock,
  Calendar,
  User,
  AlertCircle,
  Download,
} from 'lucide-react';
import { cn } from '@/lib/utils';

export default function TimesheetsPage() {
  const [loading, setLoading] = useState(true);
  const [timesheets, setTimesheets] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('submitted');
  const [employeeFilter, setEmployeeFilter] = useState('all');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [selectedTimesheet, setSelectedTimesheet] = useState(null);
  const [rejectDialogOpen, setRejectDialogOpen] = useState(false);
  const [rejectionReason, setRejectionReason] = useState('');

  useEffect(() => {
    loadData();
  }, [statusFilter, employeeFilter, startDate, endDate]);

  const loadData = async () => {
    try {
      setLoading(true);
      const params = {};
      if (statusFilter !== 'all') params.status = statusFilter;
      if (employeeFilter !== 'all') params.employeeId = employeeFilter;
      if (startDate) params.startDate = startDate;
      if (endDate) params.endDate = endDate;

      const [timesheetsRes, employeesRes] = await Promise.all([
        timesheetAPI.getReports(params).catch(() => ({ timesheets: [] })),
        employeeAPI.getAll().catch(() => ({ employees: [] })),
      ]);

      setTimesheets(timesheetsRes.timesheets || []);
      setEmployees(employeesRes.employees || []);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (id) => {
    if (window.confirm('Are you sure you want to approve this timesheet?')) {
      try {
        await timesheetAPI.approve(id);
        showToast.success('Timesheet approved successfully');
        loadData();
      } catch (error) {
        console.error('Error approving timesheet:', error);
        const errorMessage = getErrorMessage(error);
        showToast.error(`Error approving timesheet: ${errorMessage}`);
      }
    }
  };

  const handleReject = async () => {
    if (!selectedTimesheet) return;
    if (!rejectionReason.trim()) {
      showToast.warning('Please provide a reason for rejection');
      return;
    }
    try {
      await timesheetAPI.reject(selectedTimesheet._id, rejectionReason);
      setRejectDialogOpen(false);
      setSelectedTimesheet(null);
      setRejectionReason('');
      showToast.success('Timesheet rejected');
      loadData();
    } catch (error) {
      console.error('Error rejecting timesheet:', error);
      const errorMessage = getErrorMessage(error);
      showToast.error(`Error rejecting timesheet: ${errorMessage}`);
    }
  };

  const getStatusBadge = (status) => {
    const configs = {
      draft: { color: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400', icon: FileText },
      submitted: { color: 'bg-blue-100 text-blue-700 dark:bg-blue-950/30 dark:text-blue-400', icon: Clock },
      approved: { color: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400', icon: CheckCircle2 },
      rejected: { color: 'bg-red-100 text-red-700 dark:bg-red-950/30 dark:text-red-400', icon: XCircle },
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

  const formatTime = (dateString) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleTimeString('en-US', {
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

  const filteredTimesheets = timesheets.filter((ts) => {
    if (!searchTerm) return true;
    const search = searchTerm.toLowerCase();
    return (
      ts.employee?.name?.toLowerCase().includes(search) ||
      ts.employee?.email?.toLowerCase().includes(search) ||
      ts.project?.toLowerCase().includes(search)
    );
  });

  const stats = {
    total: timesheets.length,
    submitted: timesheets.filter((ts) => ts.status === 'submitted').length,
    approved: timesheets.filter((ts) => ts.status === 'approved').length,
    totalHours: timesheets.reduce((sum, ts) => sum + parseFloat(ts.totalHours || 0), 0).toFixed(1),
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-8 w-8 animate-spin text-[#301CA0]" />
          <p className="text-sm text-muted-foreground">Loading timesheets...</p>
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
            <div className="p-3 rounded-xl bg-gradient-to-br from-[#301CA0] to-[#2a1a8a] shadow-lg shadow-[#301CA0]/20">
              <FileText className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold bg-gradient-to-r from-[#301CA0] to-[#2a1a8a] bg-clip-text text-transparent">
                Timesheets
              </h1>
              <p className="text-muted-foreground mt-1.5">
                Review and approve employee timesheet submissions
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 grid-cols-2 md:grid-cols-4">
        <Card className="border-2 border-[#F1E2E2] hover:shadow-lg transition-shadow">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Timesheets</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-xl font-bold text-[#301CA0]">{stats.total}</div>
          </CardContent>
        </Card>
        <Card className="border-2 border-[#F1E2E2] hover:shadow-lg transition-shadow">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">Pending Approval</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-xl font-bold text-blue-600">{stats.submitted}</div>
          </CardContent>
        </Card>
        <Card className="border-2 border-[#F1E2E2] hover:shadow-lg transition-shadow">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">Approved</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-xl font-bold text-emerald-600">{stats.approved}</div>
          </CardContent>
        </Card>
        <Card className="border-2 border-[#F1E2E2] hover:shadow-lg transition-shadow">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Hours</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-xl font-bold text-[#301CA0]">{stats.totalHours}h</div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card className="border-2 border-[#F1E2E2]">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="h-5 w-5 text-[#301CA0]" />
            Filters
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            <div className="space-y-2">
              <Label className="text-xs font-medium">Search</Label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                <Input
                  placeholder="Search timesheets..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 border-[#F1E2E2] focus:border-[#301CA0]"
                />
              </div>
            </div>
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
            <div className="space-y-2">
              <Label className="text-xs font-medium">Status</Label>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-full border-[#F1E2E2] focus:border-[#301CA0]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="draft">Draft</SelectItem>
                  <SelectItem value="submitted">Submitted</SelectItem>
                  <SelectItem value="approved">Approved</SelectItem>
                  <SelectItem value="rejected">Rejected</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label className="text-xs font-medium">Employee</Label>
              <Select value={employeeFilter} onValueChange={setEmployeeFilter}>
                <SelectTrigger className="w-full border-[#F1E2E2] focus:border-[#301CA0]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Employees</SelectItem>
                  {employees.map((emp) => (
                    <SelectItem key={emp._id} value={emp._id}>
                      {emp.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Timesheets Table */}
      <Card className="border-2 border-[#F1E2E2] shadow-lg">
        <CardHeader className="bg-gradient-to-r from-[#301CA0]/5 to-[#F1E2E2]/20 border-b border-[#F1E2E2]">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Timesheet Submissions</CardTitle>
              <CardDescription>
                {filteredTimesheets.length} timesheet{filteredTimesheets.length !== 1 ? 's' : ''} found
              </CardDescription>
            </div>
            <Button variant="outline" size="sm" className="border-[#F1E2E2]">
              <Download className="h-4 w-4 mr-2" />
              Export
            </Button>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="bg-[#F1E2E2]/30">
                <TableHead className="font-semibold w-[12%]">Employee</TableHead>
                <TableHead className="font-semibold w-[10%]">Date</TableHead>
                <TableHead className="font-semibold w-[10%]">Start Time</TableHead>
                <TableHead className="font-semibold w-[10%]">End Time</TableHead>
                <TableHead className="font-semibold w-[8%]">Break</TableHead>
                <TableHead className="font-semibold w-[10%]">Total Hours</TableHead>
                <TableHead className="font-semibold w-[12%]">Project</TableHead>
                <TableHead className="font-semibold w-[10%]">Status</TableHead>
                <TableHead className="font-semibold w-[18%] text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredTimesheets.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={9} className="text-center py-12">
                    <div className="flex flex-col items-center gap-2">
                      <FileText className="h-8 w-8 text-muted-foreground" />
                      <p className="text-muted-foreground">No timesheets found</p>
                    </div>
                  </TableCell>
                </TableRow>
              ) : (
                filteredTimesheets.map((ts) => (
                  <TableRow key={ts._id} className="hover:bg-[#F1E2E2]/20">
                    <TableCell>
                      <div>
                        <div className="font-medium">{ts.employee?.name || 'N/A'}</div>
                        <div className="text-xs text-muted-foreground">
                          {ts.employee?.employeeId || 'N/A'}
                        </div>
                      </div>
                    </TableCell>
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
                    <TableCell>
                      <div className="flex items-center justify-end gap-2">
                        {ts.status === 'submitted' && (
                          <>
                            <Button
                              size="sm"
                              onClick={() => handleApprove(ts._id)}
                              className="bg-emerald-600 hover:bg-emerald-700 text-white h-7 px-2 text-xs"
                            >
                              <CheckCircle2 className="h-3 w-3 mr-1" />
                              Approve
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => {
                                setSelectedTimesheet(ts);
                                setRejectDialogOpen(true);
                              }}
                              className="border-red-200 hover:border-red-400 hover:text-red-600 hover:bg-red-50 h-7 px-2 text-xs"
                            >
                              <XCircle className="h-3 w-3 mr-1" />
                              Reject
                            </Button>
                          </>
                        )}
                        {ts.status === 'approved' && ts.approvedBy && (
                          <span className="text-xs text-muted-foreground">
                            Approved by {ts.approvedBy?.email || 'Admin'}
                          </span>
                        )}
                        {ts.status === 'rejected' && ts.rejectionReason && (
                          <span className="text-xs text-red-600" title={ts.rejectionReason}>
                            Rejected
                          </span>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Reject Dialog */}
      <Dialog open={rejectDialogOpen} onOpenChange={setRejectDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="text-xl font-bold text-red-600">Reject Timesheet</DialogTitle>
            <DialogDescription>
              Please provide a reason for rejecting this timesheet
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 mt-4">
            <div className="space-y-2">
              <Label>Rejection Reason *</Label>
              <Textarea
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                placeholder="Enter reason for rejection..."
                rows={4}
                className="border-[#F1E2E2] focus:border-red-500 focus:ring-red-500/20"
                required
              />
            </div>
            <div className="flex justify-end gap-3">
              <Button
                variant="outline"
                onClick={() => {
                  setRejectDialogOpen(false);
                  setRejectionReason('');
                  setSelectedTimesheet(null);
                }}
              >
                Cancel
              </Button>
              <Button
                onClick={handleReject}
                className="bg-red-600 hover:bg-red-700 text-white"
              >
                Reject Timesheet
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
