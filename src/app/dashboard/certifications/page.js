'use client';

import { useState, useEffect } from 'react';
import { certificationAPI, employeeAPI } from '@/lib/api';
import { showToast, getErrorMessage } from '@/lib/toast';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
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
  Award,
  Loader2,
  Plus,
  Edit,
  Trash2,
  CheckCircle2,
  Calendar,
  Building2,
  FileText,
} from 'lucide-react';
import { cn } from '@/lib/utils';

export default function CertificationsPage() {
  const [loading, setLoading] = useState(true);
  const [certifications, setCertifications] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedCertification, setSelectedCertification] = useState(null);
  const [formData, setFormData] = useState({
    employeeId: '',
    name: '',
    issuingOrganization: '',
    issueDate: '',
    expiryDate: '',
    credentialId: '',
    credentialUrl: '',
    document: '',
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [certsRes, employeesRes] = await Promise.all([
        certificationAPI.getAll().catch(() => ({ certifications: [] })),
        employeeAPI.getAll().catch(() => ({ employees: [] })),
      ]);
      setCertifications(certsRes.certifications || []);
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
      if (selectedCertification) {
        await certificationAPI.update(selectedCertification._id, formData);
      } else {
        await certificationAPI.create(formData);
      }
      setIsDialogOpen(false);
      resetForm();
      showToast.success(editingCertification ? 'Certification updated successfully' : 'Certification created successfully');
      loadData();
    } catch (error) {
      console.error('Error saving certification:', error);
      const errorMessage = getErrorMessage(error);
      showToast.error(`Error saving certification: ${errorMessage}`);
    }
  };

  const handleVerify = async (id) => {
    try {
      await certificationAPI.verify(id);
      showToast.success('Certification verified successfully!');
      loadData();
    } catch (error) {
      console.error('Error verifying certification:', error);
      const errorMessage = getErrorMessage(error);
      showToast.error(`Error verifying certification: ${errorMessage}`);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this certification?')) {
      try {
        await certificationAPI.delete(id);
        showToast.success('Certification deleted successfully');
        loadData();
      } catch (error) {
        console.error('Error deleting certification:', error);
        const errorMessage = getErrorMessage(error);
        showToast.error(`Error deleting certification: ${errorMessage}`);
      }
    }
  };

  const handleEdit = (certification) => {
    setSelectedCertification(certification);
    setFormData({
      employeeId: certification.employeeId?._id || certification.employeeId || '',
      name: certification.name || '',
      issuingOrganization: certification.issuingOrganization || '',
      issueDate: certification.issueDate ? new Date(certification.issueDate).toISOString().split('T')[0] : '',
      expiryDate: certification.expiryDate ? new Date(certification.expiryDate).toISOString().split('T')[0] : '',
      credentialId: certification.credentialId || '',
      credentialUrl: certification.credentialUrl || '',
      document: certification.document || '',
    });
    setIsDialogOpen(true);
  };

  const resetForm = () => {
    setFormData({
      employeeId: '',
      name: '',
      issuingOrganization: '',
      issueDate: '',
      expiryDate: '',
      credentialId: '',
      credentialUrl: '',
      document: '',
    });
    setSelectedCertification(null);
  };

  const getStatusBadge = (status, expiryDate) => {
    const isExpired = expiryDate && new Date(expiryDate) < new Date();
    if (isExpired) {
      return <span className="px-2 py-1 rounded-full text-xs font-medium bg-red-100 text-red-700">Expired</span>;
    }
    const configs = {
      active: 'bg-emerald-100 text-emerald-700',
      expired: 'bg-red-100 text-red-700',
      revoked: 'bg-gray-100 text-gray-700',
    };
    return (
      <span className={cn('px-2 py-1 rounded-full text-xs font-medium', configs[status] || configs.active)}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </span>
    );
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-8 w-8 animate-spin text-[#301CA0]" />
          <p className="text-sm text-muted-foreground">Loading certifications...</p>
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
              <Award className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold bg-gradient-to-r from-[#301CA0] to-[#2a1a8a] bg-clip-text text-transparent">
                Certifications
              </h1>
              <p className="text-muted-foreground mt-1.5">
                Manage employee certifications and credentials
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
              Add Certification
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="text-xl font-bold text-[#301CA0]">
                {selectedCertification ? 'Edit Certification' : 'Add New Certification'}
              </DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4 mt-4">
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
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Certification Name *</Label>
                  <Input
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    required
                    placeholder="e.g., AWS Certified Solutions Architect"
                    className="border-[#F1E2E2] focus:border-[#301CA0]"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Issuing Organization *</Label>
                  <Input
                    value={formData.issuingOrganization}
                    onChange={(e) => setFormData({ ...formData, issuingOrganization: e.target.value })}
                    required
                    placeholder="e.g., Amazon Web Services"
                    className="border-[#F1E2E2] focus:border-[#301CA0]"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Issue Date *</Label>
                  <Input
                    type="date"
                    value={formData.issueDate}
                    onChange={(e) => setFormData({ ...formData, issueDate: e.target.value })}
                    required
                    className="border-[#F1E2E2] focus:border-[#301CA0]"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Expiry Date (Optional)</Label>
                  <Input
                    type="date"
                    value={formData.expiryDate}
                    onChange={(e) => setFormData({ ...formData, expiryDate: e.target.value })}
                    className="border-[#F1E2E2] focus:border-[#301CA0]"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Credential ID</Label>
                  <Input
                    value={formData.credentialId}
                    onChange={(e) => setFormData({ ...formData, credentialId: e.target.value })}
                    placeholder="Certificate ID"
                    className="border-[#F1E2E2] focus:border-[#301CA0]"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Credential URL</Label>
                  <Input
                    type="url"
                    value={formData.credentialUrl}
                    onChange={(e) => setFormData({ ...formData, credentialUrl: e.target.value })}
                    placeholder="https://..."
                    className="border-[#F1E2E2] focus:border-[#301CA0]"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Document URL</Label>
                <Input
                  type="url"
                  value={formData.document}
                  onChange={(e) => setFormData({ ...formData, document: e.target.value })}
                  placeholder="URL to certificate document"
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
                  {selectedCertification ? 'Update' : 'Add'} Certification
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Certifications List */}
      <div className="grid gap-4">
        {certifications.length === 0 ? (
          <Card className="border-2 border-[#F1E2E2]">
            <CardContent className="py-12 text-center">
              <Award className="h-8 w-8 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">No certifications found</p>
            </CardContent>
          </Card>
        ) : (
          certifications.map((cert) => (
            <Card key={cert._id} className="border-2 border-[#F1E2E2] hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <CardTitle className="text-lg">{cert.name}</CardTitle>
                      {getStatusBadge(cert.status, cert.expiryDate)}
                      {cert.verified && (
                        <span className="px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-700 flex items-center gap-1">
                          <CheckCircle2 className="h-3 w-3" />
                          Verified
                        </span>
                      )}
                    </div>
                    <CardDescription>
                      <div className="grid grid-cols-2 gap-2 mt-2">
                        <div className="flex items-center gap-2">
                          <Building2 className="h-4 w-4 text-muted-foreground" />
                          <span className="text-sm">{cert.issuingOrganization}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-sm">
                            Employee: {cert.employeeId?.name || 'N/A'}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Calendar className="h-4 w-4 text-muted-foreground" />
                          <span className="text-sm">
                            Issued: {new Date(cert.issueDate).toLocaleDateString()}
                          </span>
                        </div>
                        {cert.expiryDate && (
                          <div className="flex items-center gap-2">
                            <Calendar className="h-4 w-4 text-muted-foreground" />
                            <span className="text-sm">
                              Expires: {new Date(cert.expiryDate).toLocaleDateString()}
                            </span>
                          </div>
                        )}
                        {cert.credentialId && (
                          <div className="flex items-center gap-2">
                            <FileText className="h-4 w-4 text-muted-foreground" />
                            <span className="text-sm">ID: {cert.credentialId}</span>
                          </div>
                        )}
                      </div>
                    </CardDescription>
                  </div>
                  <div className="flex items-center gap-2">
                    {!cert.verified && (
                      <Button
                        size="sm"
                        onClick={() => handleVerify(cert._id)}
                        className="bg-blue-600 hover:bg-blue-700 text-white"
                      >
                        <CheckCircle2 className="h-4 w-4 mr-1" />
                        Verify
                      </Button>
                    )}
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleEdit(cert)}
                      className="border-[#F1E2E2] hover:border-[#301CA0] hover:text-[#301CA0]"
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleDelete(cert._id)}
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

