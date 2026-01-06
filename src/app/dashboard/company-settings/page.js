'use client';

import { useState, useEffect } from 'react';
import { companySettingsAPI } from '@/lib/api';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Settings,
  Loader2,
  Save,
  Upload,
  Building2,
  Mail,
  Phone,
  MapPin,
  Globe,
  Image as ImageIcon,
  FileText,
} from 'lucide-react';
import { cn } from '@/lib/utils';

export default function CompanySettingsPage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [settings, setSettings] = useState({
    companyName: '',
    companyLogo: '',
    companyEmail: '',
    companyPhone: '',
    companyAddress: '',
    website: '',
    taxId: '',
    registrationNumber: '',
  });

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      setLoading(true);
      const data = await companySettingsAPI.get();
      setSettings({
        companyName: data.companyName || '',
        companyLogo: data.companyLogo || '',
        companyEmail: data.companyEmail || '',
        companyPhone: data.companyPhone || '',
        companyAddress: data.companyAddress || '',
        website: data.website || '',
        taxId: data.taxId || '',
        registrationNumber: data.registrationNumber || '',
      });
    } catch (error) {
      console.error('Error loading settings:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      await companySettingsAPI.update(settings);
      alert('Settings saved successfully!');
    } catch (error) {
      console.error('Error saving settings:', error);
      alert('Error saving settings: ' + (error.response?.data?.message || error.message));
    } finally {
      setSaving(false);
    }
  };

  const handleLogoUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // For now, we'll use a URL input. In production, you'd upload to a storage service
    // and get the URL back
    const reader = new FileReader();
    reader.onloadend = async () => {
      // In a real app, upload to S3/Cloudinary/etc and get URL
      // For now, we'll use a data URL or prompt for URL
      const logoUrl = prompt('Enter the logo URL (after uploading to your storage service):');
      if (logoUrl) {
        try {
          await companySettingsAPI.updateLogo(logoUrl);
          setSettings({ ...settings, companyLogo: logoUrl });
          alert('Logo updated successfully!');
        } catch (error) {
          console.error('Error updating logo:', error);
          alert('Error updating logo');
        }
      }
    };
    reader.readAsDataURL(file);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-8 w-8 animate-spin text-[#301CA0]" />
          <p className="text-sm text-muted-foreground">Loading settings...</p>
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
              <Settings className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold bg-gradient-to-r from-[#301CA0] to-[#2a1a8a] bg-clip-text text-transparent">
                Company Settings
              </h1>
              <p className="text-muted-foreground mt-1.5">
                Manage your company information and branding
              </p>
            </div>
          </div>
        </div>
        <Button
          onClick={handleSave}
          disabled={saving}
          className="bg-gradient-to-r from-[#301CA0] to-[#2a1a8a] hover:from-[#2a1a8a] hover:to-[#301CA0] text-white shadow-lg shadow-[#301CA0]/20"
        >
          {saving ? (
            <>
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              Saving...
            </>
          ) : (
            <>
              <Save className="h-4 w-4 mr-2" />
              Save Settings
            </>
          )}
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {/* Company Information */}
        <Card className="border-2 border-[#F1E2E2]">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Building2 className="h-5 w-5 text-[#301CA0]" />
              Company Information
            </CardTitle>
            <CardDescription>
              Basic company details and branding
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Company Name *</Label>
              <Input
                value={settings.companyName}
                onChange={(e) => setSettings({ ...settings, companyName: e.target.value })}
                placeholder="Enter company name"
                className="border-[#F1E2E2] focus:border-[#301CA0]"
              />
            </div>
            <div className="space-y-2">
              <Label>Company Logo</Label>
              <div className="flex items-center gap-4">
                {settings.companyLogo && (
                  <div className="w-20 h-20 border-2 border-[#F1E2E2] rounded-lg overflow-hidden bg-white flex items-center justify-center">
                    <img
                      src={settings.companyLogo}
                      alt="Company Logo"
                      className="w-full h-full object-contain"
                      onError={(e) => {
                        e.target.style.display = 'none';
                        e.target.nextSibling.style.display = 'flex';
                      }}
                    />
                    <div className="hidden w-full h-full items-center justify-center">
                      <ImageIcon className="h-8 w-8 text-muted-foreground" />
                    </div>
                  </div>
                )}
                <div className="flex-1">
                  <Input
                    type="url"
                    value={settings.companyLogo}
                    onChange={(e) => setSettings({ ...settings, companyLogo: e.target.value })}
                    placeholder="Logo URL"
                    className="border-[#F1E2E2] focus:border-[#301CA0] mb-2"
                  />
                  <div className="relative">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleLogoUpload}
                      className="hidden"
                      id="logo-upload"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => document.getElementById('logo-upload').click()}
                      className="w-full border-[#F1E2E2] hover:border-[#301CA0]"
                    >
                      <Upload className="h-4 w-4 mr-2" />
                      Upload Logo
                    </Button>
                  </div>
                </div>
              </div>
            </div>
            <div className="space-y-2">
              <Label>Website</Label>
              <Input
                type="url"
                value={settings.website}
                onChange={(e) => setSettings({ ...settings, website: e.target.value })}
                placeholder="https://www.example.com"
                className="border-[#F1E2E2] focus:border-[#301CA0]"
              />
            </div>
          </CardContent>
        </Card>

        {/* Contact Information */}
        <Card className="border-2 border-[#F1E2E2]">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Mail className="h-5 w-5 text-[#301CA0]" />
              Contact Information
            </CardTitle>
            <CardDescription>
              Company contact details
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Email</Label>
              <Input
                type="email"
                value={settings.companyEmail}
                onChange={(e) => setSettings({ ...settings, companyEmail: e.target.value })}
                placeholder="company@example.com"
                className="border-[#F1E2E2] focus:border-[#301CA0]"
              />
            </div>
            <div className="space-y-2">
              <Label>Phone</Label>
              <Input
                type="tel"
                value={settings.companyPhone}
                onChange={(e) => setSettings({ ...settings, companyPhone: e.target.value })}
                placeholder="+1 (555) 123-4567"
                className="border-[#F1E2E2] focus:border-[#301CA0]"
              />
            </div>
            <div className="space-y-2">
              <Label>Address</Label>
              <Input
                value={settings.companyAddress}
                onChange={(e) => setSettings({ ...settings, companyAddress: e.target.value })}
                placeholder="123 Main St, City, State, ZIP"
                className="border-[#F1E2E2] focus:border-[#301CA0]"
              />
            </div>
          </CardContent>
        </Card>

        {/* Legal Information */}
        <Card className="border-2 border-[#F1E2E2]">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5 text-[#301CA0]" />
              Legal Information
            </CardTitle>
            <CardDescription>
              Tax ID and registration details
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Tax ID</Label>
              <Input
                value={settings.taxId}
                onChange={(e) => setSettings({ ...settings, taxId: e.target.value })}
                placeholder="Tax Identification Number"
                className="border-[#F1E2E2] focus:border-[#301CA0]"
              />
            </div>
            <div className="space-y-2">
              <Label>Registration Number</Label>
              <Input
                value={settings.registrationNumber}
                onChange={(e) => setSettings({ ...settings, registrationNumber: e.target.value })}
                placeholder="Company Registration Number"
                className="border-[#F1E2E2] focus:border-[#301CA0]"
              />
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

