'use client';

import { useState, useEffect } from 'react';
import { useEmployeeAuth } from '@/contexts/EmployeeAuthContext';
import { leaveAPI } from '@/lib/api';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Dialog, DialogTrigger, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Calendar, Plus, Clock, User } from 'lucide-react';

export default function EmployeeLeavesPage() {
  const { employee, logout } = useEmployeeAuth();
  const [loading, setLoading] = useState(true);
  const [leaves, setLeaves] = useState([]);
  const [leaveBalances, setLeaveBalances] = useState([]);
  const [isApplyOpen, setIsApplyOpen] = useState(false);
  const [formData, setFormData] = useState({
    leaveType: 'vacation',
    startDate: '',
    endDate: '',
    reason: '',
    halfDay: false,
    halfDayType: 'first-half',
  });

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [myLeavesRes, myBalanceRes] = await Promise.all([
        leaveAPI.getMyLeaves(),
        leaveAPI.getMyBalance(),
      ]);
      setLeaves(myLeavesRes.leaves || []);
      setLeaveBalances(myBalanceRes.balances || []);
    } catch (err) {
      console.error('Error loading leaves:', err);
      // If 401, logout handled elsewhere by interceptor
    } finally {
      setLoading(false);
    }
  };

  const calculateDays = () => {
    if (!formData.startDate || !formData.endDate) return 0;
    const start = new Date(formData.startDate);
    const end = new Date(formData.endDate);
    const diffTime = Math.abs(end - start);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
    return formData.halfDay ? diffDays - 0.5 : diffDays;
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

  const handleApplyLeave = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        leaveType: formData.leaveType,
        startDate: formData.startDate,
        endDate: formData.endDate,
        reason: formData.reason,
        halfDay: formData.halfDay,
        halfDayType: formData.halfDay ? formData.halfDayType : undefined,
      };

      await leaveAPI.apply(payload);
      setIsApplyOpen(false);
      resetForm();
      await loadData();
    } catch (err) {
      console.error('apply leave error:', err);
      // errors from API will be shown in console; interceptor may redirect on auth errors
    }
  };

  const getStatusBadge = (status) => {
    const configs = {
      pending: 'bg-yellow-100 text-yellow-700',
      approved: 'bg-emerald-100 text-emerald-700',
      rejected: 'bg-red-100 text-red-700',
      cancelled: 'bg-gray-100 text-gray-700',
    };
    return (
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${configs[status] || configs.pending}`}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </span>
    );
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-4">
          <div className="h-8 w-8 animate-spin rounded-full border-b-2 border-primary" />
          <p className="text-sm text-muted-foreground">Loading leaves...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between pb-6 border-b">
        <div>
          <h1 className="text-xl font-bold">My Leaves</h1>
          <p className="text-sm text-muted-foreground">Apply for leave and view your allocated balances</p>
        </div>
        <div className="flex items-center gap-3">
          <Dialog open={isApplyOpen} onOpenChange={setIsApplyOpen}>
            <DialogTrigger asChild>
              <Button onClick={() => { resetForm(); setIsApplyOpen(true); }} className="bg-gradient-to-r from-[#301CA0] to-[#2a1a8a] text-white">
                <Plus className="h-4 w-4 mr-2" />
                Apply for Leave
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle className="text-xl font-bold">Apply for Leave</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleApplyLeave} className="space-y-4 mt-4">
                <div>
                  <Label>Leave Type *</Label>
                  <Select value={formData.leaveType} onValueChange={(v) => setFormData({ ...formData, leaveType: v })}>
                    <SelectTrigger className="w-full">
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
                  <div>
                    <Label>Start Date *</Label>
                    <Input type="date" value={formData.startDate} onChange={(e) => setFormData({ ...formData, startDate: e.target.value })} required />
                  </div>
                  <div>
                    <Label>End Date *</Label>
                    <Input type="date" value={formData.endDate} onChange={(e) => setFormData({ ...formData, endDate: e.target.value })} required />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Reason *</Label>
                  <Textarea value={formData.reason} onChange={(e) => setFormData({ ...formData, reason: e.target.value })} required rows={4} />
                </div>

                <div className="flex justify-end gap-3 pt-2">
                  <Button type="button" variant="outline" onClick={() => { setIsApplyOpen(false); resetForm(); }}>Cancel</Button>
                  <Button type="submit" className="bg-gradient-to-r from-[#301CA0] to-[#2a1a8a] text-white">Submit Leave Request</Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Balances */}
      {leaveBalances.length > 0 && (
        <div className="grid gap-4 md:grid-cols-3">
          {leaveBalances.map((balance) => (
            <Card key={balance._id} className="border-2">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium capitalize">{balance.leaveType} Leave</CardTitle>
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

      {/* Leaves list */}
      <div className="grid gap-4">
        {leaves.length === 0 ? (
          <Card className="border-2">
            <CardContent className="py-12 text-center">
              <Calendar className="h-8 w-8 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">No leaves found</p>
            </CardContent>
          </Card>
        ) : (
          leaves.map((leave) => (
            <Card key={leave._id} className="border-2 hover:shadow-lg transition-shadow">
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
                          <span className="text-sm">{leave.employee?.name || employee?.name}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Clock className="h-4 w-4 text-muted-foreground" />
                          <span className="text-sm">{new Date(leave.startDate).toLocaleDateString()} - {new Date(leave.endDate).toLocaleDateString()}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Calendar className="h-4 w-4 text-muted-foreground" />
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
                </div>
              </CardHeader>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
