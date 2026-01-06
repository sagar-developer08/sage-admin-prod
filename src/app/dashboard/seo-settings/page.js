'use client';

import { useState, useEffect } from 'react';
import { seoSettingsAPI } from '@/lib/api';
import { showToast, getErrorMessage } from '@/lib/toast';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Settings,
  Loader2,
  Save,
  Globe,
  Search,
  Shield,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Eye,
  EyeOff,
} from 'lucide-react';
import { cn } from '@/lib/utils';

export default function SeoSettingsPage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [settings, setSettings] = useState({
    productionReady: false,
    siteUrl: 'https://sagecrafts.in',
    googleVerificationCode: '',
    bingVerificationCode: '',
    googleAnalyticsId: '',
    googleTagManagerId: '',
    defaultOgImage: '',
  });

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      setLoading(true);
      const data = await seoSettingsAPI.get();
      if (data.success && data.data) {
        setSettings({
          productionReady: data.data.productionReady ?? false,
          siteUrl: data.data.siteUrl || 'https://sagecrafts.in',
          googleVerificationCode: data.data.googleVerificationCode || '',
          bingVerificationCode: data.data.bingVerificationCode || '',
          googleAnalyticsId: data.data.googleAnalyticsId || '',
          googleTagManagerId: data.data.googleTagManagerId || '',
          defaultOgImage: data.data.defaultOgImage || '',
        });
      }
    } catch (error) {
      console.error('Error loading SEO settings:', error);
      showToast.error('Failed to load SEO settings');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      await seoSettingsAPI.update(settings);
      showToast.success('SEO settings saved successfully!');
      loadSettings(); // Reload to get updated data
    } catch (error) {
      console.error('Error saving SEO settings:', error);
      showToast.error('Error saving SEO settings: ' + getErrorMessage(error));
    } finally {
      setSaving(false);
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setSettings(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-8 w-8 animate-spin text-[#301CA0]" />
          <p className="text-sm text-muted-foreground">Loading SEO settings...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between pb-6 border-b border-[#F1E2E2]">
        <div className="space-y-1">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-xl bg-gradient-to-br from-[#301CA0] to-[#2a1a8a] shadow-lg shadow-[#301CA0]/20">
              <Settings className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold bg-gradient-to-r from-[#301CA0] to-[#2a1a8a] bg-clip-text text-transparent">
                SEO Settings
              </h1>
              <p className="text-muted-foreground mt-1.5">
                Configure global SEO settings and production status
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

      {/* Production Ready Warning */}
      {!settings.productionReady && (
        <Card className="border-amber-200 bg-amber-50 dark:bg-amber-950/20">
          <CardContent className="pt-6">
            <div className="flex items-start gap-3">
              <AlertTriangle className="h-5 w-5 text-amber-600 mt-0.5" />
              <div className="flex-1">
                <h3 className="font-semibold text-amber-900 dark:text-amber-100 mb-1">
                  Site Not Ready for Production
                </h3>
                <p className="text-sm text-amber-800 dark:text-amber-200">
                  Your website is currently blocked from search engine crawlers. 
                  When you're ready to go live, enable "Ready for Production" below.
                  Until then, robots.txt will disallow all crawlers and the sitemap will be empty.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Production Ready Status */}
      <Card className={cn(
        "border-2",
        settings.productionReady ? "border-emerald-200 bg-emerald-50 dark:bg-emerald-950/20" : "border-[#F1E2E2]"
      )}>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Shield className={cn(
                  "h-5 w-5",
                  settings.productionReady ? "text-emerald-600" : "text-gray-400"
                )} />
                Production Status
              </CardTitle>
              <CardDescription>
                Control whether search engines can crawl your website
              </CardDescription>
            </div>
            <div className="flex items-center gap-2">
              {settings.productionReady ? (
                <>
                  <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                  <span className="text-sm font-medium text-emerald-700 dark:text-emerald-300">
                    Live
                  </span>
                </>
              ) : (
                <>
                  <XCircle className="h-5 w-5 text-gray-400" />
                  <span className="text-sm font-medium text-gray-500">
                    Hidden
                  </span>
                </>
              )}
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between p-4 rounded-lg bg-white dark:bg-gray-900 border border-[#F1E2E2]">
            <div className="flex-1">
              <Label htmlFor="productionReady" className="text-base font-medium cursor-pointer">
                Ready for Production
              </Label>
              <p className="text-sm text-muted-foreground mt-1">
                {settings.productionReady
                  ? 'Search engines can crawl and index your website'
                  : 'Search engines are blocked from crawling your website'}
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={settings.productionReady}
              onClick={() => setSettings(prev => ({ ...prev, productionReady: !prev.productionReady }))}
              className={cn(
                'relative inline-flex h-7 w-12 items-center rounded-full transition-colors',
                settings.productionReady ? 'bg-emerald-600' : 'bg-gray-300 dark:bg-gray-700'
              )}
            >
              <span
                className={cn(
                  'inline-block h-5 w-5 rounded-full bg-white shadow-sm transition-transform',
                  settings.productionReady ? 'translate-x-6' : 'translate-x-1'
                )}
              />
            </button>
          </div>

          {/* Preview Info */}
          <div className="pt-4 border-t border-[#F1E2E2]">
            <p className="text-xs font-medium text-muted-foreground mb-2">Current Status:</p>
            <div className="space-y-2 text-sm">
              <div className="flex items-center gap-2">
                <Globe className="h-4 w-4 text-muted-foreground" />
                <span className="text-muted-foreground">
                  robots.txt: <code className="bg-muted px-1.5 py-0.5 rounded text-xs">
                    {settings.productionReady ? 'Allow all' : 'Disallow all'}
                  </code>
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Search className="h-4 w-4 text-muted-foreground" />
                <span className="text-muted-foreground">
                  Sitemap: <code className="bg-muted px-1.5 py-0.5 rounded text-xs">
                    {settings.productionReady ? 'Active' : 'Empty'}
                  </code>
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Shield className="h-4 w-4 text-muted-foreground" />
                <span className="text-muted-foreground">
                  Meta robots: <code className="bg-muted px-1.5 py-0.5 rounded text-xs">
                    {settings.productionReady ? 'index, follow' : 'noindex, nofollow'}
                  </code>
                </span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Site Configuration */}
      <Card className="border-[#F1E2E2]">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Globe className="h-5 w-5 text-[#301CA0]" />
            Site Configuration
          </CardTitle>
          <CardDescription>
            Basic site information for SEO
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="siteUrl">Site URL</Label>
            <Input
              id="siteUrl"
              name="siteUrl"
              value={settings.siteUrl}
              onChange={handleChange}
              placeholder="https://sagecrafts.in"
            />
            <p className="text-xs text-muted-foreground">
              Your website's base URL (used in sitemap and canonical URLs)
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="defaultOgImage">Default OG Image URL</Label>
            <Input
              id="defaultOgImage"
              name="defaultOgImage"
              value={settings.defaultOgImage}
              onChange={handleChange}
              placeholder="/assets/imgs/logo/logo.png"
            />
            <p className="text-xs text-muted-foreground">
              Default Open Graph image (1200x630px recommended). Used when page-specific OG image is not set.
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Search Engine Verification */}
      <Card className="border-[#F1E2E2]">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Search className="h-5 w-5 text-[#301CA0]" />
            Search Engine Verification
          </CardTitle>
          <CardDescription>
            Verification codes from Google Search Console, Bing Webmaster Tools, etc.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="googleVerificationCode">Google Search Console Verification Code</Label>
            <Input
              id="googleVerificationCode"
              name="googleVerificationCode"
              value={settings.googleVerificationCode}
              onChange={handleChange}
              placeholder="Enter your Google verification code"
            />
            <p className="text-xs text-muted-foreground">
              Found in Google Search Console → Settings → Ownership verification
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="bingVerificationCode">Bing Webmaster Tools Verification Code</Label>
            <Input
              id="bingVerificationCode"
              name="bingVerificationCode"
              value={settings.bingVerificationCode}
              onChange={handleChange}
              placeholder="Enter your Bing verification code"
            />
            <p className="text-xs text-muted-foreground">
              Found in Bing Webmaster Tools → Settings → Verification
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Analytics (Optional) */}
      <Card className="border-[#F1E2E2]">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings className="h-5 w-5 text-[#301CA0]" />
            Analytics (Optional)
          </CardTitle>
          <CardDescription>
            Optional analytics integration IDs
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="googleAnalyticsId">Google Analytics ID</Label>
            <Input
              id="googleAnalyticsId"
              name="googleAnalyticsId"
              value={settings.googleAnalyticsId}
              onChange={handleChange}
              placeholder="G-XXXXXXXXXX or UA-XXXXXXXXX-X"
            />
            <p className="text-xs text-muted-foreground">
              Your Google Analytics measurement ID (optional)
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="googleTagManagerId">Google Tag Manager ID</Label>
            <Input
              id="googleTagManagerId"
              name="googleTagManagerId"
              value={settings.googleTagManagerId}
              onChange={handleChange}
              placeholder="GTM-XXXXXXX"
            />
            <p className="text-xs text-muted-foreground">
              Your Google Tag Manager container ID (optional)
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

