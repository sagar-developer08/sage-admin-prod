'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { employeeAPI } from '@/lib/api';
import { useEmployeeAuth } from '@/contexts/EmployeeAuthContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

export default function EmployeeProfilePage() {
  const { employee: authEmployee } = useEmployeeAuth();
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [profile, setProfile] = useState(null);

  useEffect(() => {
    if (!authEmployee) {
      router.push('/employee/login');
      return;
    }

    const load = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await employeeAPI.getProfile();
        // API returns employee object
        setProfile(res);
      } catch (err) {
        console.error('Error fetching profile', err);
        setError(err?.response?.data?.message || err.message || 'Failed to load profile');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [authEmployee, router]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-3xl mx-auto py-8">
        <Card>
          <CardHeader>
            <CardTitle>Error</CardTitle>
            <CardDescription>Unable to load profile</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-red-600">{error}</p>
            <div className="mt-4">
              <Button onClick={() => window.location.reload()}>Retry</Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // When onboarding not completed, show empty values for profile fields
  const showEmpty = profile && !profile.onboardingCompleted;

  const field = (label, value) => (
    <div className="grid grid-cols-3 gap-4 py-2 border-b border-slate-100">
      <div className="text-sm font-medium text-muted-foreground">{label}</div>
      <div className="col-span-2">
        <div className="text-sm">{value ?? '-'}</div>
      </div>
    </div>
  );

  return (
    <div className="max-w-4xl mx-auto py-8">
      <Card>
        <CardHeader>
          <CardTitle>My Profile</CardTitle>
          <CardDescription>View and verify your employee information</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {field('Name', showEmpty ? '' : profile?.name)}
            {field('Employee ID', showEmpty ? '' : profile?.employeeId)}
            {field('Email', showEmpty ? '' : profile?.email)}
            {field('Phone', showEmpty ? '' : profile?.phone)}
            {field('Department', showEmpty ? '' : profile?.department)}
            {field('Position', showEmpty ? '' : profile?.position)}
            {field('Joining Date', showEmpty ? '' : (profile?.joiningDate ? new Date(profile.joiningDate).toLocaleDateString() : ''))}
            {field('Status', showEmpty ? '' : profile?.status)}
            {field('Onboarding Completed', showEmpty ? 'No' : (profile?.onboardingCompleted ? 'Yes' : 'No'))}
            {field('Created By', showEmpty ? '' : (profile?.createdBy?.email || ''))}
          </div>
          <div className="mt-6 flex gap-3 justify-end">
            <Button variant="outline" onClick={() => router.push('/employee/dashboard')}>Back</Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
