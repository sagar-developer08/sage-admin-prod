'use client';

import { useState, useEffect } from 'react';
import { offerLetterAPI, employeeAPI } from '@/lib/api';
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
  FileText,
  Loader2,
  Plus,
  Edit,
  Trash2,
  Send,
  Calendar,
  DollarSign,
  User,
} from 'lucide-react';
import { cn } from '@/lib/utils';

export default function OfferLettersPage() {
  const [loading, setLoading] = useState(true);
  const [offerLetters, setOfferLetters] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedOfferLetter, setSelectedOfferLetter] = useState(null);
  const [formData, setFormData] = useState({
    employeeId: '',
    position: '',
    department: '',
    startDate: '',
    salary: '',
    currency: 'USD',
    benefits: [],
    terms: '',
    expiresAt: '',
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [lettersRes, employeesRes] = await Promise.all([
        offerLetterAPI.getAll().catch(() => ({ offerLetters: [] })),
        employeeAPI.getAll().catch(() => ({ employees: [] })),
      ]);
      setOfferLetters(lettersRes.offerLetters || []);
      setEmployees(employeesRes.employees || []);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (selectedOfferLetter) {
        await offerLetterAPI.update(selectedOfferLetter._id, formData);
      } else {
        await offerLetterAPI.create(formData);
      }
      setIsDialogOpen(false);
      resetForm();
      loadData();
    } catch (error) {
      console.error('Error saving offer letter:', error);
      alert('Error saving offer letter: ' + (error.response?.data?.message || error.message));
    }
  };

  const handleSend = async (id) => {
    try {
      const offerLetter = offerLetters.find(ol => ol._id === id);
      const expiresAt = offerLetter?.expiresAt || formData.expiresAt;
      await offerLetterAPI.send(id, expiresAt);
      loadData();
      alert('Offer letter sent successfully!');
    } catch (error) {
      console.error('Error sending offer letter:', error);
      alert('Error sending offer letter');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this offer letter?')) return;
    try {
      await offerLetterAPI.delete(id);
      loadData();
    } catch (error) {
      console.error('Error deleting offer letter:', error);
      alert('Error deleting offer letter');
    }
  };

  const handleEdit = (offerLetter) => {
    setSelectedOfferLetter(offerLetter);
    setFormData({
      employeeId: offerLetter.employeeId?._id || offerLetter.employeeId || '',
      position: offerLetter.position || '',
      department: offerLetter.department || '',
      startDate: offerLetter.startDate ? new Date(offerLetter.startDate).toISOString().split('T')[0] : '',
      salary: offerLetter.salary || '',
      currency: offerLetter.currency || 'USD',
      benefits: offerLetter.benefits || [],
      terms: offerLetter.terms || '',
      expiresAt: offerLetter.expiresAt ? new Date(offerLetter.expiresAt).toISOString().split('T')[0] : '',
    });
    setIsDialogOpen(true);
  };

  const resetForm = () => {
    setFormData({
      employeeId: '',
      position: '',
      department: '',
      startDate: '',
      salary: '',
      currency: 'USD',
      benefits: [],
      terms: '',
      expiresAt: '',
    });
    setSelectedOfferLetter(null);
  };

  const getStatusBadge = (status) => {
    const configs = {
      draft: 'bg-gray-100 text-gray-700',
      sent: 'bg-blue-100 text-blue-700',
      accepted: 'bg-emerald-100 text-emerald-700',
      rejected: 'bg-red-100 text-red-700',
      expired: 'bg-amber-100 text-amber-700',
    };
    return (
      <span className={cn('px-2 py-1 rounded-full text-xs font-medium', configs[status] || configs.draft)}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </span>
    );
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-8 w-8 animate-spin text-[#301CA0]" />
          <p className="text-sm text-muted-foreground">Loading offer letters...</p>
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
                Offer Letters
              </h1>
              <p className="text-muted-foreground mt-1.5">
                Create and manage employee offer letters
              </p>
            </div>
          </div>
        </div>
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
              Create Offer Letter
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="text-xl font-bold text-[#301CA0]">
                {selectedOfferLetter ? 'Edit Offer Letter' : 'Create New Offer Letter'}
              </DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4 mt-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Employee *</Label>
                  <Select
                    value={formData.employeeId}
                    onValueChange={(value) => setFormData({ ...formData, employeeId: value })}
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
                <div className="space-y-2">
                  <Label>Position *</Label>
                  <Input
                    value={formData.position}
                    onChange={(e) => setFormData({ ...formData, position: e.target.value })}
                    required
                    placeholder="e.g., Software Engineer"
                    className="border-[#F1E2E2] focus:border-[#301CA0]"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Department *</Label>
                  <Input
                    value={formData.department}
                    onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                    required
                    placeholder="e.g., Engineering"
                    className="border-[#F1E2E2] focus:border-[#301CA0]"
                  />
                </div>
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
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Salary *</Label>
                  <Input
                    type="number"
                    value={formData.salary}
                    onChange={(e) => setFormData({ ...formData, salary: e.target.value })}
                    required
                    placeholder="50000"
                    className="border-[#F1E2E2] focus:border-[#301CA0]"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Currency</Label>
                  <Select
                    value={formData.currency}
                    onValueChange={(value) => setFormData({ ...formData, currency: value })}
                  >
                    <SelectTrigger className="w-full border-[#F1E2E2] focus:border-[#301CA0]">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="USD">USD</SelectItem>
                      <SelectItem value="EUR">EUR</SelectItem>
                      <SelectItem value="GBP">GBP</SelectItem>
                      <SelectItem value="INR">INR</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-2">
                <Label>Terms & Conditions</Label>
                <Textarea
                  value={formData.terms}
                  onChange={(e) => setFormData({ ...formData, terms: e.target.value })}
                  placeholder="Enter terms and conditions..."
                  rows={4}
                  className="border-[#F1E2E2] focus:border-[#301CA0]"
                />
              </div>
              <div className="space-y-2">
                <Label>Expires At (Optional)</Label>
                <Input
                  type="date"
                  value={formData.expiresAt}
                  onChange={(e) => setFormData({ ...formData, expiresAt: e.target.value })}
                  className="border-[#F1E2E2] focus:border-[#301CA0]"
                />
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
                  {selectedOfferLetter ? 'Update' : 'Create'} Offer Letter
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Offer Letters List */}
      <div className="grid gap-4">
        {offerLetters.length === 0 ? (
          <Card className="border-2 border-[#F1E2E2]">
            <CardContent className="py-12 text-center">
              <FileText className="h-8 w-8 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">No offer letters found</p>
            </CardContent>
          </Card>
        ) : (
          offerLetters.map((offerLetter) => (
            <Card key={offerLetter._id} className="border-2 border-[#F1E2E2] hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <CardTitle className="text-lg">
                        {offerLetter.employeeId?.name || 'N/A'}
                      </CardTitle>
                      {getStatusBadge(offerLetter.status)}
                    </div>
                    <CardDescription>
                      <div className="grid grid-cols-2 gap-2 mt-2">
                        <div className="flex items-center gap-2">
                          <User className="h-4 w-4 text-muted-foreground" />
                          <span className="text-sm">{offerLetter.position}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-sm">{offerLetter.department}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <DollarSign className="h-4 w-4 text-muted-foreground" />
                          <span className="text-sm">
                            {offerLetter.currency} {offerLetter.salary?.toLocaleString()}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Calendar className="h-4 w-4 text-muted-foreground" />
                          <span className="text-sm">
                            Start: {new Date(offerLetter.startDate).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                    </CardDescription>
                  </div>
                  <div className="flex items-center gap-2">
                    {offerLetter.status === 'draft' && (
                      <Button
                        size="sm"
                        onClick={() => handleSend(offerLetter._id)}
                        className="bg-emerald-600 hover:bg-emerald-700 text-white"
                      >
                        <Send className="h-4 w-4 mr-1" />
                        Send
                      </Button>
                    )}
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleEdit(offerLetter)}
                      className="border-[#F1E2E2] hover:border-[#301CA0] hover:text-[#301CA0]"
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleDelete(offerLetter._id)}
                      className="border-red-200 hover:border-red-400 hover:text-red-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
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

