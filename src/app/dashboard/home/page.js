'use client';

import { useState, useEffect } from 'react';
import { homeAPI } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { FileUpload } from '@/components/ui/file-upload';
import { Plus, Info } from 'lucide-react';

export default function HomePage() {
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [homeData, setHomeData] = useState(null);
  const [formData, setFormData] = useState({
    hero: {
      satisfiedClientsPercent: 98,
      projectsCount: 120,
      countriesCount: 24,
      descriptionText: '',
    },
    about: {
      bodyText: '',
    },
    video: {
      videoUrl: '',
    },
    serviceSection: {
      heading: '',
      services: [],
    },
    funFactSection: {
      title: '',
      items: [],
    },
    clientSection: {
      descriptionText: '',
      companyNames: [],
    },
    parallaxImage: {
      imageUrl: '',
      alt: '',
    },
  });
  const [funFactsRaw, setFunFactsRaw] = useState('');
  const [funFactsError, setFunFactsError] = useState('');
  const [files, setFiles] = useState({
    video: null,
    parallaxImage: null,
    serviceImages: [],
    clientLogos: [],
  });

  useEffect(() => {
    loadHomeData();
  }, []);

  const loadHomeData = async () => {
    setLoading(true);
    try {
      const data = await homeAPI.get();
      if (data) {
        setHomeData(data);
        const funFactSection = data.funFactSection || formData.funFactSection;
        setFormData({
          hero: data.hero || formData.hero,
          about: data.about || formData.about,
          video: data.video || formData.video,
          serviceSection: data.serviceSection || formData.serviceSection,
          funFactSection: funFactSection,
          clientSection: {
            ...formData.clientSection,
            ...(data.clientSection || {}),
            companyNames: data.clientSection?.companyNames || formData.clientSection.companyNames,
          },
          parallaxImage: data.parallaxImage || formData.parallaxImage,
        });
        // Initialize fun facts raw JSON
        setFunFactsRaw(JSON.stringify(funFactSection.items || [], null, 2));
        setFunFactsError('');
      }
    } catch (error) {
      console.error('Error loading home data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    // Validate and parse fun facts before saving
    let finalFunFacts = formData.funFactSection.items || [];
    if (funFactsRaw.trim() !== '') {
      try {
        const parsed = JSON.parse(funFactsRaw);
        if (Array.isArray(parsed)) {
          const isValid = parsed.every(item => 
            typeof item === 'object' && 
            item !== null && 
            'value' in item && 
            'text' in item
          );
          if (isValid) {
            finalFunFacts = parsed;
          } else {
            alert('Please fix the Fun Facts JSON format. Each item must have "value" and "text" properties.');
            return;
          }
        } else {
          alert('Fun Facts must be an array.');
          return;
        }
      } catch (err) {
        alert('Invalid JSON in Fun Facts. Please fix the format before saving.');
        return;
      }
    }
    
    setSaving(true);
    try {
      const dataToSave = {
        ...formData,
        funFactSection: {
          ...formData.funFactSection,
          items: finalFunFacts,
        },
        files: files,
      };
      
      if (homeData?._id) {
        await homeAPI.update(homeData._id, dataToSave);
      } else {
        await homeAPI.create(dataToSave);
      }
      alert('Home data saved successfully!');
      // Clear files after successful save
      setFiles({
        video: null,
        parallaxImage: null,
        serviceImages: [],
        clientLogos: [],
      });
      setFunFactsRaw(''); // Reset fun facts raw after save
      await loadHomeData();
    } catch (error) {
      console.error('Error saving home data:', error);
      alert('Error saving home data: ' + (error.response?.data?.message || error.message));
    } finally {
      setSaving(false);
    }
  };

  const updateField = (section, field, value) => {
    setFormData((prev) => ({
      ...prev,
      [section]: {
        ...prev[section],
        [field]: value,
      },
    }));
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
          <h1 className="text-xl font-bold text-gray-900 dark:text-white">Home Page</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-2">
            Manage your home page content
          </p>
        </div>
        <Button onClick={handleSave} disabled={saving}>
          {saving ? 'Saving...' : 'Save Changes'}
        </Button>
      </div>

      <Tabs defaultValue="hero" className="space-y-4">
        <TabsList>
          <TabsTrigger value="hero">Hero</TabsTrigger>
          <TabsTrigger value="about">About</TabsTrigger>
          <TabsTrigger value="video">Video</TabsTrigger>
          <TabsTrigger value="services">Services</TabsTrigger>
          <TabsTrigger value="funfact">Fun Facts</TabsTrigger>
          <TabsTrigger value="clients">Clients</TabsTrigger>
          <TabsTrigger value="parallax">Parallax</TabsTrigger>
        </TabsList>

        <TabsContent value="hero">
          <Card>
            <CardHeader>
              <CardTitle>Hero Section</CardTitle>
              <CardDescription>Configure the hero section content</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <Label>Satisfied Clients %</Label>
                  <Input
                    type="number"
                    value={formData.hero.satisfiedClientsPercent}
                    onChange={(e) =>
                      updateField('hero', 'satisfiedClientsPercent', parseInt(e.target.value))
                    }
                  />
                </div>
                <div>
                  <Label>Projects Count</Label>
                  <Input
                    type="number"
                    value={formData.hero.projectsCount}
                    onChange={(e) =>
                      updateField('hero', 'projectsCount', parseInt(e.target.value))
                    }
                  />
                </div>
                <div>
                  <Label>Countries Count</Label>
                  <Input
                    type="number"
                    value={formData.hero.countriesCount}
                    onChange={(e) =>
                      updateField('hero', 'countriesCount', parseInt(e.target.value))
                    }
                  />
                </div>
              </div>
              <div>
                <Label>Description Text</Label>
                <Textarea
                  value={formData.hero.descriptionText}
                  onChange={(e) => updateField('hero', 'descriptionText', e.target.value)}
                  rows={3}
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="about">
          <Card>
            <CardHeader>
              <CardTitle>About Section</CardTitle>
            </CardHeader>
            <CardContent>
              <div>
                <Label>Body Text</Label>
                <Textarea
                  value={formData.about.bodyText}
                  onChange={(e) => updateField('about', 'bodyText', e.target.value)}
                  rows={5}
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="video">
          <Card>
            <CardHeader>
              <CardTitle>Video Section</CardTitle>
              <CardDescription>Upload a video file or enter a video URL</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <FileUpload
                label="Upload Video File"
                accept="video/*"
                type="video"
                value={files.video ? URL.createObjectURL(files.video) : formData.video.videoUrl}
                onChange={(file) => {
                  setFiles(prev => ({ ...prev, video: file }));
                }}
                onRemove={() => {
                  setFiles(prev => ({ ...prev, video: null }));
                }}
                maxSize={200 * 1024 * 1024} // 200MB
                fieldName="video_0"
              />
              <div className="text-center text-sm text-gray-500 dark:text-gray-400">OR</div>
              <div>
                <Label>Video URL</Label>
                <Input
                  value={formData.video.videoUrl}
                  onChange={(e) => updateField('video', 'videoUrl', e.target.value)}
                  placeholder="https://example.com/video.mp4"
                />
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  Enter a video URL if you prefer to use an external video
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="services">
          <Card>
            <CardHeader>
              <CardTitle>Services Section</CardTitle>
              <CardDescription>Manage services with images</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label>Heading</Label>
                <Input
                  value={formData.serviceSection.heading}
                  onChange={(e) => updateField('serviceSection', 'heading', e.target.value)}
                />
              </div>
              
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <Label>Services</Label>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      const newServices = [...(formData.serviceSection.services || []), {
                        number: `(${String((formData.serviceSection.services?.length || 0) + 1).padStart(2, '0')})`,
                        title: '',
                        list: [],
                        imageUrl: '',
                        detailsUrl: '/service-details',
                      }];
                      updateField('serviceSection', 'services', newServices);
                      setFiles(prev => ({
                        ...prev,
                        serviceImages: [...(prev.serviceImages || []), null],
                      }));
                    }}
                  >
                    Add Service
                  </Button>
                </div>
                
                {formData.serviceSection.services?.map((service, index) => (
                  <Card key={index} className="p-4">
                    <div className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label>Number</Label>
                          <Input
                            value={service.number}
                            onChange={(e) => {
                              const newServices = [...formData.serviceSection.services];
                              newServices[index].number = e.target.value;
                              updateField('serviceSection', 'services', newServices);
                            }}
                            placeholder="(01)"
                          />
                        </div>
                        <div>
                          <Label>Title</Label>
                          <Input
                            value={service.title}
                            onChange={(e) => {
                              const newServices = [...formData.serviceSection.services];
                              newServices[index].title = e.target.value;
                              updateField('serviceSection', 'services', newServices);
                            }}
                            placeholder="Branding"
                          />
                        </div>
                      </div>
                      
                      <FileUpload
                        label="Service Image"
                        accept="image/*"
                        type="image"
                        value={
                          files.serviceImages?.[index] 
                            ? URL.createObjectURL(files.serviceImages[index]) 
                            : service.imageUrl
                        }
                        onChange={(file) => {
                          const newServiceImages = [...(files.serviceImages || [])];
                          newServiceImages[index] = file;
                          setFiles(prev => ({ ...prev, serviceImages: newServiceImages }));
                        }}
                        onRemove={() => {
                          const newServiceImages = [...(files.serviceImages || [])];
                          newServiceImages[index] = null;
                          setFiles(prev => ({ ...prev, serviceImages: newServiceImages }));
                        }}
                        maxSize={10 * 1024 * 1024}
                        fieldName={`serviceImage_${index}`}
                      />
                      
                      <div>
                        <Label>List Items (one per line)</Label>
                        <Textarea
                          value={Array.isArray(service.list) ? service.list.join('\n') : ''}
                          onChange={(e) => {
                            const newServices = [...formData.serviceSection.services];
                            newServices[index].list = e.target.value.split('\n').filter(item => item.trim());
                            updateField('serviceSection', 'services', newServices);
                          }}
                          rows={3}
                          placeholder="Item 1\nItem 2\nItem 3"
                        />
                      </div>
                      
                      <div>
                        <Label>Details URL</Label>
                        <Input
                          value={service.detailsUrl}
                          onChange={(e) => {
                            const newServices = [...formData.serviceSection.services];
                            newServices[index].detailsUrl = e.target.value;
                            updateField('serviceSection', 'services', newServices);
                          }}
                          placeholder="/service-details"
                        />
                      </div>
                      
                      <Button
                        type="button"
                        variant="destructive"
                        size="sm"
                        onClick={() => {
                          const newServices = formData.serviceSection.services.filter((_, i) => i !== index);
                          updateField('serviceSection', 'services', newServices);
                          const newServiceImages = files.serviceImages?.filter((_, i) => i !== index) || [];
                          setFiles(prev => ({ ...prev, serviceImages: newServiceImages }));
                        }}
                      >
                        Remove Service
                      </Button>
                    </div>
                  </Card>
                ))}
                
                {(!formData.serviceSection.services || formData.serviceSection.services.length === 0) && (
                  <p className="text-sm text-gray-500 dark:text-gray-400 text-center py-4">
                    No services added yet. Click "Add Service" to get started.
                  </p>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="funfact">
          <Card>
            <CardHeader>
              <CardTitle>Fun Facts Section</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label>Title</Label>
                <Input
                  value={formData.funFactSection.title}
                  onChange={(e) => updateField('funFactSection', 'title', e.target.value)}
                />
              </div>
              <div>
                <Label>Items (JSON format)</Label>
                <Textarea
                  value={funFactsRaw !== '' ? funFactsRaw : JSON.stringify(formData.funFactSection.items || [], null, 2)}
                  onChange={(e) => {
                    const value = e.target.value;
                    setFunFactsRaw(value);
                    
                    // Try to parse JSON
                    if (value.trim() === '') {
                      setFunFactsError('');
                      updateField('funFactSection', 'items', []);
                      return;
                    }
                    
                    try {
                      const items = JSON.parse(value);
                      // Validate it's an array
                      if (Array.isArray(items)) {
                        // Validate each item has value and text
                        const isValid = items.every(item => 
                          typeof item === 'object' && 
                          item !== null && 
                          'value' in item && 
                          'text' in item
                        );
                        
                        if (isValid) {
                          setFunFactsError('');
                          updateField('funFactSection', 'items', items);
                        } else {
                          setFunFactsError('Each item must have "value" and "text" properties');
                        }
                      } else {
                        setFunFactsError('Must be an array of objects');
                      }
                    } catch (err) {
                      // Allow invalid JSON while typing, but show error
                      setFunFactsError('Invalid JSON format. Please check your syntax.');
                    }
                  }}
                  onBlur={() => {
                    // On blur, try to fix common issues or show error
                    if (funFactsRaw.trim() === '') {
                      setFunFactsRaw('');
                      setFunFactsError('');
                      return;
                    }
                    
                    try {
                      const items = JSON.parse(funFactsRaw);
                      if (Array.isArray(items)) {
                        const isValid = items.every(item => 
                          typeof item === 'object' && 
                          item !== null && 
                          'value' in item && 
                          'text' in item
                        );
                        if (isValid) {
                          setFunFactsError('');
                          // Format it nicely
                          setFunFactsRaw(JSON.stringify(items, null, 2));
                        }
                      }
                    } catch (err) {
                      // Keep error message
                    }
                  }}
                  rows={10}
                  placeholder='[{"value": "1.8M", "text": "Description"}, {"value": "260+", "text": "Another description"}]'
                  className={funFactsError ? 'border-red-500 focus-visible:border-red-500' : ''}
                />
                {funFactsError && (
                  <p className="text-xs text-red-500 mt-1 flex items-center gap-1">
                    <Info className="h-3 w-3" />
                    {funFactsError}
                  </p>
                )}
                {!funFactsError && (
                  <p className="text-xs text-gray-500 mt-1">
                    Format: Array of objects with "value" and "text" properties. You can paste JSON here.
                  </p>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="clients">
          <Card>
            <CardHeader>
              <CardTitle>Clients Section</CardTitle>
              <CardDescription>Manage client logos and company information</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label>Description Text</Label>
                <Textarea
                  value={formData.clientSection.descriptionText}
                  onChange={(e) =>
                    updateField('clientSection', 'descriptionText', e.target.value)
                  }
                  rows={3}
                />
              </div>
              
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <Label>Client Logos</Label>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      const currentNames = formData.clientSection?.companyNames || [];
                      const newNames = [...currentNames, ''];
                      updateField('clientSection', 'companyNames', newNames);
                      setFiles(prev => ({
                        ...prev,
                        clientLogos: [...(prev.clientLogos || []), null],
                      }));
                    }}
                  >
                    Add Client
                  </Button>
                </div>
                
                {formData.clientSection?.companyNames?.map((companyName, index) => {
                  const isUrl = typeof companyName === 'string' && (companyName.startsWith('http') || companyName.startsWith('https'));
                  const displayName = isUrl ? '' : companyName;
                  
                  return (
                    <Card key={index} className="p-4">
                      <div className="space-y-4">
                        <div>
                          <Label>Company Name (optional - will be replaced by logo URL when uploaded)</Label>
                          <Input
                            value={displayName}
                            onChange={(e) => {
                              const newNames = [...(formData.clientSection?.companyNames || [])];
                              newNames[index] = e.target.value;
                              updateField('clientSection', 'companyNames', newNames);
                            }}
                            placeholder="Company Name"
                            disabled={isUrl}
                          />
                          {isUrl && (
                            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                              Logo URL is set. Upload a new logo to replace it.
                            </p>
                          )}
                        </div>
                        
                        <FileUpload
                          label="Client Logo"
                          accept="image/*"
                          type="image"
                          value={
                            files.clientLogos?.[index] 
                              ? URL.createObjectURL(files.clientLogos[index]) 
                              : (isUrl ? companyName : '')
                          }
                          onChange={(file) => {
                            const newClientLogos = [...(files.clientLogos || [])];
                            newClientLogos[index] = file;
                            setFiles(prev => ({ ...prev, clientLogos: newClientLogos }));
                          }}
                          onRemove={() => {
                            const newClientLogos = [...(files.clientLogos || [])];
                            newClientLogos[index] = null;
                            setFiles(prev => ({ ...prev, clientLogos: newClientLogos }));
                          }}
                          maxSize={5 * 1024 * 1024}
                          fieldName={`clientLogo_${index}`}
                        />
                        
                        <Button
                          type="button"
                          variant="destructive"
                          size="sm"
                          onClick={() => {
                            const newNames = formData.clientSection.companyNames.filter((_, i) => i !== index);
                            updateField('clientSection', 'companyNames', newNames);
                            const newClientLogos = files.clientLogos?.filter((_, i) => i !== index) || [];
                            setFiles(prev => ({ ...prev, clientLogos: newClientLogos }));
                          }}
                        >
                          Remove Client
                        </Button>
                      </div>
                    </Card>
                  );
                })}
                
                {(!formData.clientSection?.companyNames || formData.clientSection.companyNames.length === 0) && (
                  <p className="text-sm text-gray-500 dark:text-gray-400 text-center py-4">
                    No clients added yet. Click "Add Client" to get started.
                  </p>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="parallax">
          <Card>
            <CardHeader>
              <CardTitle>Parallax Image</CardTitle>
              <CardDescription>Upload an image file or enter an image URL</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <FileUpload
                label="Upload Parallax Image"
                accept="image/*"
                type="image"
                value={files.parallaxImage ? URL.createObjectURL(files.parallaxImage) : formData.parallaxImage.imageUrl}
                onChange={(file) => {
                  setFiles(prev => ({ ...prev, parallaxImage: file }));
                }}
                onRemove={() => {
                  setFiles(prev => ({ ...prev, parallaxImage: null }));
                }}
                maxSize={10 * 1024 * 1024} // 10MB
                fieldName="parallaxImage"
              />
              <div className="text-center text-sm text-gray-500 dark:text-gray-400">OR</div>
              <div>
                <Label>Image URL</Label>
                <Input
                  value={formData.parallaxImage.imageUrl}
                  onChange={(e) => updateField('parallaxImage', 'imageUrl', e.target.value)}
                  placeholder="https://example.com/image.jpg"
                />
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  Enter an image URL if you prefer to use an external image
                </p>
              </div>
              <div>
                <Label>Alt Text</Label>
                <Input
                  value={formData.parallaxImage.alt}
                  onChange={(e) => updateField('parallaxImage', 'alt', e.target.value)}
                  placeholder="Parallax image description"
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

