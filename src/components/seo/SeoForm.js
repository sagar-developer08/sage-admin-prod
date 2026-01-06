'use client';

import { useState, useEffect } from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import {
  Loader2,
  X,
  Plus,
  Image as ImageIcon,
  Info,
  AlertCircle,
} from 'lucide-react';
import { cn } from '@/lib/utils';

// Common page key suggestions
const PAGE_KEY_SUGGESTIONS = [
  { value: 'home', label: 'Home Page', description: 'Main landing page' },
  { value: 'about', label: 'About Page', description: 'About us section' },
  { value: 'services', label: 'Services Page', description: 'Services listing' },
  { value: 'contact', label: 'Contact Page', description: 'Contact information' },
  { value: 'portfolio', label: 'Portfolio Page', description: 'Work showcase' },
  { value: 'blog', label: 'Blog Page', description: 'Blog listing' },
  { value: 'careers', label: 'Careers Page', description: 'Job listings' },
  { value: 'privacy', label: 'Privacy Policy', description: 'Privacy policy page' },
  { value: 'terms', label: 'Terms of Service', description: 'Terms and conditions' },
];

// Character limit configurations
const LIMITS = {
  title: 70,
  description: 160,
};

export default function SeoForm({
  initialData = null,
  onSubmit,
  onCancel,
  isLoading = false,
  isEditing = false,
}) {
  const [formData, setFormData] = useState({
    page: '',
    title: '',
    description: '',
    keywords: [],
    ogImage: '',
    robots: {
      index: true,
      follow: true,
    },
    canonicalUrl: '',
  });
  
  const [keywordInput, setKeywordInput] = useState('');
  const [errors, setErrors] = useState({});
  const [showSuggestions, setShowSuggestions] = useState(false);

  // Initialize form with existing data when editing
  useEffect(() => {
    if (initialData) {
      setFormData({
        page: initialData.page || '',
        title: initialData.title || '',
        description: initialData.description || '',
        keywords: initialData.keywords || [],
        ogImage: initialData.ogImage || '',
        robots: {
          index: initialData.robots?.index ?? true,
          follow: initialData.robots?.follow ?? true,
        },
        canonicalUrl: initialData.canonicalUrl || '',
      });
    }
  }, [initialData]);

  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;
    
    // Handle nested robots object
    if (name === 'robots.index' || name === 'robots.follow') {
      const field = name.split('.')[1];
      setFormData(prev => ({
        ...prev,
        robots: {
          ...prev.robots,
          [field]: !prev.robots[field],
        },
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value,
      }));
    }
    
    // Clear error when field is modified
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  // Handle page key selection from suggestions
  const handlePageKeySelect = (value) => {
    setFormData(prev => ({ ...prev, page: value }));
    setShowSuggestions(false);
    if (errors.page) {
      setErrors(prev => ({ ...prev, page: '' }));
    }
  };

  // Add keyword
  const addKeyword = () => {
    const trimmed = keywordInput.trim().toLowerCase();
    if (trimmed && !formData.keywords.includes(trimmed)) {
      setFormData(prev => ({
        ...prev,
        keywords: [...prev.keywords, trimmed],
      }));
      setKeywordInput('');
    }
  };

  // Handle keyword input keydown
  const handleKeywordKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      addKeyword();
    }
  };

  // Remove keyword
  const removeKeyword = (keywordToRemove) => {
    setFormData(prev => ({
      ...prev,
      keywords: prev.keywords.filter(k => k !== keywordToRemove),
    }));
  };

  // Parse comma-separated keywords
  const handleKeywordBlur = () => {
    if (keywordInput.includes(',')) {
      const newKeywords = keywordInput
        .split(',')
        .map(k => k.trim().toLowerCase())
        .filter(k => k && !formData.keywords.includes(k));
      
      if (newKeywords.length > 0) {
        setFormData(prev => ({
          ...prev,
          keywords: [...prev.keywords, ...newKeywords],
        }));
      }
      setKeywordInput('');
    } else if (keywordInput.trim()) {
      addKeyword();
    }
  };

  // Validate form
  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.page.trim()) {
      newErrors.page = 'Page key is required';
    } else if (!/^[a-z0-9_:-]+$/i.test(formData.page)) {
      newErrors.page = 'Page key can only contain letters, numbers, underscores, colons, and hyphens';
    }
    
    if (!formData.title.trim()) {
      newErrors.title = 'Meta title is required';
    } else if (formData.title.length > LIMITS.title) {
      newErrors.title = `Title must be ${LIMITS.title} characters or less`;
    }
    
    if (!formData.description.trim()) {
      newErrors.description = 'Meta description is required';
    } else if (formData.description.length > LIMITS.description) {
      newErrors.description = `Description must be ${LIMITS.description} characters or less`;
    }
    
    if (formData.ogImage && !isValidUrl(formData.ogImage)) {
      newErrors.ogImage = 'Please enter a valid URL';
    }
    
    if (formData.canonicalUrl && !isValidUrl(formData.canonicalUrl)) {
      newErrors.canonicalUrl = 'Please enter a valid URL';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // URL validation helper
  const isValidUrl = (string) => {
    try {
      new URL(string);
      return true;
    } catch (_) {
      return string.startsWith('/'); // Allow relative URLs starting with /
    }
  };

  // Handle form submission
  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }
    
    onSubmit(formData);
  };

  // Get character count color
  const getCharCountColor = (current, max) => {
    const ratio = current / max;
    if (ratio >= 1) return 'text-red-600';
    if (ratio >= 0.9) return 'text-amber-600';
    return 'text-muted-foreground';
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Page Key */}
      <div className="space-y-2">
        <Label htmlFor="page" className="flex items-center gap-2">
          Page Key <span className="text-red-500">*</span>
        </Label>
        <div className="relative">
          <Input
            id="page"
            name="page"
            value={formData.page}
            onChange={handleChange}
            onFocus={() => setShowSuggestions(true)}
            onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
            placeholder="e.g., home, about, project:my-project"
            disabled={isEditing}
            className={cn(
              isEditing && 'bg-muted cursor-not-allowed',
              errors.page && 'border-red-500'
            )}
          />
          
          {/* Page key suggestions dropdown */}
          {showSuggestions && !isEditing && (
            <Card className="absolute z-10 w-full mt-1 max-h-60 overflow-auto shadow-lg">
              <CardContent className="p-1">
                {PAGE_KEY_SUGGESTIONS.map((suggestion) => (
                  <button
                    key={suggestion.value}
                    type="button"
                    className="w-full text-left px-3 py-2 rounded-md hover:bg-[#F1E2E2]/50 transition-colors"
                    onMouseDown={() => handlePageKeySelect(suggestion.value)}
                  >
                    <div className="font-medium text-sm">{suggestion.label}</div>
                    <div className="text-xs text-muted-foreground">{suggestion.value}</div>
                  </button>
                ))}
              </CardContent>
            </Card>
          )}
        </div>
        {errors.page && (
          <p className="text-sm text-red-500 flex items-center gap-1">
            <AlertCircle className="h-3 w-3" />
            {errors.page}
          </p>
        )}
        <p className="text-xs text-muted-foreground flex items-center gap-1">
          <Info className="h-3 w-3" />
          Use format: <code className="bg-muted px-1 rounded">page</code> or <code className="bg-muted px-1 rounded">type:slug</code> for dynamic pages
        </p>
      </div>

      {/* Meta Title */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label htmlFor="title" className="flex items-center gap-2">
            Meta Title <span className="text-red-500">*</span>
          </Label>
          <span className={cn('text-xs', getCharCountColor(formData.title.length, LIMITS.title))}>
            {formData.title.length}/{LIMITS.title}
          </span>
        </div>
        <Input
          id="title"
          name="title"
          value={formData.title}
          onChange={handleChange}
          placeholder="Enter meta title (max 70 characters)"
          maxLength={LIMITS.title + 10}
          className={errors.title ? 'border-red-500' : ''}
        />
        {errors.title && (
          <p className="text-sm text-red-500 flex items-center gap-1">
            <AlertCircle className="h-3 w-3" />
            {errors.title}
          </p>
        )}
        <p className="text-xs text-muted-foreground flex items-center gap-1">
          <Info className="h-3 w-3" />
          Google typically displays ~55-60 characters in search results
        </p>
      </div>

      {/* Meta Description */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label htmlFor="description" className="flex items-center gap-2">
            Meta Description <span className="text-red-500">*</span>
          </Label>
          <span className={cn('text-xs', getCharCountColor(formData.description.length, LIMITS.description))}>
            {formData.description.length}/{LIMITS.description}
          </span>
        </div>
        <Textarea
          id="description"
          name="description"
          value={formData.description}
          onChange={handleChange}
          placeholder="Enter meta description (max 160 characters)"
          rows={3}
          maxLength={LIMITS.description + 20}
          className={errors.description ? 'border-red-500' : ''}
        />
        {errors.description && (
          <p className="text-sm text-red-500 flex items-center gap-1">
            <AlertCircle className="h-3 w-3" />
            {errors.description}
          </p>
        )}
        <p className="text-xs text-muted-foreground flex items-center gap-1">
          <Info className="h-3 w-3" />
          Google typically displays ~155-160 characters in search results
        </p>
      </div>

      {/* Keywords */}
      <div className="space-y-2">
        <Label htmlFor="keywords">Keywords</Label>
        <div className="flex gap-2">
          <Input
            id="keywords"
            value={keywordInput}
            onChange={(e) => setKeywordInput(e.target.value)}
            onKeyDown={handleKeywordKeyDown}
            onBlur={handleKeywordBlur}
            placeholder="Type keyword and press Enter or comma"
            className="flex-1"
          />
          <Button 
            type="button" 
            variant="outline" 
            size="icon"
            onClick={addKeyword}
            disabled={!keywordInput.trim()}
          >
            <Plus className="h-4 w-4" />
          </Button>
        </div>
        
        {/* Keywords list */}
        {formData.keywords.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-2">
            {formData.keywords.map((keyword, index) => (
              <span
                key={index}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#301CA0]/10 text-[#301CA0] text-sm"
              >
                {keyword}
                <button
                  type="button"
                  onClick={() => removeKeyword(keyword)}
                  className="hover:bg-[#301CA0]/20 rounded-full p-0.5 transition-colors"
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            ))}
          </div>
        )}
        <p className="text-xs text-muted-foreground flex items-center gap-1">
          <Info className="h-3 w-3" />
          Press Enter or comma to add keywords. Note: Keywords meta tag has limited SEO impact
        </p>
      </div>

      {/* OG Image URL */}
      <div className="space-y-2">
        <Label htmlFor="ogImage">OG Image URL</Label>
        <Input
          id="ogImage"
          name="ogImage"
          value={formData.ogImage}
          onChange={handleChange}
          placeholder="https://example.com/og-image.jpg"
          className={errors.ogImage ? 'border-red-500' : ''}
        />
        {errors.ogImage && (
          <p className="text-sm text-red-500 flex items-center gap-1">
            <AlertCircle className="h-3 w-3" />
            {errors.ogImage}
          </p>
        )}
        
        {/* Image preview */}
        {formData.ogImage && !errors.ogImage && (
          <div className="mt-2 relative">
            <div className="aspect-[1.91/1] max-w-xs rounded-lg border bg-muted overflow-hidden">
              <img
                src={formData.ogImage}
                alt="OG Image Preview"
                className="w-full h-full object-cover"
                onError={(e) => {
                  e.target.style.display = 'none';
                  e.target.nextSibling.style.display = 'flex';
                }}
              />
              <div className="hidden absolute inset-0 items-center justify-center bg-muted text-muted-foreground">
                <ImageIcon className="h-8 w-8" />
              </div>
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Recommended size: 1200x630 pixels
            </p>
          </div>
        )}
        <p className="text-xs text-muted-foreground flex items-center gap-1">
          <Info className="h-3 w-3" />
          Image shown when shared on social media (Facebook, Twitter, LinkedIn)
        </p>
      </div>

      {/* Canonical URL */}
      <div className="space-y-2">
        <Label htmlFor="canonicalUrl">Canonical URL</Label>
        <Input
          id="canonicalUrl"
          name="canonicalUrl"
          value={formData.canonicalUrl}
          onChange={handleChange}
          placeholder="https://example.com/page"
          className={errors.canonicalUrl ? 'border-red-500' : ''}
        />
        {errors.canonicalUrl && (
          <p className="text-sm text-red-500 flex items-center gap-1">
            <AlertCircle className="h-3 w-3" />
            {errors.canonicalUrl}
          </p>
        )}
        <p className="text-xs text-muted-foreground flex items-center gap-1">
          <Info className="h-3 w-3" />
          Specify the preferred URL for this page to avoid duplicate content issues
        </p>
      </div>

      {/* Robots Controls */}
      <Card className="border-[#F1E2E2]">
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Robots Directives</CardTitle>
          <CardDescription>
            Control how search engines index and follow links on this page
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <Label htmlFor="robots.index" className="cursor-pointer">
                Allow Indexing
              </Label>
              <p className="text-xs text-muted-foreground">
                Allow search engines to index this page
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={formData.robots.index}
              onClick={() => handleChange({ target: { name: 'robots.index' } })}
              className={cn(
                'relative inline-flex h-6 w-11 items-center rounded-full transition-colors',
                formData.robots.index ? 'bg-[#301CA0]' : 'bg-gray-200 dark:bg-gray-700'
              )}
            >
              <span
                className={cn(
                  'inline-block h-4 w-4 rounded-full bg-white shadow-sm transition-transform',
                  formData.robots.index ? 'translate-x-6' : 'translate-x-1'
                )}
              />
            </button>
          </div>
          
          <div className="flex items-center justify-between">
            <div>
              <Label htmlFor="robots.follow" className="cursor-pointer">
                Follow Links
              </Label>
              <p className="text-xs text-muted-foreground">
                Allow search engines to follow links on this page
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={formData.robots.follow}
              onClick={() => handleChange({ target: { name: 'robots.follow' } })}
              className={cn(
                'relative inline-flex h-6 w-11 items-center rounded-full transition-colors',
                formData.robots.follow ? 'bg-[#301CA0]' : 'bg-gray-200 dark:bg-gray-700'
              )}
            >
              <span
                className={cn(
                  'inline-block h-4 w-4 rounded-full bg-white shadow-sm transition-transform',
                  formData.robots.follow ? 'translate-x-6' : 'translate-x-1'
                )}
              />
            </button>
          </div>
          
          {/* Robots preview */}
          <div className="pt-2 border-t">
            <p className="text-xs text-muted-foreground">
              Robots meta tag preview:
            </p>
            <code className="text-xs bg-muted px-2 py-1 rounded mt-1 inline-block">
              {formData.robots.index ? 'index' : 'noindex'}, {formData.robots.follow ? 'follow' : 'nofollow'}
            </code>
          </div>
        </CardContent>
      </Card>

      {/* Form Actions */}
      <div className="flex items-center gap-3 pt-4 border-t">
        <Button
          type="submit"
          disabled={isLoading}
          className="bg-gradient-to-r from-[#301CA0] to-[#2a1a8a] hover:from-[#2a1a8a] hover:to-[#301CA0]"
        >
          {isLoading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin mr-2" />
              Saving...
            </>
          ) : (
            isEditing ? 'Update SEO Entry' : 'Create SEO Entry'
          )}
        </Button>
        {onCancel && (
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancel
          </Button>
        )}
      </div>
    </form>
  );
}
