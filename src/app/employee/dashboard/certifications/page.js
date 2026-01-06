'use client';

import { useState, useEffect } from 'react';
import { certificationAPI } from '@/lib/api';
import { useEmployeeAuth } from '@/contexts/EmployeeAuthContext';
import { Card, CardContent, CardHeader, CardDescription, CardTitle } from '@/components/ui/card';
import { Loader2 } from 'lucide-react';
import { Award, Calendar, Building2, FileText, CheckCircle2 } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function EmployeeCertificationsPage() {
  const { employee, loading: authLoading } = useEmployeeAuth();
  const [loading, setLoading] = useState(true);
  const [certifications, setCertifications] = useState([]);

  useEffect(() => {
    if (authLoading) return;
    if (!employee) {
      setCertifications([]);
      setLoading(false);
      return;
    }
    loadCertifications();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [employee, authLoading]);

  const loadCertifications = async () => {
    try {
      setLoading(true);
      const res = await certificationAPI.getByEmployee(employee._id || employee.id);
      // backend may return { certifications: [...] } or an array directly
      setCertifications(res.certifications || res || []);
    } catch (error) {
      console.error('Failed to load certifications for employee:', error);
      setCertifications([]);
    } finally {
      setLoading(false);
    }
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
        {status ? status.charAt(0).toUpperCase() + status.slice(1) : 'Active'}
      </span>
    );
  };

  if (loading || authLoading) {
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
      <div className="flex items-center justify-between pb-6 border-b border-[#F1E2E2]">
        <div className="space-y-1">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-xl bg-gradient-to-br from-[#301CA0] to-[#2a1a8a] shadow-lg shadow-[#301CA0]/20">
              <Award className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold bg-gradient-to-r from-[#301CA0] to-[#2a1a8a] bg-clip-text text-transparent">
                My Certifications
              </h1>
              <p className="text-muted-foreground mt-1.5">View your certifications and credentials</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid gap-4">
        {certifications.length === 0 ? (
          <Card className="border-2 border-[#F1E2E2]">
            <CardContent className="py-12 text-center">
              <Award className="h-8 w-8 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">No certifications found for your account</p>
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
                          <span className="text-sm">Employee: {employee?.name || 'You'}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Calendar className="h-4 w-4 text-muted-foreground" />
                          <span className="text-sm">Issued: {cert.issueDate ? new Date(cert.issueDate).toLocaleDateString() : '—'}</span>
                        </div>
                        {cert.expiryDate && (
                          <div className="flex items-center gap-2">
                            <Calendar className="h-4 w-4 text-muted-foreground" />
                            <span className="text-sm">Expires: {new Date(cert.expiryDate).toLocaleDateString()}</span>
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
                </div>
              </CardHeader>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}