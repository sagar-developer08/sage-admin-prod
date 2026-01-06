'use client';

import { useState, useEffect } from 'react';
import { holidayAPI } from '@/lib/api';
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
  Edit,
  Trash2,
  CalendarDays,
} from 'lucide-react';
import { cn } from '@/lib/utils';

export default function HolidaysPage() {
  const [loading, setLoading] = useState(true);
  const [holidays, setHolidays] = useState([]);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedHoliday, setSelectedHoliday] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    date: '',
    type: 'national',
    description: '',
    isRecurring: false,
    year: new Date().getFullYear(),
    country: '',
    isActive: true,
  });
  const [filterYear, setFilterYear] = useState(new Date().getFullYear());

  useEffect(() => {
    loadData();
  }, [filterYear]);

  const loadData = async () => {
    try {
      setLoading(true);
      const res = await holidayAPI.getAll({ year: filterYear });
      setHolidays(res.holidays || []);
    } catch (error) {
      console.error('Error loading holidays:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (selectedHoliday) {
        await holidayAPI.update(selectedHoliday._id, formData);
      } else {
        await holidayAPI.create(formData);
      }
      setIsDialogOpen(false);
      resetForm();
      loadData();
    } catch (error) {
      console.error('Error saving holiday:', error);
      alert('Error saving holiday: ' + (error.response?.data?.message || error.message));
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this holiday?')) return;
    try {
      await holidayAPI.delete(id);
      loadData();
    } catch (error) {
      console.error('Error deleting holiday:', error);
      alert('Error deleting holiday');
    }
  };

  const handleEdit = (holiday) => {
    setSelectedHoliday(holiday);
    setFormData({
      name: holiday.name || '',
      date: holiday.date ? new Date(holiday.date).toISOString().split('T')[0] : '',
      type: holiday.type || 'national',
      description: holiday.description || '',
      isRecurring: holiday.isRecurring || false,
      year: holiday.year || new Date().getFullYear(),
      country: holiday.country || '',
      isActive: holiday.isActive !== undefined ? holiday.isActive : true,
    });
    setIsDialogOpen(true);
  };

  const resetForm = () => {
    setFormData({
      name: '',
      date: '',
      type: 'national',
      description: '',
      isRecurring: false,
      year: new Date().getFullYear(),
      country: '',
      isActive: true,
    });
    setSelectedHoliday(null);
  };

  const getTypeBadge = (type) => {
    const configs = {
      national: 'bg-blue-100 text-blue-700',
      regional: 'bg-purple-100 text-purple-700',
      company: 'bg-emerald-100 text-emerald-700',
      optional: 'bg-gray-100 text-gray-700',
    };
    return (
      <span className={cn('px-2 py-1 rounded-full text-xs font-medium', configs[type] || configs.national)}>
        {type.charAt(0).toUpperCase() + type.slice(1)}
      </span>
    );
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-8 w-8 animate-spin text-[#301CA0]" />
          <p className="text-sm text-muted-foreground">Loading holidays...</p>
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
              <CalendarDays className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold bg-gradient-to-r from-[#301CA0] to-[#2a1a8a] bg-clip-text text-transparent">
                Holidays
              </h1>
              <p className="text-muted-foreground mt-1.5">
                Manage company holidays and calendar
              </p>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Input
            type="number"
            value={filterYear}
            onChange={(e) => setFilterYear(parseInt(e.target.value))}
            className="w-32 border-[#F1E2E2] focus:border-[#301CA0]"
            placeholder="Year"
          />
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button
                onClick={() => {
                  resetForm();
                  setIsDialogOpen(true);
                }}
                className="bg-gradient-to-r from-[#301CA0] to-[#2a1a8a] hover:from-[#2a1a8a] hover:to-[#301CA0] text-white shadow-lg shadow-[#301CA0]/20"
              >
                <Plus className="h-4 w-4 mr-2" />
                Add Holiday
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle className="text-xl font-bold text-[#301CA0]">
                  {selectedHoliday ? 'Edit Holiday' : 'Add New Holiday'}
                </DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4 mt-4">
                <div className="space-y-2">
                  <Label>Holiday Name *</Label>
                  <Input
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    required
                    placeholder="e.g., New Year's Day"
                    className="border-[#F1E2E2] focus:border-[#301CA0]"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Date *</Label>
                    <Input
                      type="date"
                      value={formData.date}
                      onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                      required
                      className="border-[#F1E2E2] focus:border-[#301CA0]"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Type</Label>
                    <Select
                      value={formData.type}
                      onValueChange={(value) => setFormData({ ...formData, type: value })}
                    >
                      <SelectTrigger className="w-full border-[#F1E2E2] focus:border-[#301CA0]">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="national">National</SelectItem>
                        <SelectItem value="regional">Regional</SelectItem>
                        <SelectItem value="company">Company</SelectItem>
                        <SelectItem value="optional">Optional</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Year</Label>
                    <Input
                      type="number"
                      value={formData.year}
                      onChange={(e) => setFormData({ ...formData, year: parseInt(e.target.value) })}
                      className="border-[#F1E2E2] focus:border-[#301CA0]"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Country (Optional)</Label>
                    <Input
                      value={formData.country}
                      onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                      placeholder="e.g., US, IN"
                      className="border-[#F1E2E2] focus:border-[#301CA0]"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Description</Label>
                  <Textarea
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder="Holiday description..."
                    rows={3}
                    className="border-[#F1E2E2] focus:border-[#301CA0]"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="isRecurring"
                    checked={formData.isRecurring}
                    onChange={(e) => setFormData({ ...formData, isRecurring: e.target.checked })}
                    className="w-4 h-4 text-[#301CA0] border-[#F1E2E2] rounded focus:ring-[#301CA0]"
                  />
                  <Label htmlFor="isRecurring" className="cursor-pointer">
                    Recurring holiday (repeats yearly)
                  </Label>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="isActive"
                    checked={formData.isActive}
                    onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                    className="w-4 h-4 text-[#301CA0] border-[#F1E2E2] rounded focus:ring-[#301CA0]"
                  />
                  <Label htmlFor="isActive" className="cursor-pointer">
                    Active
                  </Label>
                </div>
                <div className="flex justify-end gap-3 pt-4">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setIsDialogOpen(false);
                      resetForm();
                    }}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    className="bg-gradient-to-r from-[#301CA0] to-[#2a1a8a] hover:from-[#2a1a8a] hover:to-[#301CA0] text-white"
                  >
                    {selectedHoliday ? 'Update' : 'Create'} Holiday
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Holidays List */}
      <div className="grid gap-4">
        {holidays.length === 0 ? (
          <Card className="border-2 border-[#F1E2E2]">
            <CardContent className="py-12 text-center">
              <CalendarDays className="h-8 w-8 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">No holidays found for {filterYear}</p>
            </CardContent>
          </Card>
        ) : (
          holidays.map((holiday) => (
            <Card key={holiday._id} className="border-2 border-[#F1E2E2] hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <CardTitle className="text-lg">{holiday.name}</CardTitle>
                      {getTypeBadge(holiday.type)}
                      {holiday.isRecurring && (
                        <span className="px-2 py-1 rounded-full text-xs font-medium bg-amber-100 text-amber-700">
                          Recurring
                        </span>
                      )}
                      {holiday.isActive ? (
                        <span className="px-2 py-1 rounded-full text-xs font-medium bg-emerald-100 text-emerald-700">
                          Active
                        </span>
                      ) : (
                        <span className="px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-700">
                          Inactive
                        </span>
                      )}
                    </div>
                    <CardDescription>
                      {holiday.description || 'No description'}
                    </CardDescription>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleEdit(holiday)}
                      className="border-[#F1E2E2] hover:border-[#301CA0] hover:text-[#301CA0]"
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleDelete(holiday._id)}
                      className="border-red-200 hover:border-red-400 hover:text-red-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-4 text-sm text-muted-foreground">
                  <div className="flex items-center gap-1">
                    <Calendar className="h-4 w-4" />
                    <span>{new Date(holiday.date).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
                  </div>
                  {holiday.country && (
                    <span>Country: {holiday.country}</span>
                  )}
                  {holiday.year && (
                    <span>Year: {holiday.year}</span>
                  )}
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}

