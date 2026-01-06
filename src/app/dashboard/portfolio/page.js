'use client';

import { useState, useEffect } from 'react';
import { portfolioAPI } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { FileUpload } from '@/components/ui/file-upload';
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
import { Plus, Edit, Trash2, Image as ImageIcon, Info, X } from 'lucide-react';

export default function PortfolioPage() {
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [portfolioData, setPortfolioData] = useState(null);
  const [recentWork, setRecentWork] = useState({
    heading: 'Featured Work',
    subheading: 'Excellency in creative designs',
    services: [],
  });
  const [serviceInput, setServiceInput] = useState('');
  const [projects, setProjects] = useState([]);
  const [editingProject, setEditingProject] = useState(null);
  const [projectDialogOpen, setProjectDialogOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('basic');
  const [detailSectionsRaw, setDetailSectionsRaw] = useState('');
  const [detailSectionsError, setDetailSectionsError] = useState('');
  const [projectForm, setProjectForm] = useState({
    title: '',
    slug: '',
    year: new Date().getFullYear(),
    category: '',
    imageUrl: '',
    serviceLabel: '',
    client: '',
    detailDate: '',
    technologies: [],
    overviewTitle: '',
    overviewText: '',
    featureList: [],
    galleryImages: [],
    detailSections: [],
    finalImageUrl: '',
  });
  const [projectFiles, setProjectFiles] = useState({
    mainImage: null,
    galleryImages: [],
    finalImage: null,
  });

  useEffect(() => {
    loadPortfolioData();
  }, []);

  const loadPortfolioData = async () => {
    setLoading(true);
    try {
      const data = await portfolioAPI.get();
      console.log('Portfolio data loaded:', data);
      
      // Handle both array and single object responses
      const portfolio = Array.isArray(data) ? data[0] : data;
      
      if (portfolio && (portfolio._id || portfolio.projects)) {
        setPortfolioData(portfolio);
        const loadedRecentWork = portfolio.recentWork || {
          heading: 'Featured Work',
          subheading: 'Excellency in creative designs',
          services: [],
        };
        // Ensure services is always an array
        if (!Array.isArray(loadedRecentWork.services)) {
          loadedRecentWork.services = [];
        }
        setRecentWork(loadedRecentWork);
        const projectsList = portfolio.projects || [];
        setProjects(projectsList);
        setServiceInput(''); // Reset service input when loading
        
        // Log merged info if available
        if (portfolio.totalPortfolios && portfolio.totalPortfolios > 1) {
          console.log(`Merged ${portfolio.totalPortfolios} portfolio documents with ${projectsList.length} total projects`);
        } else {
          console.log(`Loaded ${projectsList.length} project(s) from portfolio`);
        }
      } else {
        // No portfolio data found, reset to defaults
        setPortfolioData(null);
        setProjects([]);
        setRecentWork({
          heading: 'Featured Work',
          subheading: 'Excellency in creative designs',
          services: [],
        });
        setServiceInput('');
        console.log('No portfolio data found');
      }
    } catch (error) {
      console.error('Error loading portfolio data:', error);
      // Reset to defaults on error
      setPortfolioData(null);
      setProjects([]);
      setRecentWork({
        heading: 'Featured Work',
        subheading: 'Excellency in creative designs',
        services: [],
      });
      setServiceInput('');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveRecentWork = async () => {
    setSaving(true);
    try {
      const validRecentWork = {
        heading: recentWork.heading || 'Featured Work',
        subheading: recentWork.subheading || 'Excellency in creative designs',
        services: typeof recentWork.services === 'string'
          ? recentWork.services.split(',').map((s) => s.trim()).filter(Boolean)
          : (recentWork.services || []),
      };

      const validProjects = projects.map((p) => {
        const { _id, ...rest } = p;
        const isValidObjectId = _id && /^[a-f\d]{24}$/i.test(_id);
        return {
          ...(isValidObjectId ? { _id } : {}),
          ...rest,
          slug: p.slug || p.title?.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '') || '',
        };
      });

      const updateData = {
        recentWork: validRecentWork,
        projects: validProjects,
      };

      if (portfolioData?._id) {
        await portfolioAPI.update(portfolioData._id, updateData);
      } else {
        await portfolioAPI.create(updateData);
      }
      alert('Portfolio data saved successfully!');
      await loadPortfolioData();
    } catch (error) {
      console.error('Error saving portfolio data:', error);
      alert('Error saving portfolio data: ' + (error.response?.data?.message || error.message));
    } finally {
      setSaving(false);
    }
  };

  const handleAddProject = () => {
    setEditingProject(null);
    setActiveTab('basic');
    setProjectForm({
      title: '',
      slug: '',
      year: new Date().getFullYear(),
      category: '',
      imageUrl: '',
      serviceLabel: '',
      client: '',
      detailDate: '',
      technologies: [],
      overviewTitle: '',
      overviewText: '',
      featureList: [],
      galleryImages: [],
      detailSections: [],
      finalImageUrl: '',
    });
    setProjectFiles({
      mainImage: null,
      galleryImages: [],
      finalImage: null,
    });
    setDetailSectionsRaw('');
    setDetailSectionsError('');
    setProjectDialogOpen(true);
  };

  const handleEditProject = (project) => {
    setEditingProject(project);
    setActiveTab('basic');
    const detailSections = project.detailSections || [];
    setProjectForm({
      title: project.title || '',
      slug: project.slug || '',
      year: project.year || new Date().getFullYear(),
      category: project.category || '',
      imageUrl: project.imageUrl || '',
      serviceLabel: project.serviceLabel || '',
      client: project.client || '',
      detailDate: project.detailDate || '',
      technologies: project.technologies || [],
      overviewTitle: project.overviewTitle || '',
      overviewText: project.overviewText || '',
      featureList: project.featureList || [],
      galleryImages: project.galleryImages || [],
      detailSections: detailSections,
      finalImageUrl: project.finalImageUrl || '',
    });
    setProjectFiles({
      mainImage: null,
      galleryImages: [],
      finalImage: null,
    });
    setDetailSectionsRaw(JSON.stringify(detailSections, null, 2));
    setDetailSectionsError('');
    setProjectDialogOpen(true);
  };

  const handleSaveProject = async () => {
    // Validate and parse detail sections before saving
    let finalDetailSections = projectForm.detailSections || [];
    if (detailSectionsRaw.trim() !== '') {
      try {
        const parsed = JSON.parse(detailSectionsRaw);
        if (Array.isArray(parsed)) {
          const isValid = parsed.every(item => 
            typeof item === 'object' && 
            item !== null && 
            'title' in item && 
            'text' in item
          );
          if (isValid) {
            finalDetailSections = parsed;
          } else {
            alert('Please fix the Detail Sections JSON format. Each section must have "title" and "text" properties.');
            return;
          }
        } else {
          alert('Detail Sections must be an array.');
          return;
        }
      } catch (err) {
        alert('Invalid JSON in Detail Sections. Please fix the format before saving.');
        return;
      }
    }
    
    const projectSlug = projectForm.slug || projectForm.title?.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '') || '';
    
    const projectData = {
      ...projectForm,
      slug: projectSlug,
      detailSections: finalDetailSections,
    };

    const updatedProjects = editingProject
      ? projects.map((p) => (p._id === editingProject._id ? { ...p, ...projectData } : p))
      : [...projects, { ...projectData, _id: `temp_${Date.now()}` }];
    
    // Find the index of the project being edited/added
    const projectIndex = editingProject 
      ? projects.findIndex(p => p._id === editingProject._id)
      : updatedProjects.length - 1;

    // Prepare payload
    const payload = {
      recentWork: {
        heading: recentWork.heading || 'Featured Work',
        subheading: recentWork.subheading || 'Excellency in creative designs',
        services: typeof recentWork.services === 'string'
          ? recentWork.services.split(',').map((s) => s.trim()).filter(Boolean)
          : (recentWork.services || []),
      },
      projects: updatedProjects.map((p) => {
        const { _id, ...rest } = p;
        const isValidObjectId = _id && /^[a-f\d]{24}$/i.test(_id);
        return {
          ...(isValidObjectId ? { _id } : {}),
          ...rest,
          slug: p.slug || p.title?.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '') || '',
        };
      }),
    };

    setSaving(true);
    try {
      // Create FormData for file uploads
      const formData = new FormData();
      
      // Add main project image if uploaded
      if (projectFiles.mainImage) {
        formData.append(`projectImage_${projectIndex}`, projectFiles.mainImage);
      }
      
      // Add gallery images
      projectFiles.galleryImages.forEach((file, idx) => {
        formData.append(`galleryImage_${projectIndex}_${idx}`, file);
      });
      
      // Add final image if uploaded (add to gallery)
      if (projectFiles.finalImage) {
        formData.append(`galleryImage_${projectIndex}_${projectFiles.galleryImages.length}`, projectFiles.finalImage);
      }
      
      // Append payload as JSON string
      formData.append('payload', JSON.stringify(payload));
      
      // Get API URL
      const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080/api';
      const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
      
      // Send request with FormData
      const url = portfolioData?._id 
        ? `${API_BASE_URL}/portfolio/${portfolioData._id}`
        : `${API_BASE_URL}/portfolio`;
      
      const method = portfolioData?._id ? 'PUT' : 'POST';
      
      const response = await fetch(url, {
        method,
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
          // Don't set Content-Type header - browser will set it with boundary
        },
        body: formData,
      });
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ message: 'Failed to save project' }));
        throw new Error(errorData.message || 'Failed to save project');
      }
      
      const result = await response.json();
      
      alert('Project saved successfully!');
      setProjectDialogOpen(false);
      setProjectFiles({
        mainImage: null,
        galleryImages: [],
        finalImage: null,
      });
      await loadPortfolioData();
    } catch (error) {
      console.error('Error saving project:', error);
      alert('Error saving project: ' + (error.message || 'Unknown error'));
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteProject = async (projectId) => {
    if (confirm('Are you sure you want to delete this project?')) {
      const updatedProjects = projects.filter((p) => p._id !== projectId);
      setProjects(updatedProjects);
      
      // Auto-save
    setSaving(true);
    try {
      const validRecentWork = {
          heading: recentWork.heading || 'Featured Work',
          subheading: recentWork.subheading || 'Excellency in creative designs',
        services: typeof recentWork.services === 'string'
          ? recentWork.services.split(',').map((s) => s.trim()).filter(Boolean)
          : (recentWork.services || []),
      };

      const updateData = {
        recentWork: validRecentWork,
        projects: updatedProjects.map((p) => {
          const { _id, ...rest } = p;
          const isValidObjectId = _id && /^[a-f\d]{24}$/i.test(_id);
          return {
            ...(isValidObjectId ? { _id } : {}),
            ...rest,
            slug: p.slug || p.title?.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '') || '',
          };
        }),
      };

      if (portfolioData?._id) {
        await portfolioAPI.update(portfolioData._id, updateData);
      } else {
        await portfolioAPI.create(updateData);
      }
      await loadPortfolioData();
    } catch (error) {
        console.error('Error deleting project:', error);
        alert('Error deleting project: ' + (error.response?.data?.message || error.message));
    } finally {
      setSaving(false);
    }
    }
  };

  const updateField = (field, value) => {
    setProjectForm({ ...projectForm, [field]: value });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Portfolio Management</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-2">
            Manage your portfolio projects and featured work section
          </p>
        </div>
        <Button onClick={handleSaveRecentWork} disabled={saving}>
          {saving ? 'Saving...' : 'Save All Changes'}
        </Button>
      </div>

      <div className="space-y-6">
        {/* Recent Work Section */}
        <Card>
          <CardHeader>
            <CardTitle>Featured Work Section Header</CardTitle>
            <CardDescription>
              Configure the heading and subheading that appears above your portfolio projects on the home page
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="heading">Section Heading</Label>
              <Input
                id="heading"
                value={recentWork.heading}
                onChange={(e) => setRecentWork({ ...recentWork, heading: e.target.value })}
                placeholder="Featured Work"
              />
              <p className="text-xs text-gray-500 mt-1">This appears as the main title</p>
            </div>
            <div>
              <Label htmlFor="subheading">Section Subheading</Label>
              <Input
                id="subheading"
                value={recentWork.subheading}
                onChange={(e) => setRecentWork({ ...recentWork, subheading: e.target.value })}
                placeholder="Excellency in creative designs"
              />
              <p className="text-xs text-gray-500 mt-1">This appears below the heading</p>
            </div>
            <div>
              <Label htmlFor="services">Services Tags</Label>
              <div className="flex gap-2">
              <Input
                  id="services"
                  value={serviceInput}
                  onChange={(e) => setServiceInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ',') {
                      e.preventDefault();
                      const trimmed = serviceInput.trim();
                      if (trimmed && (!recentWork.services || !Array.isArray(recentWork.services) || !recentWork.services.includes(trimmed))) {
                        setRecentWork({
                          ...recentWork,
                          services: [...(recentWork.services || []), trimmed],
                        });
                        setServiceInput('');
                      }
                    }
                  }}
                  onBlur={() => {
                    const trimmed = serviceInput.trim();
                    if (trimmed && (!recentWork.services || !Array.isArray(recentWork.services) || !recentWork.services.includes(trimmed))) {
                      setRecentWork({
                        ...recentWork,
                        services: [...(recentWork.services || []), trimmed],
                      });
                      setServiceInput('');
                    }
                  }}
                  placeholder="Type service and press Enter or comma"
                  className="flex-1"
                />
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  onClick={() => {
                    const trimmed = serviceInput.trim();
                    if (trimmed && (!recentWork.services || !Array.isArray(recentWork.services) || !recentWork.services.includes(trimmed))) {
                      setRecentWork({
                        ...recentWork,
                        services: [...(recentWork.services || []), trimmed],
                      });
                      setServiceInput('');
                    }
                  }}
                  disabled={!serviceInput.trim()}
                >
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
              
              {/* Services tags display */}
              {recentWork.services && Array.isArray(recentWork.services) && recentWork.services.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-2">
                  {recentWork.services.map((service, index) => (
                    <span
                      key={index}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#301CA0]/10 text-[#301CA0] text-sm"
                    >
                      {service}
                      <button
                        type="button"
                        onClick={() => {
                          setRecentWork({
                            ...recentWork,
                            services: (recentWork.services || []).filter((_, i) => i !== index),
                          });
                        }}
                        className="hover:bg-[#301CA0]/20 rounded-full p-0.5 transition-colors"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </span>
                  ))}
                </div>
              )}
              <p className="text-xs text-gray-500 mt-1 flex items-center gap-1">
                <Info className="h-3 w-3" />
                Press Enter or comma to add a service tag. Click X to remove.
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Projects Section */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Portfolio Projects</CardTitle>
              <CardDescription>
                Add and manage your portfolio projects. These appear on both the home page and portfolio page.
              </CardDescription>
            </div>
            <Dialog open={projectDialogOpen} onOpenChange={setProjectDialogOpen}>
              <DialogTrigger asChild>
                <Button onClick={handleAddProject}>
                  <Plus className="h-4 w-4 mr-2" />
                  Add Project
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>
                    {editingProject ? 'Edit Project' : 'Add New Project'}
                  </DialogTitle>
                  <DialogDescription>
                    Fill in the project details. Use the tabs to organize different sections.
                  </DialogDescription>
                </DialogHeader>
                
                <Tabs value={activeTab} onValueChange={setActiveTab} className="mt-4">
                  <TabsList className="grid w-full grid-cols-3">
                    <TabsTrigger value="basic">Basic Info</TabsTrigger>
                    <TabsTrigger value="details">Project Details</TabsTrigger>
                    <TabsTrigger value="media">Media & Images</TabsTrigger>
                  </TabsList>

                  {/* Basic Info Tab */}
                  <TabsContent value="basic" className="space-y-4 mt-4">
                    <div className="bg-blue-50 dark:bg-blue-900/20 p-3 rounded-lg flex items-start gap-2">
                      <Info className="h-5 w-5 text-blue-600 dark:text-blue-400 mt-0.5 flex-shrink-0" />
                      <p className="text-sm text-blue-800 dark:text-blue-200">
                        Basic information is required and appears on the home page project cards.
                      </p>
                    </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                        <Label htmlFor="title">Project Title *</Label>
                      <Input
                          id="title"
                        value={projectForm.title}
                          onChange={(e) => updateField('title', e.target.value)}
                          placeholder="e.g., Panda Automap"
                      />
                        <p className="text-xs text-gray-500 mt-1">The name of your project</p>
                    </div>
                    <div>
                        <Label htmlFor="slug">URL Slug</Label>
                      <Input
                          id="slug"
                        value={projectForm.slug}
                          onChange={(e) => updateField('slug', e.target.value)}
                          placeholder="auto-generated from title"
                      />
                        <p className="text-xs text-gray-500 mt-1">Leave empty to auto-generate from title</p>
                      </div>
                    </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                        <Label htmlFor="year">Year *</Label>
                      <Input
                          id="year"
                        type="number"
                        value={projectForm.year}
                          onChange={(e) => updateField('year', parseInt(e.target.value) || new Date().getFullYear())}
                      />
                    </div>
                    <div>
                        <Label htmlFor="category">Category *</Label>
                      <Input
                          id="category"
                        value={projectForm.category}
                          onChange={(e) => updateField('category', e.target.value)}
                          placeholder="e.g., Development, Design, Marketing"
                      />
                        <p className="text-xs text-gray-500 mt-1">Appears as a tag on project cards</p>
                      </div>
                    </div>

                    <div>
                      <Label htmlFor="mainImageUrl">Main Image URL</Label>
                      <Input
                        id="mainImageUrl"
                        value={projectForm.imageUrl}
                        onChange={(e) => updateField('imageUrl', e.target.value)}
                        placeholder="https://example.com/image.jpg"
                      />
                      <p className="text-xs text-gray-500 mt-1">Or upload an image in the Media tab</p>
                    </div>
                  </TabsContent>

                  {/* Project Details Tab */}
                  <TabsContent value="details" className="space-y-4 mt-4">
                    <div className="bg-green-50 dark:bg-green-900/20 p-3 rounded-lg flex items-start gap-2">
                      <Info className="h-5 w-5 text-green-600 dark:text-green-400 mt-0.5 flex-shrink-0" />
                      <p className="text-sm text-green-800 dark:text-green-200">
                        Detailed information appears on the project detail page. All fields are optional.
                      </p>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="serviceLabel">Service Label</Label>
                        <Input
                          id="serviceLabel"
                          value={projectForm.serviceLabel}
                          onChange={(e) => updateField('serviceLabel', e.target.value)}
                          placeholder="e.g., Visual Identity, Branding"
                        />
                        <p className="text-xs text-gray-500 mt-1">Shown in project details</p>
                    </div>
                    <div>
                        <Label htmlFor="client">Client Name</Label>
                      <Input
                          id="client"
                        value={projectForm.client}
                          onChange={(e) => updateField('client', e.target.value)}
                          placeholder="e.g., Softakey Digital Agency"
                      />
                    </div>
                  </div>

                    <div className="grid grid-cols-2 gap-4">
                  <div>
                        <Label htmlFor="detailDate">Project Date</Label>
                    <Input
                          id="detailDate"
                      value={projectForm.detailDate}
                          onChange={(e) => updateField('detailDate', e.target.value)}
                          placeholder="e.g., January 2025"
                    />
                  </div>
                  <div>
                        <Label htmlFor="technologies">Technologies</Label>
                    <Input
                          id="technologies"
                      value={
                        Array.isArray(projectForm.technologies)
                          ? projectForm.technologies.join(', ')
                          : projectForm.technologies
                      }
                      onChange={(e) =>
                            updateField('technologies', e.target.value.split(',').map((t) => t.trim()).filter(Boolean))
                      }
                          placeholder="e.g., Figma, WordPress, React"
                    />
                        <p className="text-xs text-gray-500 mt-1">Comma-separated list</p>
                      </div>
                  </div>

                  <div>
                      <Label htmlFor="overviewTitle">Overview Title</Label>
                    <Input
                        id="overviewTitle"
                      value={projectForm.overviewTitle}
                        onChange={(e) => updateField('overviewTitle', e.target.value)}
                        placeholder="e.g., Build streamline and evolve together with solution"
                    />
                  </div>

                  <div>
                      <Label htmlFor="overviewText">Overview Description</Label>
                    <Textarea
                        id="overviewText"
                      value={projectForm.overviewText}
                        onChange={(e) => updateField('overviewText', e.target.value)}
                        rows={4}
                        placeholder="Describe your project..."
                    />
                  </div>

                  <div>
                      <Label htmlFor="featureList">Feature List</Label>
                    <Textarea
                        id="featureList"
                      value={
                        Array.isArray(projectForm.featureList)
                          ? projectForm.featureList.join('\n')
                          : projectForm.featureList
                      }
                      onChange={(e) =>
                          updateField('featureList', e.target.value.split('\n').filter((f) => f.trim()))
                      }
                        rows={4}
                        placeholder="Brand Development&#10;UX/UI Design&#10;Front-end Development"
                    />
                      <p className="text-xs text-gray-500 mt-1">One feature per line</p>
                  </div>

                  <div>
                      <Label htmlFor="detailSections">Detail Sections (JSON)</Label>
                    <Textarea
                        id="detailSections"
                        value={detailSectionsRaw !== '' ? detailSectionsRaw : JSON.stringify(projectForm.detailSections || [], null, 2)}
                        onChange={(e) => {
                          const value = e.target.value;
                          setDetailSectionsRaw(value);
                          
                          // Try to parse JSON
                          if (value.trim() === '') {
                            setDetailSectionsError('');
                            updateField('detailSections', []);
                            return;
                          }
                          
                          try {
                            const sections = JSON.parse(value);
                            // Validate it's an array
                            if (Array.isArray(sections)) {
                              // Validate each item has title and text
                              const isValid = sections.every(item => 
                                typeof item === 'object' && 
                                item !== null && 
                                'title' in item && 
                                'text' in item
                              );
                              
                              if (isValid) {
                                setDetailSectionsError('');
                                updateField('detailSections', sections);
                              } else {
                                setDetailSectionsError('Each section must have "title" and "text" properties');
                              }
                            } else {
                              setDetailSectionsError('Must be an array of objects');
                            }
                          } catch (err) {
                            // Allow invalid JSON while typing, but show error
                            setDetailSectionsError('Invalid JSON format. Please check your syntax.');
                          }
                        }}
                        onBlur={() => {
                          // On blur, try to fix common issues or show error
                          if (detailSectionsRaw.trim() === '') {
                            setDetailSectionsRaw('');
                            setDetailSectionsError('');
                            return;
                          }
                          
                          try {
                            const sections = JSON.parse(detailSectionsRaw);
                            if (Array.isArray(sections)) {
                              const isValid = sections.every(item => 
                                typeof item === 'object' && 
                                item !== null && 
                                'title' in item && 
                                'text' in item
                              );
                              if (isValid) {
                                setDetailSectionsError('');
                                // Format it nicely
                                setDetailSectionsRaw(JSON.stringify(sections, null, 2));
                              }
                            }
                          } catch (err) {
                            // Keep error message
                          }
                        }}
                        rows={8}
                        placeholder='[{"title": "Visual Hierarchy", "text": "Description here"}, {"title": "Components", "text": "Another description"}]'
                        className={detailSectionsError ? 'border-red-500 focus-visible:border-red-500' : ''}
                      />
                      {detailSectionsError && (
                        <p className="text-xs text-red-500 mt-1 flex items-center gap-1">
                          <Info className="h-3 w-3" />
                          {detailSectionsError}
                        </p>
                      )}
                      {!detailSectionsError && (
                        <p className="text-xs text-gray-500 mt-1">
                          Optional: Add custom detail sections. Format: Array of objects with "title" and "text". You can paste JSON here.
                        </p>
                      )}
                    </div>
                  </TabsContent>

                  {/* Media Tab */}
                  <TabsContent value="media" className="space-y-4 mt-4">
                    <div className="bg-purple-50 dark:bg-purple-900/20 p-3 rounded-lg flex items-start gap-2">
                      <Info className="h-5 w-5 text-purple-600 dark:text-purple-400 mt-0.5 flex-shrink-0" />
                      <p className="text-sm text-purple-800 dark:text-purple-200">
                        Upload images for your project. Main image appears on cards, gallery images appear on the detail page.
                      </p>
                    </div>

                    <div>
                      <Label>Main Project Image</Label>
                      <FileUpload
                        accept="image/*"
                        type="image"
                      value={
                          projectFiles.mainImage 
                            ? URL.createObjectURL(projectFiles.mainImage)
                            : projectForm.imageUrl
                        }
                        onChange={(file) => {
                          if (file) {
                            setProjectFiles({ ...projectFiles, mainImage: file });
                            // Clear URL if file is uploaded
                            updateField('imageUrl', '');
                          }
                        }}
                        onRemove={() => {
                          setProjectFiles({ ...projectFiles, mainImage: null });
                          updateField('imageUrl', '');
                        }}
                        fieldName="projectImage"
                      />
                      <div className="mt-2">
                        <Label htmlFor="mainImageUrl" className="text-xs text-gray-600">Or enter image URL:</Label>
                        <Input
                          id="mainImageUrl"
                          value={projectFiles.mainImage ? '' : projectForm.imageUrl}
                          onChange={(e) => {
                            updateField('imageUrl', e.target.value);
                            // Clear file if URL is entered
                            if (e.target.value) {
                              setProjectFiles({ ...projectFiles, mainImage: null });
                            }
                          }}
                          placeholder="https://example.com/image.jpg"
                          className="mt-1"
                          disabled={!!projectFiles.mainImage}
                    />
                  </div>
                      <p className="text-xs text-gray-500 mt-1">Upload an image file or enter an image URL</p>
                    </div>

                  <div>
                      <Label>Gallery Images</Label>
                      <div className="space-y-2">
                        {/* Show existing gallery image URLs */}
                        {projectForm.galleryImages.filter(url => typeof url === 'string').map((url, idx) => (
                          <div key={`url-${idx}`} className="flex items-center gap-2 p-2 border rounded">
                            <ImageIcon className="h-4 w-4" />
                            <span className="text-sm flex-1 truncate">{url}</span>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => {
                                const newGallery = projectForm.galleryImages.filter((_, i) => i !== idx);
                                updateField('galleryImages', newGallery);
                              }}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        ))}
                        {/* Show uploaded files waiting to be saved */}
                        {projectFiles.galleryImages.map((file, idx) => (
                          <div key={`file-${idx}`} className="flex items-center gap-2 p-2 border rounded bg-blue-50">
                            <ImageIcon className="h-4 w-4" />
                            <span className="text-sm flex-1 truncate">{file.name}</span>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => {
                                const newFiles = projectFiles.galleryImages.filter((_, i) => i !== idx);
                                setProjectFiles({ ...projectFiles, galleryImages: newFiles });
                              }}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        ))}
                        <FileUpload
                          accept="image/*"
                          type="image"
                          onChange={(file) => {
                            if (file) {
                              setProjectFiles({
                                ...projectFiles,
                                galleryImages: [...projectFiles.galleryImages, file],
                              });
                            }
                          }}
                          fieldName="galleryImage"
                        />
                        <div className="mt-2">
                          <Label htmlFor="galleryImageUrl" className="text-xs text-gray-600">Or add image URL:</Label>
                          <div className="flex gap-2 mt-1">
                            <Input
                              id="galleryImageUrl"
                              placeholder="https://example.com/image.jpg"
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                  e.preventDefault();
                                  const url = e.target.value.trim();
                                  if (url && !projectForm.galleryImages.includes(url)) {
                                    updateField('galleryImages', [...projectForm.galleryImages, url]);
                                    e.target.value = '';
                                  }
                                }
                              }}
                            />
                            <Button
                              type="button"
                              variant="outline"
                              onClick={(e) => {
                                const input = document.getElementById('galleryImageUrl');
                                const url = input.value.trim();
                                if (url && !projectForm.galleryImages.includes(url)) {
                                  updateField('galleryImages', [...projectForm.galleryImages, url]);
                                  input.value = '';
                                }
                              }}
                            >
                              <Plus className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      </div>
                      <p className="text-xs text-gray-500 mt-1">
                        Upload multiple images or add URLs. These appear in the gallery section on the detail page (max 6)
                      </p>
                  </div>

                  <div>
                      <Label>Final Image</Label>
                      <FileUpload
                        accept="image/*"
                        type="image"
                        value={
                          projectFiles.finalImage 
                            ? URL.createObjectURL(projectFiles.finalImage)
                            : projectForm.finalImageUrl
                        }
                        onChange={(file) => {
                          if (file) {
                            setProjectFiles({ ...projectFiles, finalImage: file });
                            updateField('finalImageUrl', '');
                          }
                        }}
                        onRemove={() => {
                          setProjectFiles({ ...projectFiles, finalImage: null });
                          updateField('finalImageUrl', '');
                        }}
                        fieldName="finalImage"
                      />
                      <div className="mt-2">
                        <Label htmlFor="finalImageUrl" className="text-xs text-gray-600">Or enter image URL:</Label>
                    <Input
                          id="finalImageUrl"
                          value={projectFiles.finalImage ? '' : projectForm.finalImageUrl}
                          onChange={(e) => {
                            updateField('finalImageUrl', e.target.value);
                            if (e.target.value) {
                              setProjectFiles({ ...projectFiles, finalImage: null });
                            }
                          }}
                          placeholder="https://example.com/final-image.jpg"
                          className="mt-1"
                          disabled={!!projectFiles.finalImage}
                    />
                  </div>
                      <p className="text-xs text-gray-500 mt-1">Optional: Large image shown at the bottom of detail page</p>
                    </div>
                  </TabsContent>
                </Tabs>

                <div className="flex justify-end gap-2 mt-6 pt-4 border-t">
                    <Button variant="outline" onClick={() => setProjectDialogOpen(false)}>
                      Cancel
                    </Button>
                  <Button onClick={handleSaveProject} disabled={saving}>
                    {saving ? 'Saving...' : editingProject ? 'Update Project' : 'Add Project'}
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </CardHeader>
          <CardContent>
            {projects.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <p>No projects yet. Click "Add Project" to get started!</p>
              </div>
            ) : (
            <Table>
              <TableHeader>
                <TableRow>
                    <TableHead>Project</TableHead>
                  <TableHead>Year</TableHead>
                  <TableHead>Category</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                  {projects.map((project) => (
                    <TableRow key={project._id || project.title}>
                      <TableCell className="font-medium">{project.title || 'Untitled'}</TableCell>
                      <TableCell>{project.year || '-'}</TableCell>
                      <TableCell>{project.category || '-'}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleEditProject(project)}
                            title="Edit project"
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleDeleteProject(project._id)}
                            title="Delete project"
                          >
                            <Trash2 className="h-4 w-4 text-red-500" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
              </TableBody>
            </Table>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
