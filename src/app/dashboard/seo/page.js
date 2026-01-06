'use client';

import { useState, useEffect, useCallback } from 'react';
import { seoAPI } from '@/lib/api';
import { showToast, getErrorMessage } from '@/lib/toast';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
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
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Search,
  Plus,
  Edit,
  Loader2,
  RefreshCw,
  CheckCircle2,
  XCircle,
  Globe,
  FileText,
  AlertCircle,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import SeoForm from '@/components/seo/SeoForm';

export default function SeoPage() {
  const [seoEntries, setSeoEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingEntry, setEditingEntry] = useState(null);
  const [isSaving, setIsSaving] = useState(false);

  // Load SEO entries
  const loadSeoEntries = useCallback(async (showRefreshIndicator = false) => {
    try {
      if (showRefreshIndicator) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      const response = await seoAPI.getAll();
      setSeoEntries(response.data || []);
    } catch (error) {
      console.error('Error loading SEO entries:', error);
      showToast.error('Failed to load SEO entries');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadSeoEntries();
  }, [loadSeoEntries]);

  // Handle form submission
  const handleSubmit = async (formData) => {
    try {
      setIsSaving(true);
      await seoAPI.upsert(formData);
      
      showToast.success(editingEntry ? 'SEO entry updated successfully' : 'SEO entry created successfully');
      setIsDialogOpen(false);
      setEditingEntry(null);
      
      loadSeoEntries(true);
    } catch (error) {
      console.error('Error saving SEO entry:', error);
      const errorMessage = getErrorMessage(error);
      showToast.error(`Error saving SEO entry: ${errorMessage}`);
    } finally {
      setIsSaving(false);
    }
  };

  // Handle edit
  const handleEdit = (entry) => {
    setEditingEntry(entry);
    setIsDialogOpen(true);
  };

  // Handle dialog close
  const handleDialogClose = () => {
    setIsDialogOpen(false);
    setEditingEntry(null);
  };

  // Filter entries based on search
  const filteredEntries = seoEntries.filter(entry => {
    if (!searchTerm) return true;
    const search = searchTerm.toLowerCase();
    return (
      entry.page?.toLowerCase().includes(search) ||
      entry.title?.toLowerCase().includes(search) ||
      entry.description?.toLowerCase().includes(search)
    );
  });

  // Format date
  const formatDate = (dateString) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  // Truncate text
  const truncateText = (text, maxLength) => {
    if (!text) return '-';
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '...';
  };

  // Get page type badge
  const getPageTypeBadge = (page) => {
    if (page === 'home') {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-purple-100 text-purple-700 text-xs font-medium">
          <Globe className="h-3 w-3" />
          Home
        </span>
      );
    }
    if (page.includes(':')) {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-100 text-amber-700 text-xs font-medium">
          <FileText className="h-3 w-3" />
          Dynamic
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-blue-100 text-blue-700 text-xs font-medium">
        <FileText className="h-3 w-3" />
        Static
      </span>
    );
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-8 w-8 animate-spin text-[#301CA0]" />
          <p className="text-sm text-muted-foreground">Loading SEO entries...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#F1E2E2]">
        <div className="space-y-1">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-xl bg-gradient-to-br from-[#301CA0] to-[#2a1a8a] shadow-lg shadow-[#301CA0]/20">
              <Search className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold bg-gradient-to-r from-[#301CA0] to-[#2a1a8a] bg-clip-text text-transparent">
                SEO Management
              </h1>
              <p className="text-muted-foreground mt-1.5">
                Manage meta tags and SEO settings for all pages
              </p>
            </div>
          </div>
        </div>
        
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button
              onClick={() => setEditingEntry(null)}
              className="bg-gradient-to-r from-[#301CA0] to-[#2a1a8a] hover:from-[#2a1a8a] hover:to-[#301CA0] shadow-md shadow-[#301CA0]/20"
            >
              <Plus className="h-4 w-4 mr-2" />
              Add SEO Entry
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                {editingEntry ? 'Edit SEO Entry' : 'Create SEO Entry'}
              </DialogTitle>
              <DialogDescription>
                {editingEntry 
                  ? `Update SEO metadata for "${editingEntry.page}"`
                  : 'Add SEO metadata for a new page'}
              </DialogDescription>
            </DialogHeader>
            <SeoForm
              initialData={editingEntry}
              onSubmit={handleSubmit}
              onCancel={handleDialogClose}
              isLoading={isSaving}
              isEditing={!!editingEntry}
            />
          </DialogContent>
        </Dialog>
      </div>

      {/* Search and Filter */}
      <Card className="border-[#F1E2E2]">
        <CardContent className="pt-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by page key, title, or description..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Button
              variant="outline"
              onClick={() => loadSeoEntries(true)}
              disabled={refreshing}
              className="shrink-0"
            >
              <RefreshCw className={cn('h-4 w-4 mr-2', refreshing && 'animate-spin')} />
              Refresh
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* SEO Entries Table */}
      <Card className="border-[#F1E2E2]">
        <CardHeader className="border-b border-[#F1E2E2]">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>SEO Entries</CardTitle>
              <CardDescription>
                {filteredEntries.length} {filteredEntries.length === 1 ? 'entry' : 'entries'} found
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {filteredEntries.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <div className="p-4 rounded-full bg-[#F1E2E2]/50 mb-4">
                <AlertCircle className="h-8 w-8 text-muted-foreground" />
              </div>
              <h3 className="font-medium text-lg mb-1">No SEO entries found</h3>
              <p className="text-muted-foreground text-sm mb-4">
                {searchTerm 
                  ? 'Try adjusting your search term'
                  : 'Get started by adding your first SEO entry'}
              </p>
              {!searchTerm && (
                <Button
                  onClick={() => setIsDialogOpen(true)}
                  className="bg-gradient-to-r from-[#301CA0] to-[#2a1a8a]"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Add SEO Entry
                </Button>
              )}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="bg-[#F1E2E2]/30 hover:bg-[#F1E2E2]/30">
                    <TableHead className="font-semibold">Page Key</TableHead>
                    <TableHead className="font-semibold">Meta Title</TableHead>
                    <TableHead className="font-semibold hidden md:table-cell">Meta Description</TableHead>
                    <TableHead className="font-semibold text-center">Index</TableHead>
                    <TableHead className="font-semibold text-center">Follow</TableHead>
                    <TableHead className="font-semibold hidden lg:table-cell">Last Updated</TableHead>
                    <TableHead className="font-semibold text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredEntries.map((entry) => (
                    <TableRow 
                      key={entry._id || entry.page}
                      className="hover:bg-[#F1E2E2]/20 transition-colors"
                    >
                      <TableCell>
                        <div className="flex flex-col gap-1">
                          <span className="font-medium">{entry.page}</span>
                          {getPageTypeBadge(entry.page)}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="max-w-[200px]">
                          <span className="block truncate" title={entry.title}>
                            {truncateText(entry.title, 40)}
                          </span>
                          <span className="text-xs text-muted-foreground">
                            {entry.title?.length || 0}/70 chars
                          </span>
                        </div>
                      </TableCell>
                      <TableCell className="hidden md:table-cell">
                        <div className="max-w-[250px]">
                          <span className="block truncate text-sm text-muted-foreground" title={entry.description}>
                            {truncateText(entry.description, 50)}
                          </span>
                          <span className="text-xs text-muted-foreground">
                            {entry.description?.length || 0}/160 chars
                          </span>
                        </div>
                      </TableCell>
                      <TableCell className="text-center">
                        {entry.robots?.index !== false ? (
                          <CheckCircle2 className="h-5 w-5 text-emerald-600 mx-auto" />
                        ) : (
                          <XCircle className="h-5 w-5 text-red-500 mx-auto" />
                        )}
                      </TableCell>
                      <TableCell className="text-center">
                        {entry.robots?.follow !== false ? (
                          <CheckCircle2 className="h-5 w-5 text-emerald-600 mx-auto" />
                        ) : (
                          <XCircle className="h-5 w-5 text-red-500 mx-auto" />
                        )}
                      </TableCell>
                      <TableCell className="hidden lg:table-cell text-sm text-muted-foreground">
                        {formatDate(entry.updatedAt)}
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleEdit(entry)}
                          className="hover:bg-[#301CA0]/10 hover:text-[#301CA0]"
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Quick Tips Card */}
      <Card className="border-[#F1E2E2] bg-gradient-to-br from-[#301CA0]/5 to-transparent">
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Search className="h-4 w-4 text-[#301CA0]" />
            SEO Quick Tips
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li className="flex items-start gap-2">
              <span className="text-[#301CA0] font-bold">•</span>
              <span><strong>Meta Title:</strong> Keep it under 60 characters for best display in search results</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-[#301CA0] font-bold">•</span>
              <span><strong>Meta Description:</strong> Aim for 150-160 characters with a clear call-to-action</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-[#301CA0] font-bold">•</span>
              <span><strong>OG Image:</strong> Use 1200x630px images for optimal social media display</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-[#301CA0] font-bold">•</span>
              <span><strong>Dynamic Pages:</strong> Use format <code className="bg-muted px-1 rounded">type:slug</code> (e.g., <code className="bg-muted px-1 rounded">project:website-redesign</code>)</span>
            </li>
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
