'use client';

import { useState, useEffect } from 'react';
import { portfolioAPI } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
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
import { Plus, Edit, Trash2 } from 'lucide-react';

export default function PortfolioPage() {
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [portfolioData, setPortfolioData] = useState(null);
  const [recentWork, setRecentWork] = useState({
    heading: '',
    subheading: '',
    services: [],
  });
  const [projects, setProjects] = useState([]);
  const [editingProject, setEditingProject] = useState(null);
  const [projectDialogOpen, setProjectDialogOpen] = useState(false);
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

  useEffect(() => {
    loadPortfolioData();
  }, []);

  const loadPortfolioData = async () => {
    setLoading(true);
    try {
      const data = await portfolioAPI.get();
      if (data) {
        setPortfolioData(data);
        setRecentWork(data.recentWork || recentWork);
        setProjects(data.projects || []);
      }
    } catch (error) {
      console.error('Error loading portfolio data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveRecentWork = async () => {
    setSaving(true);
    try {
      // Ensure recentWork has required fields
      const validRecentWork = {
        heading: recentWork.heading || 'Our recent work',
        subheading: recentWork.subheading || 'Highlights from our portfolio',
        services: typeof recentWork.services === 'string'
          ? recentWork.services.split(',').map((s) => s.trim()).filter(Boolean)
          : (recentWork.services || []),
      };

      // Ensure each project has a valid slug and remove invalid _ids
      const validProjects = projects.map((p) => {
        const { _id, ...rest } = p;
        // Only include _id if it's a valid MongoDB ObjectId (24 hex chars)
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

      console.log('Saving portfolio data:', updateData);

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
    setProjectDialogOpen(true);
  };

  const handleEditProject = (project) => {
    setEditingProject(project);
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
      detailSections: project.detailSections || [],
      finalImageUrl: project.finalImageUrl || '',
    });
    setProjectDialogOpen(true);
  };

  const handleSaveProject = async () => {
    // Generate slug if not provided
    const projectSlug = projectForm.slug || projectForm.title?.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '') || '';
    
    const projectData = {
      ...projectForm,
      slug: projectSlug,
    };

    const updatedProjects = editingProject
      ? projects.map((p) => (p._id === editingProject._id ? { ...p, ...projectData } : p))
      : [...projects, { ...projectData, _id: `temp_${Date.now()}` }];
    
    setProjects(updatedProjects);
    setProjectDialogOpen(false);
    
    // Auto-save after adding/editing a project
    setSaving(true);
    try {
      const validRecentWork = {
        heading: recentWork.heading || 'Our recent work',
        subheading: recentWork.subheading || 'Highlights from our portfolio',
        services: typeof recentWork.services === 'string'
          ? recentWork.services.split(',').map((s) => s.trim()).filter(Boolean)
          : (recentWork.services || []),
      };

      const updateData = {
        recentWork: validRecentWork,
        projects: updatedProjects.map((p) => {
          const { _id, ...rest } = p;
          // Only include _id if it's a valid MongoDB ObjectId (24 hex chars), otherwise let MongoDB generate it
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
      alert('Project saved successfully!');
      await loadPortfolioData();
    } catch (error) {
      console.error('Error saving project:', error);
      alert('Error saving project: ' + (error.response?.data?.message || error.message));
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteProject = (projectId) => {
    if (confirm('Are you sure you want to delete this project?')) {
      setProjects(projects.filter((p) => p._id !== projectId));
    }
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
          <h1 className="text-xl font-bold text-gray-900 dark:text-white">Portfolio</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-2">
            Manage your portfolio and projects
          </p>
        </div>
        <Button onClick={handleSaveRecentWork} disabled={saving}>
          {saving ? 'Saving...' : 'Save Changes'}
        </Button>
      </div>

      <div className="space-y-4">
        <Card>
          <CardHeader>
            <CardTitle>Recent Work Section</CardTitle>
            <CardDescription>Configure the recent work section header</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label>Heading</Label>
              <Input
                value={recentWork.heading}
                onChange={(e) => setRecentWork({ ...recentWork, heading: e.target.value })}
              />
            </div>
            <div>
              <Label>Subheading</Label>
              <Input
                value={recentWork.subheading}
                onChange={(e) => setRecentWork({ ...recentWork, subheading: e.target.value })}
              />
            </div>
            <div>
              <Label>Services (comma-separated)</Label>
              <Input
                value={
                  Array.isArray(recentWork.services)
                    ? recentWork.services.join(', ')
                    : recentWork.services
                }
                onChange={(e) =>
                  setRecentWork({
                    ...recentWork,
                    services: e.target.value.split(',').map((s) => s.trim()),
                  })
                }
                placeholder="Design, Development, Marketing"
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Projects</CardTitle>
              <CardDescription>Manage your portfolio projects</CardDescription>
            </div>
            <Dialog open={projectDialogOpen} onOpenChange={setProjectDialogOpen}>
              <DialogTrigger asChild>
                <Button onClick={handleAddProject}>
                  <Plus className="h-4 w-4 mr-2" />
                  Add Project
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>
                    {editingProject ? 'Edit Project' : 'Add New Project'}
                  </DialogTitle>
                  <DialogDescription>
                    Fill in the project details below
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 mt-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label>Title *</Label>
                      <Input
                        value={projectForm.title}
                        onChange={(e) =>
                          setProjectForm({ ...projectForm, title: e.target.value })
                        }
                      />
                    </div>
                    <div>
                      <Label>Slug</Label>
                      <Input
                        value={projectForm.slug}
                        onChange={(e) =>
                          setProjectForm({ ...projectForm, slug: e.target.value })
                        }
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label>Year *</Label>
                      <Input
                        type="number"
                        value={projectForm.year}
                        onChange={(e) =>
                          setProjectForm({ ...projectForm, year: parseInt(e.target.value) })
                        }
                      />
                    </div>
                    <div>
                      <Label>Category *</Label>
                      <Input
                        value={projectForm.category}
                        onChange={(e) =>
                          setProjectForm({ ...projectForm, category: e.target.value })
                        }
                      />
                    </div>
                  </div>
                  <div>
                    <Label>Image URL</Label>
                    <Input
                      value={projectForm.imageUrl}
                      onChange={(e) =>
                        setProjectForm({ ...projectForm, imageUrl: e.target.value })
                      }
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label>Service Label</Label>
                      <Input
                        value={projectForm.serviceLabel}
                        onChange={(e) =>
                          setProjectForm({ ...projectForm, serviceLabel: e.target.value })
                        }
                      />
                    </div>
                    <div>
                      <Label>Client</Label>
                      <Input
                        value={projectForm.client}
                        onChange={(e) =>
                          setProjectForm({ ...projectForm, client: e.target.value })
                        }
                      />
                    </div>
                  </div>
                  <div>
                    <Label>Detail Date</Label>
                    <Input
                      value={projectForm.detailDate}
                      onChange={(e) =>
                        setProjectForm({ ...projectForm, detailDate: e.target.value })
                      }
                      placeholder="January 2025"
                    />
                  </div>
                  <div>
                    <Label>Technologies (comma-separated)</Label>
                    <Input
                      value={
                        Array.isArray(projectForm.technologies)
                          ? projectForm.technologies.join(', ')
                          : projectForm.technologies
                      }
                      onChange={(e) =>
                        setProjectForm({
                          ...projectForm,
                          technologies: e.target.value.split(',').map((t) => t.trim()),
                        })
                      }
                    />
                  </div>
                  <div>
                    <Label>Overview Title</Label>
                    <Input
                      value={projectForm.overviewTitle}
                      onChange={(e) =>
                        setProjectForm({ ...projectForm, overviewTitle: e.target.value })
                      }
                    />
                  </div>
                  <div>
                    <Label>Overview Text</Label>
                    <Textarea
                      value={projectForm.overviewText}
                      onChange={(e) =>
                        setProjectForm({ ...projectForm, overviewText: e.target.value })
                      }
                      rows={3}
                    />
                  </div>
                  <div>
                    <Label>Feature List (one per line)</Label>
                    <Textarea
                      value={
                        Array.isArray(projectForm.featureList)
                          ? projectForm.featureList.join('\n')
                          : projectForm.featureList
                      }
                      onChange={(e) =>
                        setProjectForm({
                          ...projectForm,
                          featureList: e.target.value.split('\n').filter((f) => f.trim()),
                        })
                      }
                      rows={3}
                    />
                  </div>
                  <div>
                    <Label>Gallery Images (one URL per line)</Label>
                    <Textarea
                      value={
                        Array.isArray(projectForm.galleryImages)
                          ? projectForm.galleryImages.join('\n')
                          : projectForm.galleryImages
                      }
                      onChange={(e) =>
                        setProjectForm({
                          ...projectForm,
                          galleryImages: e.target.value.split('\n').filter((g) => g.trim()),
                        })
                      }
                      rows={3}
                    />
                  </div>
                  <div>
                    <Label>Detail Sections (JSON format)</Label>
                    <Textarea
                      value={JSON.stringify(projectForm.detailSections, null, 2)}
                      onChange={(e) => {
                        try {
                          const sections = JSON.parse(e.target.value);
                          setProjectForm({ ...projectForm, detailSections: sections });
                        } catch (err) {}
                      }}
                      rows={5}
                      placeholder='[{"title": "Visual Hierarchy", "text": "Description"}]'
                    />
                  </div>
                  <div>
                    <Label>Final Image URL</Label>
                    <Input
                      value={projectForm.finalImageUrl}
                      onChange={(e) =>
                        setProjectForm({ ...projectForm, finalImageUrl: e.target.value })
                      }
                    />
                  </div>
                  <div className="flex justify-end gap-2">
                    <Button variant="outline" onClick={() => setProjectDialogOpen(false)}>
                      Cancel
                    </Button>
                    <Button onClick={handleSaveProject}>Save Project</Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Title</TableHead>
                  <TableHead>Year</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {projects.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={4} className="text-center text-gray-500">
                      No projects yet. Add your first project!
                    </TableCell>
                  </TableRow>
                ) : (
                  projects.map((project) => (
                    <TableRow key={project._id || project.title}>
                      <TableCell className="font-medium">{project.title}</TableCell>
                      <TableCell>{project.year}</TableCell>
                      <TableCell>{project.category}</TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleEditProject(project)}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleDeleteProject(project._id)}
                          >
                            <Trash2 className="h-4 w-4 text-red-500" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

