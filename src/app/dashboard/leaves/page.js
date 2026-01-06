'use client';

import { useState, useEffect } from 'react';
import { leaveAPI, employeeAPI } from '@/lib/api';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Calendar,
  Loader2,
  Plus,
  CheckCircle2,
  XCircle,
  Clock,
  User,
  FileText,
} from 'lucide-react';
import { cn } from '@/lib/utils';

export default function LeavesPage() {
  const [loading, setLoading] = useState(true);
  const [leaves, setLeaves] = useState([]);
  const [leaveBalances, setLeaveBalances] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [isApplyDialogOpen, setIsApplyDialogOpen] = useState(false);
  const [isAllocateDialogOpen, setIsAllocateDialogOpen] = useState(false);
  const [selectedLeave, setSelectedLeave] = useState(null);
  const [viewMode, setViewMode] = useState('all'); // all, pending, my-leaves, team-pending
  const [formData, setFormData] = useState({
    leaveType: 'vacation',
    startDate: '',
    endDate: '',
    reason: '',
    halfDay: false,
    halfDayType: 'first-half',
  });
  const [allocateFormData, setAllocateFormData] = useState({
    employeeId: '',
    leaveType: 'vacation',
    totalAllocated: '',
    year: new Date().getFullYear(),
  });

  useEffect(() => {
    loadData();
  }, [viewMode]);

  const loadData = async () => {
    try {
      setLoading(true);
      if (viewMode === 'my-leaves') {
        const res = await leaveAPI.getMyLeaves();
        setLeaves(res.leaves || []);
      } else if (viewMode === 'team-pending') {
        const res = await leaveAPI.getTeamPending();
        setLeaves(res.leaves || []);
      } else {
        const res = await leaveAPI.getAll();
        setLeaves(res.leaves || []);
      }

      // Load leave balances for allocation (only when running as an employee)
      try {
        if (typeof window !== 'undefined' && localStorage.getItem('employeeToken')) {
          const balanceRes = await leaveAPI.getMyBalance();
          setLeaveBalances(balanceRes.balances || []);
        } else {
          setLeaveBalances([]);
        }
      } catch (e) {
        // Not an employee or error fetching balances - safe to skip
        setLeaveBalances([]);
      }

      // Load employees for allocation
      try {
        const empRes = await employeeAPI.getAll();
        setEmployees(empRes.employees || []);
      } catch (e) {
        console.error('Error loading employees:', e);
      }
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleApplyLeave = async (e) => {
    e.preventDefault();
    try {
      await leaveAPI.apply(formData);
      setIsApplyDialogOpen(false);
      resetForm();
      loadData();
      alert('Leave request submitted successfully!');
    } catch (error) {
      console.error('Error applying for leave:', error);
      alert('Error applying for leave: ' + (error.response?.data?.message || error.message));
    }
  };

  const handleApprove = async (id) => {
    try {
      await leaveAPI.approve(id, '');
      loadData();
      alert('Leave approved successfully!');
    } catch (error) {
      console.error('Error approving leave:', error);
      alert('Error approving leave');
    }
  };

  const handleReject = async (id) => {
    const reason = prompt('Enter rejection reason:');
    if (!reason) return;
    try {
      await leaveAPI.reject(id, reason);
      loadData();
      alert('Leave rejected');
    } catch (error) {
      console.error('Error rejecting leave:', error);
      alert('Error rejecting leave');
    }
  };

  const handleAllocateBalance = async (e) => {
    e.preventDefault();
    try {
      await leaveAPI.allocateBalance(allocateFormData);
      setIsAllocateDialogOpen(false);
      setAllocateFormData({
        employeeId: '',
        leaveType: 'vacation',
        totalAllocated: '',
        year: new Date().getFullYear(),
      });
      loadData();
      alert('Leave balance allocated successfully!');
    } catch (error) {
      console.error('Error allocating balance:', error);
      alert('Error allocating balance: ' + (error.response?.data?.message || error.message));
    }
  };

  const resetForm = () => {
    setFormData({
      leaveType: 'vacation',
      startDate: '',
      endDate: '',
      reason: '',
      halfDay: false,
      halfDayType: 'first-half',
    });
  };

  const getStatusBadge = (status) => {
    const configs = {
      pending: 'bg-yellow-100 text-yellow-700',
      approved: 'bg-emerald-100 text-emerald-700',
      rejected: 'bg-red-100 text-red-700',
      cancelled: 'bg-gray-100 text-gray-700',
    };
    return (
      <span className={cn('px-2 py-1 rounded-full text-xs font-medium', configs[status] || configs.pending)}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </span>
    );
  };

  const calculateDays = () => {
    if (!formData.startDate || !formData.endDate) return 0;
    const start = new Date(formData.startDate);
    const end = new Date(formData.endDate);
    const diffTime = Math.abs(end - start);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
    return formData.halfDay ? diffDays - 0.5 : diffDays;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-8 w-8 animate-spin text-[#301CA0]" />
          <p className="text-sm text-muted-foreground">Loading leaves...</p>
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
              <Calendar className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold bg-gradient-to-r from-[#301CA0] to-[#2a1a8a] bg-clip-text text-transparent">
                Leave Management
              </h1>
              <p className="text-muted-foreground mt-1.5">
                Manage leave requests and approvals
              </p>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Select value={viewMode} onValueChange={setViewMode}>
            <SelectTrigger className="w-48 border-[#F1E2E2] focus:border-[#301CA0]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Leaves</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="my-leaves">My Leaves</SelectItem>
              <SelectItem value="team-pending">Team Pending</SelectItem>
            </SelectContent>
          </Select>
          <Dialog open={isApplyDialogOpen} onOpenChange={setIsApplyDialogOpen}>
            <DialogTrigger asChild>
              <Button
                onClick={() => {
                  resetForm();
                  setIsApplyDialogOpen(true);
                }}
                className="bg-gradient-to-r from-[#301CA0] to-[#2a1a8a] hover:from-[#2a1a8a] hover:to-[#301CA0] text-white shadow-lg shadow-[#301CA0]/20"
              >
                <Plus className="h-4 w-4 mr-2" />
                Apply for Leave
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle className="text-xl font-bold text-[#301CA0]">
                  Apply for Leave
                </DialogTitle>
              </DialogHeader>
              <form onSubmit={handleApplyLeave} className="space-y-4 mt-4">
                <div className="space-y-2">
                  <Label>Leave Type *</Label>
                  <Select
                    value={formData.leaveType}
                    onValueChange={(value) => setFormData({ ...formData, leaveType: value })}
                    required
                  >
                    <SelectTrigger className="w-full border-[#F1E2E2] focus:border-[#301CA0]">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="vacation">Vacation</SelectItem>
                      <SelectItem value="sick">Sick Leave</SelectItem>
                      <SelectItem value="personal">Personal</SelectItem>
                      <SelectItem value="maternity">Maternity</SelectItem>
                      <SelectItem value="paternity">Paternity</SelectItem>
                      <SelectItem value="unpaid">Unpaid</SelectItem>
                      <SelectItem value="other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Start Date *</Label>
                    <Input
                      type="date"
                      value={formData.startDate}
                      onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                      required
                      className="border-[#F1E2E2] focus:border-[#301CA0]"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>End Date *</Label>
                    <Input
                      type="date"
                      value={formData.endDate}
                      onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                      required
                      className="border-[#F1E2E2] focus:border-[#301CA0]"
                    />
                  </div>
                </div>
                {formData.startDate && formData.endDate && (
                  <div className="p-3 bg-[#F1E2E2]/30 rounded-lg">
                    <p className="text-sm text-muted-foreground">
                      Total Days: <span className="font-semibold text-[#301CA0]">{calculateDays()}</span>
                    </p>
                  </div>
                )}
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="halfDay"
                    checked={formData.halfDay}
                    onChange={(e) => setFormData({ ...formData, halfDay: e.target.checked })}
                    className="w-4 h-4 text-[#301CA0] border-[#F1E2E2] rounded focus:ring-[#301CA0]"
                  />
                  <Label htmlFor="halfDay" className="cursor-pointer">
                    Half Day Leave
                  </Label>
                </div>
                {formData.halfDay && (
                  <div className="space-y-2">
                    <Label>Half Day Type</Label>
                    <Select
                      value={formData.halfDayType}
                      onValueChange={(value) => setFormData({ ...formData, halfDayType: value })}
                    >
                      <SelectTrigger className="w-full border-[#F1E2E2] focus:border-[#301CA0]">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="first-half">First Half</SelectItem>
                        <SelectItem value="second-half">Second Half</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                )}
                <div className="space-y-2">
                  <Label>Reason *</Label>
                  <Textarea
                    value={formData.reason}
                    onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                    required
                    placeholder="Enter reason for leave..."
                    rows={4}
                    className="border-[#F1E2E2] focus:border-[#301CA0]"
                  />
                </div>
                <div className="flex justify-end gap-3 pt-4">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setIsApplyDialogOpen(false);
                      resetForm();
                    }}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    className="bg-gradient-to-r from-[#301CA0] to-[#2a1a8a] hover:from-[#2a1a8a] hover:to-[#301CA0] text-white"
                  >
                    Submit Leave Request
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
          <Dialog open={isAllocateDialogOpen} onOpenChange={setIsAllocateDialogOpen}>
            <DialogTrigger asChild>
              <Button
                variant="outline"
                onClick={() => setIsAllocateDialogOpen(true)}
                className="border-[#F1E2E2] hover:border-[#301CA0]"
              >
                <Plus className="h-4 w-4 mr-2" />
                Allocate Leave Balance
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Allocate Leave Balance</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleAllocateBalance} className="space-y-4 mt-4">
                <div className="space-y-2">
                  <Label>Employee *</Label>
                  <Select
                    value={allocateFormData.employeeId}
                    onValueChange={(value) => setAllocateFormData({ ...allocateFormData, employeeId: value })}
                    required
                  >
                    <SelectTrigger className="w-full border-[#F1E2E2] focus:border-[#301CA0]">
                      <SelectValue placeholder="Select employee" />
                    </SelectTrigger>
                    <SelectContent>
                      {employees.map((emp) => (
                        <SelectItem key={emp._id} value={emp._id}>
                          {emp.name} ({emp.employeeId})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Leave Type *</Label>
                    <Select
                      value={allocateFormData.leaveType}
                      onValueChange={(value) => setAllocateFormData({ ...allocateFormData, leaveType: value })}
                      required
                    >
                      <SelectTrigger className="w-full border-[#F1E2E2] focus:border-[#301CA0]">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="vacation">Vacation</SelectItem>
                        <SelectItem value="sick">Sick Leave</SelectItem>
                        <SelectItem value="personal">Personal</SelectItem>
                        <SelectItem value="maternity">Maternity</SelectItem>
                        <SelectItem value="paternity">Paternity</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Total Days *</Label>
                    <Input
                      type="number"
                      value={allocateFormData.totalAllocated}
                      onChange={(e) => setAllocateFormData({ ...allocateFormData, totalAllocated: e.target.value })}
                      required
                      min="0"
                      className="border-[#F1E2E2] focus:border-[#301CA0]"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Year</Label>
                  <Input
                    type="number"
                    value={allocateFormData.year}
                    onChange={(e) => setAllocateFormData({ ...allocateFormData, year: parseInt(e.target.value) })}
                    className="border-[#F1E2E2] focus:border-[#301CA0]"
                  />
                </div>
                <div className="flex justify-end gap-3 pt-4">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setIsAllocateDialogOpen(false)}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    className="bg-gradient-to-r from-[#301CA0] to-[#2a1a8a] hover:from-[#2a1a8a] hover:to-[#301CA0] text-white"
                  >
                    Allocate
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Leave Balance Cards */}
      {leaveBalances.length > 0 && (
        <div className="grid gap-4 md:grid-cols-3">
          {leaveBalances.map((balance) => (
            <Card key={balance._id} className="border-2 border-[#F1E2E2]">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-muted-foreground capitalize">
                  {balance.leaveType} Leave
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Total:</span>
                    <span className="font-semibold">{balance.totalAllocated}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Used:</span>
                    <span className="font-semibold text-red-600">{balance.used}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Pending:</span>
                    <span className="font-semibold text-yellow-600">{balance.pending}</span>
                  </div>
                  <div className="flex justify-between text-sm pt-2 border-t">
                    <span className="text-muted-foreground">Remaining:</span>
                    <span className="font-bold text-[#301CA0] text-lg">{balance.remaining}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Leaves List */}
      <div className="grid gap-4">
        {leaves.length === 0 ? (
          <Card className="border-2 border-[#F1E2E2]">
            <CardContent className="py-12 text-center">
              <Calendar className="h-8 w-8 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">No leaves found</p>
            </CardContent>
          </Card>
        ) : (
          leaves.map((leave) => (
            <Card key={leave._id} className="border-2 border-[#F1E2E2] hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <CardTitle className="text-lg capitalize">{leave.leaveType} Leave</CardTitle>
                      {getStatusBadge(leave.status)}
                    </div>
                    <CardDescription>
                      <div className="grid grid-cols-2 gap-2 mt-2">
                        <div className="flex items-center gap-2">
                          <User className="h-4 w-4 text-muted-foreground" />
                          <span className="text-sm">{leave.employee?.name || 'N/A'}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Calendar className="h-4 w-4 text-muted-foreground" />
                          <span className="text-sm">
                            {new Date(leave.startDate).toLocaleDateString()} - {new Date(leave.endDate).toLocaleDateString()}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Clock className="h-4 w-4 text-muted-foreground" />
                          <span className="text-sm">{leave.totalDays} days</span>
                        </div>
                        {leave.halfDay && (
                          <span className="text-sm text-muted-foreground">Half Day ({leave.halfDayType})</span>
                        )}
                      </div>
                      {leave.reason && (
                        <div className="mt-2">
                          <p className="text-sm"><strong>Reason:</strong> {leave.reason}</p>
                        </div>
                      )}
                      {leave.rejectionReason && (
                        <div className="mt-2">
                          <p className="text-sm text-red-600"><strong>Rejection Reason:</strong> {leave.rejectionReason}</p>
                        </div>
                      )}
                    </CardDescription>
                  </div>
                  {leave.status === 'pending' && (viewMode === 'team-pending' || viewMode === 'all') && (
                    <div className="flex items-center gap-2">
                      <Button
                        size="sm"
                        onClick={() => handleApprove(leave._id)}
                        className="bg-emerald-600 hover:bg-emerald-700 text-white"
                      >
                        <CheckCircle2 className="h-4 w-4 mr-1" />
                        Approve
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleReject(leave._id)}
                        className="border-red-200 hover:border-red-400 hover:text-red-600"
                      >
                        <XCircle className="h-4 w-4 mr-1" />
                        Reject
                      </Button>
                    </div>
                  )}
                </div>
              </CardHeader>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}

