'use client';

import { useState, useEffect } from 'react';
import { servicesAPI } from '@/lib/api';
import { showToast, getErrorMessage } from '@/lib/toast';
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

export default function ServicesPage() {
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [services, setServices] = useState([]);
  const [editingService, setEditingService] = useState(null);
  const [serviceDialogOpen, setServiceDialogOpen] = useState(false);
  const [serviceForm, setServiceForm] = useState({
    leftImage: {
      src: '',
      alt: '',
      width: null,
      height: null,
      speed: '',
    },
    paragraphs: [''],
    rightImage: {
      src: '',
      alt: '',
      width: null,
      height: null,
      speed: '',
    },
  });

  useEffect(() => {
    loadServices();
  }, []);

  const loadServices = async () => {
    setLoading(true);
    try {
      const data = await servicesAPI.getAll();
      setServices(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Error loading services:', error);
      setServices([]);
    } finally {
      setLoading(false);
    }
  };

  const handleAddService = () => {
    setEditingService(null);
    setServiceForm({
      leftImage: {
        src: '',
        alt: '',
        width: null,
        height: null,
        speed: '',
      },
      paragraphs: [''],
      rightImage: {
        src: '',
        alt: '',
        width: null,
        height: null,
        speed: '',
      },
    });
    setServiceDialogOpen(true);
  };

  const handleEditService = (service) => {
    setEditingService(service);
    setServiceForm({
      leftImage: service.leftImage || {
        src: '',
        alt: '',
        width: null,
        height: null,
        speed: '',
      },
      paragraphs: service.paragraphs || [''],
      rightImage: service.rightImage || {
        src: '',
        alt: '',
        width: null,
        height: null,
        speed: '',
      },
    });
    setServiceDialogOpen(true);
  };

  const handleSaveService = async () => {
    setSaving(true);
    try {
      if (editingService?._id) {
        await servicesAPI.update(editingService._id, serviceForm);
      } else {
        await servicesAPI.create(serviceForm);
      }
      showToast.success('Service saved successfully!');
      setServiceDialogOpen(false);
      await loadServices();
    } catch (error) {
      console.error('Error saving service:', error);
      const errorMessage = getErrorMessage(error);
      showToast.error(`Error saving service: ${errorMessage}`);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteService = async (serviceId) => {
    if (window.confirm('Are you sure you want to delete this service?')) {
      try {
        await servicesAPI.delete(serviceId);
        showToast.success('Service deleted successfully!');
        await loadServices();
      } catch (error) {
        console.error('Error deleting service:', error);
        const errorMessage = getErrorMessage(error);
        showToast.error(`Error deleting service: ${errorMessage}`);
      }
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
          <h1 className="text-xl font-bold text-gray-900 dark:text-white">Services</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-2">
            Manage your services content
          </p>
        </div>
        <Dialog open={serviceDialogOpen} onOpenChange={setServiceDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={handleAddService}>
              <Plus className="h-4 w-4 mr-2" />
              Add Service
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                {editingService ? 'Edit Service' : 'Add New Service'}
              </DialogTitle>
              <DialogDescription>
                Fill in the service details below
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 mt-4">
              <div>
                <Label className="text-lg font-semibold">Left Image</Label>
                <div className="grid grid-cols-2 gap-4 mt-2">
                  <div>
                    <Label>Image URL</Label>
                    <Input
                      value={serviceForm.leftImage.src}
                      onChange={(e) =>
                        setServiceForm({
                          ...serviceForm,
                          leftImage: { ...serviceForm.leftImage, src: e.target.value },
                        })
                      }
                    />
                  </div>
                  <div>
                    <Label>Alt Text</Label>
                    <Input
                      value={serviceForm.leftImage.alt}
                      onChange={(e) =>
                        setServiceForm({
                          ...serviceForm,
                          leftImage: { ...serviceForm.leftImage, alt: e.target.value },
                        })
                      }
                    />
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-4 mt-2">
                  <div>
                    <Label>Width</Label>
                    <Input
                      type="number"
                      value={serviceForm.leftImage.width || ''}
                      onChange={(e) =>
                        setServiceForm({
                          ...serviceForm,
                          leftImage: {
                            ...serviceForm.leftImage,
                            width: e.target.value ? parseInt(e.target.value) : null,
                          },
                        })
                      }
                    />
                  </div>
                  <div>
                    <Label>Height</Label>
                    <Input
                      type="number"
                      value={serviceForm.leftImage.height || ''}
                      onChange={(e) =>
                        setServiceForm({
                          ...serviceForm,
                          leftImage: {
                            ...serviceForm.leftImage,
                            height: e.target.value ? parseInt(e.target.value) : null,
                          },
                        })
                      }
                    />
                  </div>
                  <div>
                    <Label>Speed</Label>
                    <Input
                      value={serviceForm.leftImage.speed}
                      onChange={(e) =>
                        setServiceForm({
                          ...serviceForm,
                          leftImage: { ...serviceForm.leftImage, speed: e.target.value },
                        })
                      }
                    />
                  </div>
                </div>
              </div>

              <div>
                <Label className="text-lg font-semibold">Paragraphs</Label>
                <Textarea
                  value={serviceForm.paragraphs.join('\n\n')}
                  onChange={(e) =>
                    setServiceForm({
                      ...serviceForm,
                      paragraphs: e.target.value.split('\n\n').filter((p) => p.trim()),
                    })
                  }
                  rows={5}
                  placeholder="Enter paragraphs separated by blank lines"
                />
              </div>

              <div>
                <Label className="text-lg font-semibold">Right Image</Label>
                <div className="grid grid-cols-2 gap-4 mt-2">
                  <div>
                    <Label>Image URL</Label>
                    <Input
                      value={serviceForm.rightImage.src}
                      onChange={(e) =>
                        setServiceForm({
                          ...serviceForm,
                          rightImage: { ...serviceForm.rightImage, src: e.target.value },
                        })
                      }
                    />
                  </div>
                  <div>
                    <Label>Alt Text</Label>
                    <Input
                      value={serviceForm.rightImage.alt}
                      onChange={(e) =>
                        setServiceForm({
                          ...serviceForm,
                          rightImage: { ...serviceForm.rightImage, alt: e.target.value },
                        })
                      }
                    />
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-4 mt-2">
                  <div>
                    <Label>Width</Label>
                    <Input
                      type="number"
                      value={serviceForm.rightImage.width || ''}
                      onChange={(e) =>
                        setServiceForm({
                          ...serviceForm,
                          rightImage: {
                            ...serviceForm.rightImage,
                            width: e.target.value ? parseInt(e.target.value) : null,
                          },
                        })
                      }
                    />
                  </div>
                  <div>
                    <Label>Height</Label>
                    <Input
                      type="number"
                      value={serviceForm.rightImage.height || ''}
                      onChange={(e) =>
                        setServiceForm({
                          ...serviceForm,
                          rightImage: {
                            ...serviceForm.rightImage,
                            height: e.target.value ? parseInt(e.target.value) : null,
                          },
                        })
                      }
                    />
                  </div>
                  <div>
                    <Label>Speed</Label>
                    <Input
                      value={serviceForm.rightImage.speed}
                      onChange={(e) =>
                        setServiceForm({
                          ...serviceForm,
                          rightImage: { ...serviceForm.rightImage, speed: e.target.value },
                        })
                      }
                    />
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setServiceDialogOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={handleSaveService} disabled={saving}>
                  {saving ? 'Saving...' : 'Save Service'}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Services List</CardTitle>
          <CardDescription>All your service content items</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Left Image</TableHead>
                <TableHead>Paragraphs</TableHead>
                <TableHead>Right Image</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {services.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} className="text-center text-gray-500">
                    No services yet. Add your first service!
                  </TableCell>
                </TableRow>
              ) : (
                services.map((service) => (
                  <TableRow key={service._id}>
                    <TableCell>
                      <div className="text-sm">
                        <div className="font-medium">{service.leftImage?.src || 'N/A'}</div>
                        <div className="text-gray-500">{service.leftImage?.alt || ''}</div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="text-sm max-w-xs truncate">
                        {service.paragraphs?.join(', ') || 'No paragraphs'}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="text-sm">
                        <div className="font-medium">{service.rightImage?.src || 'N/A'}</div>
                        <div className="text-gray-500">{service.rightImage?.alt || ''}</div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-2">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleEditService(service)}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleDeleteService(service._id)}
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
  );
}

