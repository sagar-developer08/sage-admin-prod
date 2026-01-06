'use client';

import { useState, useEffect } from 'react';
import { useEmployeeAuth } from '@/contexts/EmployeeAuthContext';
import { useRouter } from 'next/navigation';
import { timesheetAPI } from '@/lib/api';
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
  FileText,
  Loader2,
  Search,
  Filter,
  CheckCircle2,
  XCircle,
  Clock,
  Calendar,
  Plus,
  Edit,
  Trash2,
  Send,
  AlertCircle,
} from 'lucide-react';
import { cn } from '@/lib/utils';

export default function EmployeeTimesheetsPage() {
  const { employee } = useEmployeeAuth();
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [timesheets, setTimesheets] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingTimesheet, setEditingTimesheet] = useState(null);
  const [formData, setFormData] = useState({
    date: '',
    startTime: '',
    endTime: '',
    breakDuration: 0,
    description: '',
    project: '',
  });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!employee) {
      router.push('/employee/login');
      return;
    }
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [employee, startDate, endDate, statusFilter]);

  const loadData = async () => {
    try {
      setLoading(true);
      const params = {};
      if (startDate) params.startDate = startDate;
      if (endDate) params.endDate = endDate;
      if (statusFilter !== 'all') params.status = statusFilter;

      const res = await timesheetAPI.getAll(params);
      const records = res.timesheets || res || [];
      setTimesheets(records);
    } catch (error) {
      console.error('Error loading timesheets:', error);
      setTimesheets([]);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenDialog = (timesheet = null) => {
    if (timesheet) {
      setEditingTimesheet(timesheet);
      const date = new Date(timesheet.date);
      const start = new Date(timesheet.startTime);
      const end = new Date(timesheet.endTime);
      
      setFormData({
        date: date.toISOString().split('T')[0],
        startTime: start.toTimeString().slice(0, 5),
        endTime: end.toTimeString().slice(0, 5),
        breakDuration: timesheet.breakDuration || 0,
        description: timesheet.description || '',
        project: timesheet.project || '',
      });
    } else {
      setEditingTimesheet(null);
      setFormData({
        date: new Date().toISOString().split('T')[0],
        startTime: '09:00',
        endTime: '18:00',
        breakDuration: 60,
        description: '',
        project: '',
      });
    }
    setDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setDialogOpen(false);
    setEditingTimesheet(null);
    setFormData({
      date: '',
      startTime: '',
      endTime: '',
      breakDuration: 0,
      description: '',
      project: '',
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.date || !formData.startTime || !formData.endTime) {
      showToast.error('Please fill in all required fields');
      return;
    }

    try {
      setSubmitting(true);
      
      // Combine date with time
      const startDateTime = new Date(`${formData.date}T${formData.startTime}`);
      const endDateTime = new Date(`${formData.date}T${formData.endTime}`);

      if (endDateTime <= startDateTime) {
        showToast.error('End time must be after start time');
        setSubmitting(false);
        return;
      }

      const data = {
        date: formData.date,
        startTime: startDateTime.toISOString(),
        endTime: endDateTime.toISOString(),
        breakDuration: parseInt(formData.breakDuration) || 0,
        description: formData.description,
        project: formData.project,
      };

      if (editingTimesheet) {
        await timesheetAPI.update(editingTimesheet._id, data);
      } else {
        await timesheetAPI.create(data);
      }

      handleCloseDialog();
      showToast.success(editingTimesheet ? 'Timesheet updated successfully' : 'Timesheet created successfully');
      loadData();
    } catch (error) {
      console.error('Error saving timesheet:', error);
      const errorMessage = getErrorMessage(error);
      showToast.error(`Error saving timesheet: ${errorMessage}`);
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmitForApproval = async (id) => {
    if (window.confirm('Are you sure you want to submit this timesheet for approval?')) {
      try {
        await timesheetAPI.submit(id);
        showToast.success('Timesheet submitted for approval');
        loadData();
      } catch (error) {
        console.error('Error submitting timesheet:', error);
        const errorMessage = getErrorMessage(error);
        showToast.error(`Error submitting timesheet: ${errorMessage}`);
      }
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this timesheet?')) {
      try {
        await timesheetAPI.delete(id);
        showToast.success('Timesheet deleted successfully');
        loadData();
      } catch (error) {
        console.error('Error deleting timesheet:', error);
        const errorMessage = getErrorMessage(error);
        showToast.error(`Error deleting timesheet: ${errorMessage}`);
      }
    }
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

  const filtered = timesheets.filter((ts) => {
    if (!searchTerm) return true;
    const s = searchTerm.toLowerCase();
    return (
      (ts.project || '').toLowerCase().includes(s) ||
      (ts.description || '').toLowerCase().includes(s)
    );
  });

  const stats = {
    total: timesheets.length,
    draft: timesheets.filter((ts) => ts.status === 'draft').length,
    submitted: timesheets.filter((ts) => ts.status === 'submitted').length,
    approved: timesheets.filter((ts) => ts.status === 'approved').length,
    totalHours: timesheets.reduce((sum, ts) => sum + parseFloat(ts.totalHours || 0), 0).toFixed(1),
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-8 w-8 animate-spin text-[#301CA0]" />
          <p className="text-sm text-muted-foreground">Loading your timesheets...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4 animate-fade-in">
      <div className="flex items-center justify-between pb-6 border-b border-[#F1E2E2]">
        <div className="space-y-1">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-xl bg-gradient-to-br from-[#301CA0] to-[#2a1a8a] shadow-lg shadow-[#301CA0]/20">
              <FileText className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold bg-gradient-to-r from-[#301CA0] to-[#2a1a8a] bg-clip-text text-transparent">
                My Timesheets
              </h1>
              <p className="text-muted-foreground mt-1.5">Manage your timesheet entries</p>
            </div>
          </div>
        </div>
        <Button
          onClick={() => handleOpenDialog()}
          className="bg-[#301CA0] hover:bg-[#2a1a8a] text-white"
        >
          <Plus className="h-4 w-4 mr-2" />
          Add Timesheet
        </Button>
      </div>

      <div className="grid gap-4 grid-cols-2 md:grid-cols-5">
        <Card className="border-2 border-[#F1E2E2] hover:shadow-lg transition-shadow">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-xl font-bold text-[#301CA0]">{stats.total}</div>
          </CardContent>
        </Card>
        <Card className="border-2 border-[#F1E2E2] hover:shadow-lg transition-shadow">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">Draft</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-xl font-bold text-gray-600">{stats.draft}</div>
          </CardContent>
        </Card>
        <Card className="border-2 border-[#F1E2E2] hover:shadow-lg transition-shadow">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">Submitted</CardTitle>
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

      <Card className="border-2 border-[#F1E2E2]">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="h-5 w-5 text-[#301CA0]" />
            Filters
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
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
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="flex h-9 w-full rounded-md border border-[#F1E2E2] bg-transparent px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#301CA0]"
              >
                <option value="all">All Status</option>
                <option value="draft">Draft</option>
                <option value="submitted">Submitted</option>
                <option value="approved">Approved</option>
                <option value="rejected">Rejected</option>
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="border-2 border-[#F1E2E2] shadow-lg">
        <CardHeader className="bg-gradient-to-r from-[#301CA0]/5 to-[#F1E2E2]/20 border-b border-[#F1E2E2]">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>My Timesheets</CardTitle>
              <CardDescription>
                {filtered.length} timesheet{filtered.length !== 1 ? 's' : ''} found
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="bg-[#F1E2E2]/30">
                <TableHead className="font-semibold w-[12%]">Date</TableHead>
                <TableHead className="font-semibold w-[10%]">Start Time</TableHead>
                <TableHead className="font-semibold w-[10%]">End Time</TableHead>
                <TableHead className="font-semibold w-[8%]">Break</TableHead>
                <TableHead className="font-semibold w-[10%]">Total Hours</TableHead>
                <TableHead className="font-semibold w-[15%]">Project</TableHead>
                <TableHead className="font-semibold w-[10%]">Status</TableHead>
                <TableHead className="font-semibold w-[25%] text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} className="text-center py-12">
                    <div className="flex flex-col items-center gap-2">
                      <FileText className="h-8 w-8 text-muted-foreground" />
                      <p className="text-muted-foreground">No timesheets found</p>
                      <Button
                        onClick={() => handleOpenDialog()}
                        variant="outline"
                        className="mt-2"
                      >
                        <Plus className="h-4 w-4 mr-2" />
                        Add Your First Timesheet
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ) : (
                filtered.map((ts) => (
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
                    <TableCell>
                      <div className="flex items-center justify-end gap-2">
                        {(ts.status === 'draft' || ts.status === 'rejected') && (
                          <>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleOpenDialog(ts)}
                              className="h-7 px-2 text-xs"
                            >
                              <Edit className="h-3 w-3 mr-1" />
                              Edit
                            </Button>
                            <Button
                              size="sm"
                              onClick={() => handleSubmitForApproval(ts._id)}
                              className="bg-blue-600 hover:bg-blue-700 text-white h-7 px-2 text-xs"
                            >
                              <Send className="h-3 w-3 mr-1" />
                              Submit
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleDelete(ts._id)}
                              className="border-red-200 hover:border-red-400 hover:text-red-600 hover:bg-red-50 h-7 px-2 text-xs"
                            >
                              <Trash2 className="h-3 w-3" />
                            </Button>
                          </>
                        )}
                        {ts.status === 'rejected' && ts.rejectionReason && (
                          <span className="text-xs text-red-600" title={ts.rejectionReason}>
                            <AlertCircle className="h-3 w-3 inline mr-1" />
                            Rejected
                          </span>
                        )}
                        {ts.status === 'approved' && (
                          <span className="text-xs text-emerald-600">
                            <CheckCircle2 className="h-3 w-3 inline mr-1" />
                            Approved
                          </span>
                        )}
                        {ts.status === 'submitted' && (
                          <span className="text-xs text-blue-600">
                            <Clock className="h-3 w-3 inline mr-1" />
                            Pending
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

      {/* Add/Edit Timesheet Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold text-[#301CA0]">
              {editingTimesheet ? 'Edit Timesheet' : 'Add New Timesheet'}
            </DialogTitle>
            <DialogDescription>
              {editingTimesheet
                ? 'Update your timesheet entry details'
                : 'Fill in the details for your timesheet entry'}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4 mt-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="date">Date *</Label>
                <Input
                  id="date"
                  type="date"
                  value={formData.date}
                  onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                  required
                  className="border-[#F1E2E2] focus:border-[#301CA0]"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="project">Project</Label>
                <Input
                  id="project"
                  type="text"
                  value={formData.project}
                  onChange={(e) => setFormData({ ...formData, project: e.target.value })}
                  placeholder="Project name"
                  className="border-[#F1E2E2] focus:border-[#301CA0]"
                />
              </div>
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="startTime">Start Time *</Label>
                <Input
                  id="startTime"
                  type="time"
                  value={formData.startTime}
                  onChange={(e) => setFormData({ ...formData, startTime: e.target.value })}
                  required
                  className="border-[#F1E2E2] focus:border-[#301CA0]"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="endTime">End Time *</Label>
                <Input
                  id="endTime"
                  type="time"
                  value={formData.endTime}
                  onChange={(e) => setFormData({ ...formData, endTime: e.target.value })}
                  required
                  className="border-[#F1E2E2] focus:border-[#301CA0]"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="breakDuration">Break (minutes)</Label>
                <Input
                  id="breakDuration"
                  type="number"
                  min="0"
                  value={formData.breakDuration}
                  onChange={(e) => setFormData({ ...formData, breakDuration: e.target.value })}
                  className="border-[#F1E2E2] focus:border-[#301CA0]"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Describe the work done..."
                rows={4}
                className="border-[#F1E2E2] focus:border-[#301CA0]"
              />
            </div>
            <div className="flex justify-end gap-3 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={handleCloseDialog}
                disabled={submitting}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={submitting}
                className="bg-[#301CA0] hover:bg-[#2a1a8a] text-white"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    {editingTimesheet ? 'Update' : 'Create'} Timesheet
                  </>
                )}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

