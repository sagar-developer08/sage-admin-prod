'use client';

import { useState, useEffect } from 'react';
import { taskAPI } from '@/lib/api';
import { showToast, getErrorMessage } from '@/lib/toast';
import { useEmployeeAuth } from '@/contexts/EmployeeAuthContext';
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  CheckSquare,
  Loader2,
  Search,
  Filter,
  Calendar,
  User,
  AlertCircle,
  MessageSquare,
  CheckCircle2,
  Clock,
  XCircle,
  Pause,
} from 'lucide-react';
import { cn } from '@/lib/utils';

export default function EmployeeTasksPage() {
  const { employee } = useEmployeeAuth();
  const [loading, setLoading] = useState(true);
  const [tasks, setTasks] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
  const [isUpdateDialogOpen, setIsUpdateDialogOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);
  const [newStatus, setNewStatus] = useState('');

  useEffect(() => {
    if (employee) {
      loadTasks();
    }
  }, [employee, statusFilter, priorityFilter]);

  const loadTasks = async () => {
    try {
      setLoading(true);
      const params = {};
      if (statusFilter !== 'all') params.status = statusFilter;
      if (priorityFilter !== 'all') params.priority = priorityFilter;

      // Get tasks assigned to the logged-in employee
      const response = await taskAPI.getMyTasks(params);
      setTasks(response.tasks || []);
    } catch (error) {
      console.error('Error loading tasks:', error);
      setTasks([]);
    } finally {
      setLoading(false);
    }
  };

  const handleViewTask = async (id) => {
    try {
      const task = await taskAPI.getById(id);
      setSelectedTask(task);
      setIsViewDialogOpen(true);
    } catch (error) {
      console.error('Error loading task:', error);
    }
  };

  const handleUpdateStatus = (task) => {
    setSelectedTask(task);
    setNewStatus(task.status);
    setIsUpdateDialogOpen(true);
  };

  const handleSubmitStatusUpdate = async () => {
    if (!selectedTask) return;
    try {
      await taskAPI.update(selectedTask._id, { status: newStatus });
      setIsUpdateDialogOpen(false);
      setSelectedTask(null);
      loadTasks();
    } catch (error) {
      console.error('Error updating task status:', error);
      const errorMessage = getErrorMessage(error);
      showToast.error(`Error updating task status: ${errorMessage}`);
    }
  };

  const getStatusBadge = (status) => {
    const configs = {
      pending: { color: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400', icon: Clock },
      'in-progress': { color: 'bg-blue-100 text-blue-700 dark:bg-blue-950/30 dark:text-blue-400', icon: AlertCircle },
      completed: { color: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400', icon: CheckCircle2 },
      'on-hold': { color: 'bg-amber-100 text-amber-700 dark:bg-amber-950/30 dark:text-amber-400', icon: Pause },
      cancelled: { color: 'bg-red-100 text-red-700 dark:bg-red-950/30 dark:text-red-400', icon: XCircle },
    };
    const config = configs[status] || configs.pending;
    const Icon = config.icon;
    return (
      <span className={cn('inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium', config.color)}>
        <Icon className="h-3 w-3" />
        {status.charAt(0).toUpperCase() + status.slice(1).replace('-', ' ')}
      </span>
    );
  };

  const getPriorityBadge = (priority) => {
    const configs = {
      low: { color: 'bg-gray-100 text-gray-700', label: 'Low' },
      medium: { color: 'bg-blue-100 text-blue-700', label: 'Medium' },
      high: { color: 'bg-orange-100 text-orange-700', label: 'High' },
      urgent: { color: 'bg-red-100 text-red-700', label: 'Urgent' },
    };
    const config = configs[priority] || configs.medium;
    return (
      <span className={cn('inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium', config.color)}>
        {config.label}
      </span>
    );
  };

  const formatDate = (dateString) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const isOverdue = (dueDate, status) => {
    if (status === 'completed') return false;
    return new Date(dueDate) < new Date();
  };

  const filteredTasks = tasks.filter((task) => {
    if (!searchTerm) return true;
    const search = searchTerm.toLowerCase();
    return (
      task.title?.toLowerCase().includes(search) ||
      task.description?.toLowerCase().includes(search)
    );
  });

  const stats = {
    total: tasks.length,
    pending: tasks.filter((t) => t.status === 'pending').length,
    inProgress: tasks.filter((t) => t.status === 'in-progress').length,
    completed: tasks.filter((t) => t.status === 'completed').length,
    overdue: tasks.filter((t) => isOverdue(t.dueDate, t.status)).length,
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-8 w-8 animate-spin text-[#301CA0]" />
          <p className="text-sm text-muted-foreground">Loading your tasks...</p>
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
              <CheckSquare className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold bg-gradient-to-r from-[#301CA0] to-[#2a1a8a] bg-clip-text text-transparent">
                My Tasks
              </h1>
              <p className="text-muted-foreground mt-1.5">
                View and manage your assigned tasks
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
        <Card className="border-2 border-[#F1E2E2] hover:shadow-lg transition-shadow">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Tasks</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-xl font-bold text-[#301CA0]">{stats.total}</div>
          </CardContent>
        </Card>
        <Card className="border-2 border-[#F1E2E2] hover:shadow-lg transition-shadow">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">Pending</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-xl font-bold text-gray-600">{stats.pending}</div>
          </CardContent>
        </Card>
        <Card className="border-2 border-[#F1E2E2] hover:shadow-lg transition-shadow">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">In Progress</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-xl font-bold text-blue-600">{stats.inProgress}</div>
          </CardContent>
        </Card>
        <Card className="border-2 border-[#F1E2E2] hover:shadow-lg transition-shadow">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">Completed</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-xl font-bold text-emerald-600">{stats.completed}</div>
          </CardContent>
        </Card>
        <Card className="border-2 border-[#F1E2E2] hover:shadow-lg transition-shadow">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">Overdue</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-xl font-bold text-red-600">{stats.overdue}</div>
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
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label className="text-xs font-medium">Search</Label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                <Input
                  placeholder="Search tasks..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 border-[#F1E2E2] focus:border-[#301CA0]"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label className="text-xs font-medium">Status</Label>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-full border-[#F1E2E2] focus:border-[#301CA0]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="in-progress">In Progress</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                  <SelectItem value="on-hold">On Hold</SelectItem>
                  <SelectItem value="cancelled">Cancelled</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label className="text-xs font-medium">Priority</Label>
              <Select value={priorityFilter} onValueChange={setPriorityFilter}>
                <SelectTrigger className="w-full border-[#F1E2E2] focus:border-[#301CA0]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Priorities</SelectItem>
                  <SelectItem value="low">Low</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                  <SelectItem value="urgent">Urgent</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Tasks Table */}
      <Card className="border-2 border-[#F1E2E2] shadow-lg">
        <CardHeader className="bg-gradient-to-r from-[#301CA0]/5 to-[#F1E2E2]/20 border-b border-[#F1E2E2]">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>My Task List</CardTitle>
              <CardDescription>
                {filteredTasks.length} task{filteredTasks.length !== 1 ? 's' : ''} assigned to you
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="bg-[#F1E2E2]/30">
                <TableHead className="font-semibold w-[35%]">Task</TableHead>
                <TableHead className="font-semibold w-[15%]">Due Date</TableHead>
                <TableHead className="font-semibold w-[12%]">Priority</TableHead>
                <TableHead className="font-semibold w-[15%]">Status</TableHead>
                <TableHead className="font-semibold w-[23%] text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredTasks.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-12">
                    <div className="flex flex-col items-center gap-2">
                      <CheckSquare className="h-8 w-8 text-muted-foreground" />
                      <p className="text-muted-foreground">No tasks assigned to you</p>
                    </div>
                  </TableCell>
                </TableRow>
              ) : (
                filteredTasks.map((task) => (
                  <TableRow
                    key={task._id}
                    className={cn(
                      'hover:bg-[#F1E2E2]/20',
                      isOverdue(task.dueDate, task.status) && 'bg-red-50/50 dark:bg-red-950/10'
                    )}
                  >
                    <TableCell>
                      <div>
                        <div className="font-medium flex items-center gap-2">
                          {task.title}
                          {isOverdue(task.dueDate, task.status) && (
                            <span className="text-xs text-red-600 font-semibold">(Overdue)</span>
                          )}
                        </div>
                        {task.description && (
                          <div className="text-xs text-muted-foreground mt-1 line-clamp-2">
                            {task.description}
                          </div>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <Calendar className="h-4 w-4 text-muted-foreground" />
                        <span className={cn(
                          isOverdue(task.dueDate, task.status) && 'text-red-600 font-semibold'
                        )}>
                          {formatDate(task.dueDate)}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>{getPriorityBadge(task.priority)}</TableCell>
                    <TableCell>{getStatusBadge(task.status)}</TableCell>
                    <TableCell>
                      <div className="flex items-center justify-end gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleViewTask(task._id)}
                          className="border-[#F1E2E2] hover:border-[#301CA0] hover:text-[#301CA0] h-7 px-2 text-xs"
                        >
                          <MessageSquare className="h-3 w-3 mr-1" />
                          View
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleUpdateStatus(task)}
                          className="border-[#F1E2E2] hover:border-[#301CA0] hover:text-[#301CA0] h-7 px-2 text-xs"
                        >
                          <CheckCircle2 className="h-3 w-3 mr-1" />
                          Update Status
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* View Task Dialog */}
      <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold text-[#301CA0]">
              {selectedTask?.title}
            </DialogTitle>
            <DialogDescription>
              Task details and information
            </DialogDescription>
          </DialogHeader>
          {selectedTask && (
            <div className="space-y-4 mt-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-sm font-semibold text-muted-foreground">Status</Label>
                  <div className="mt-1">{getStatusBadge(selectedTask.status)}</div>
                </div>
                <div>
                  <Label className="text-sm font-semibold text-muted-foreground">Priority</Label>
                  <div className="mt-1">{getPriorityBadge(selectedTask.priority)}</div>
                </div>
                <div>
                  <Label className="text-sm font-semibold text-muted-foreground">Assigned To</Label>
                  <div className="mt-1 flex items-center gap-2">
                    <User className="h-4 w-4 text-muted-foreground" />
                    <span>{selectedTask.assignedTo?.name || 'N/A'}</span>
                  </div>
                </div>
                <div>
                  <Label className="text-sm font-semibold text-muted-foreground">Due Date</Label>
                  <div className="mt-1 flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-muted-foreground" />
                    <span className={cn(
                      isOverdue(selectedTask.dueDate, selectedTask.status) && 'text-red-600 font-semibold'
                    )}>
                      {formatDate(selectedTask.dueDate)}
                    </span>
                  </div>
                </div>
              </div>
              {selectedTask.description && (
                <div>
                  <Label className="text-sm font-semibold text-muted-foreground">Description</Label>
                  <p className="mt-2 text-sm bg-[#F1E2E2]/30 p-3 rounded-lg">
                    {selectedTask.description}
                  </p>
                </div>
              )}
              {selectedTask.comments && selectedTask.comments.length > 0 && (
                <div>
                  <Label className="text-sm font-semibold text-muted-foreground mb-2 block">
                    Comments ({selectedTask.comments.length})
                  </Label>
                  <div className="space-y-2 max-h-60 overflow-y-auto">
                    {selectedTask.comments.map((comment, idx) => (
                      <div key={idx} className="bg-[#F1E2E2]/30 p-3 rounded-lg">
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-xs font-medium">
                            {comment.commentedByType === 'Admin' ? 'Admin' : comment.commentedBy?.name || 'Employee'}
                          </span>
                          <span className="text-xs text-muted-foreground">
                            {new Date(comment.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                        <p className="text-sm">{comment.text}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Update Status Dialog */}
      <Dialog open={isUpdateDialogOpen} onOpenChange={setIsUpdateDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold text-[#301CA0]">
              Update Task Status
            </DialogTitle>
            <DialogDescription>
              Change the status of: {selectedTask?.title}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 mt-4">
            <div className="space-y-2">
              <Label>Current Status</Label>
              <div>{selectedTask && getStatusBadge(selectedTask.status)}</div>
            </div>
            <div className="space-y-2">
              <Label>New Status</Label>
              <Select value={newStatus} onValueChange={setNewStatus}>
                <SelectTrigger className="w-full border-[#F1E2E2] focus:border-[#301CA0]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="in-progress">In Progress</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                  <SelectItem value="on-hold">On Hold</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex justify-end gap-3 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setIsUpdateDialogOpen(false);
                  setSelectedTask(null);
                }}
              >
                Cancel
              </Button>
              <Button
                onClick={handleSubmitStatusUpdate}
                className="bg-gradient-to-r from-[#301CA0] to-[#2a1a8a] hover:from-[#2a1a8a] hover:to-[#301CA0] text-white"
              >
                Update Status
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
