'use client';

import { useState, useEffect } from 'react';
import { aboutAPI } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Save, 
  Loader2, 
  FileText, 
  Image, 
  Target, 
  Info, 
  Film, 
  Award, 
  Users,
  CheckCircle2,
  AlertCircle,
  HelpCircle
} from 'lucide-react';
import { cn } from '@/lib/utils';

export default function AboutPage() {
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [aboutData, setAboutData] = useState(null);
  const [formData, setFormData] = useState({
    pageTitle: { title: 'About' },
    aboutArea: {
      infoList: { items: [] },
      paragraphs: [],
      galleryImages: [],
    },
    approachSection: {
      subtitle: 'Approach',
      heading: '',
      approaches: [],
    },
    infoSection: {
      subtitle: '',
      heading: '',
      stats: [],
    },
    mediaSection: {
      mediaImage: { imageUrl: '', alt: '' },
      heading: '',
      text: '',
    },
    awardsSection: {
      heading: '',
      awards: [],
    },
    teamSection: {
      heading: '',
      description: '',
      members: [],
    },
  });

  useEffect(() => {
    loadAboutData();
  }, []);

  const loadAboutData = async () => {
    setLoading(true);
    try {
      const data = await aboutAPI.get();
      if (data) {
        setAboutData(data);
        setFormData({
          pageTitle: data.pageTitle || formData.pageTitle,
          aboutArea: data.aboutArea || formData.aboutArea,
          approachSection: data.approachSection || formData.approachSection,
          infoSection: data.infoSection || formData.infoSection,
          mediaSection: data.mediaSection || formData.mediaSection,
          awardsSection: data.awardsSection || formData.awardsSection,
          teamSection: data.teamSection || formData.teamSection,
        });
      }
    } catch (error) {
      console.error('Error loading about data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      if (aboutData?._id) {
        await aboutAPI.update(aboutData._id, formData);
      } else {
        await aboutAPI.create(formData);
      }
      await loadAboutData();
      return true;
    } catch (error) {
      console.error('Error saving about data:', error);
      throw error;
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

  const [saveSuccess, setSaveSuccess] = useState(false);
  const [saveError, setSaveError] = useState(false);

  const handleSaveWithFeedback = async () => {
    try {
      await handleSave();
      setSaveSuccess(true);
      setSaveError(false);
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (error) {
      setSaveError(true);
      setSaveSuccess(false);
      setTimeout(() => setSaveError(false), 5000);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-4">
          <div className="animate-spin rounded-full h-8 w-8 border-4 border-[#301CA0] border-t-transparent"></div>
          <p className="text-sm text-muted-foreground">Loading about page data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4 animate-fade-in">
      {/* Header Section */}
      <div className="flex items-center justify-between pb-6 border-b border-[#F1E2E2]">
        <div className="space-y-1">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-gradient-to-br from-[#301CA0] to-[#2a1a8a] shadow-md shadow-[#301CA0]/20">
              <FileText className="h-6 w-6 text-white" />
            </div>
    <div>
              <h1 className="text-xl font-bold bg-gradient-to-r from-[#301CA0] to-[#2a1a8a] bg-clip-text text-transparent">
                About Page
              </h1>
              <p className="text-muted-foreground mt-1.5">
                Manage and customize your about page content
          </p>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-3">
          {saveError && (
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900 text-red-600 dark:text-red-400 text-sm">
              <AlertCircle className="h-4 w-4" />
              <span>Error saving. Please try again.</span>
            </div>
          )}
          <Button 
            onClick={handleSaveWithFeedback} 
            disabled={saving}
            className={cn(
              "bg-gradient-to-r from-[#301CA0] to-[#2a1a8a] hover:from-[#2a1a8a] hover:to-[#301CA0] text-white shadow-lg shadow-[#301CA0]/20 hover:shadow-xl hover:shadow-[#301CA0]/30 transition-all duration-200 px-4",
              saveSuccess && "bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-500"
            )}
          >
            {saving ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Saving...
              </>
            ) : saveSuccess ? (
              <>
                <CheckCircle2 className="h-4 w-4 mr-2" />
                Saved!
              </>
            ) : (
              <>
                <Save className="h-4 w-4 mr-2" />
                Save Changes
              </>
            )}
        </Button>
        </div>
      </div>

      <Tabs defaultValue="pagetitle" className="space-y-4">
        <TabsList className="inline-flex h-auto w-full bg-[#F1E2E2]/30 p-1.5 rounded-xl border border-[#F1E2E2]">
          <TabsTrigger 
            value="pagetitle"
            className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-[#301CA0] data-[state=active]:to-[#2a1a8a] data-[state=active]:text-white data-[state=active]:shadow-md rounded-lg px-4 py-2.5 transition-all"
          >
            <FileText className="h-4 w-4 mr-2" />
            Page Title
          </TabsTrigger>
          <TabsTrigger 
            value="aboutarea"
            className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-[#301CA0] data-[state=active]:to-[#2a1a8a] data-[state=active]:text-white data-[state=active]:shadow-md rounded-lg px-4 py-2.5 transition-all"
          >
            <Info className="h-4 w-4 mr-2" />
            About Area
          </TabsTrigger>
          <TabsTrigger 
            value="approach"
            className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-[#301CA0] data-[state=active]:to-[#2a1a8a] data-[state=active]:text-white data-[state=active]:shadow-md rounded-lg px-4 py-2.5 transition-all"
          >
            <Target className="h-4 w-4 mr-2" />
            Approach
          </TabsTrigger>
          <TabsTrigger 
            value="info"
            className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-[#301CA0] data-[state=active]:to-[#2a1a8a] data-[state=active]:text-white data-[state=active]:shadow-md rounded-lg px-4 py-2.5 transition-all"
          >
            <Info className="h-4 w-4 mr-2" />
            Info
          </TabsTrigger>
          <TabsTrigger 
            value="media"
            className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-[#301CA0] data-[state=active]:to-[#2a1a8a] data-[state=active]:text-white data-[state=active]:shadow-md rounded-lg px-4 py-2.5 transition-all"
          >
            <Image className="h-4 w-4 mr-2" />
            Media
          </TabsTrigger>
          <TabsTrigger 
            value="awards"
            className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-[#301CA0] data-[state=active]:to-[#2a1a8a] data-[state=active]:text-white data-[state=active]:shadow-md rounded-lg px-4 py-2.5 transition-all"
          >
            <Award className="h-4 w-4 mr-2" />
            Awards
          </TabsTrigger>
          <TabsTrigger 
            value="team"
            className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-[#301CA0] data-[state=active]:to-[#2a1a8a] data-[state=active]:text-white data-[state=active]:shadow-md rounded-lg px-4 py-2.5 transition-all"
          >
            <Users className="h-4 w-4 mr-2" />
            Team
          </TabsTrigger>
        </TabsList>

        <TabsContent value="pagetitle" className="space-y-4">
          <Card className="border-2 border-[#F1E2E2] shadow-lg hover:shadow-xl transition-shadow">
            <CardHeader className="bg-gradient-to-r from-[#301CA0]/5 to-[#F1E2E2]/20 border-b border-[#F1E2E2]">
              <CardTitle className="flex items-center gap-2 text-[#301CA0]">
                <FileText className="h-5 w-5" />
                Page Title
              </CardTitle>
              <CardDescription>
                Set the main title for your about page
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="space-y-2">
                <Label className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                  Title
                </Label>
                <Input
                  value={formData.pageTitle.title}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      pageTitle: { title: e.target.value },
                    }))
                  }
                  className="border-[#F1E2E2] focus:border-[#301CA0] focus:ring-[#301CA0]/20"
                  placeholder="Enter page title..."
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="aboutarea" className="space-y-4">
          <Card className="border-2 border-[#F1E2E2] shadow-lg hover:shadow-xl transition-shadow">
            <CardHeader className="bg-gradient-to-r from-[#301CA0]/5 to-[#F1E2E2]/20 border-b border-[#F1E2E2]">
              <CardTitle className="flex items-center gap-2 text-[#301CA0]">
                <Info className="h-5 w-5" />
                About Area
              </CardTitle>
              <CardDescription>
                Configure the main about section content
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-6 space-y-4">
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <Label className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                    Info List Items
                  </Label>
                  <HelpCircle className="h-4 w-4 text-muted-foreground" />
                </div>
                <p className="text-xs text-muted-foreground mb-2">
                  Enter one item per line. Each line will be displayed as a separate list item.
                </p>
                <Textarea
                  value={formData.aboutArea.infoList.items.join('\n')}
                  onChange={(e) =>
                    updateField('aboutArea', 'infoList', {
                      items: e.target.value.split('\n').filter((i) => i.trim()),
                    })
                  }
                  rows={5}
                  className="border-[#F1E2E2] focus:border-[#301CA0] focus:ring-[#301CA0]/20 font-mono text-sm"
                  placeholder="Item 1&#10;Item 2&#10;Item 3"
                />
              </div>
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <Label className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                    Paragraphs
                  </Label>
                  <HelpCircle className="h-4 w-4 text-muted-foreground" />
                </div>
                <p className="text-xs text-muted-foreground mb-2">
                  Enter one paragraph per line. Each line will be displayed as a separate paragraph.
                </p>
                <Textarea
                  value={formData.aboutArea.paragraphs.join('\n')}
                  onChange={(e) =>
                    updateField('aboutArea', 'paragraphs', e.target.value.split('\n').filter((p) => p.trim()))
                  }
                  rows={5}
                  className="border-[#F1E2E2] focus:border-[#301CA0] focus:ring-[#301CA0]/20"
                  placeholder="First paragraph...&#10;Second paragraph..."
                />
              </div>
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <Label className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                    Gallery Images
                  </Label>
                  <HelpCircle className="h-4 w-4 text-muted-foreground" />
                </div>
                <p className="text-xs text-muted-foreground mb-2">
                  Enter images in JSON format. Each image should have an imageUrl and alt text.
                </p>
                <Textarea
                  value={JSON.stringify(formData.aboutArea.galleryImages, null, 2)}
                  onChange={(e) => {
                    try {
                      const images = JSON.parse(e.target.value);
                      updateField('aboutArea', 'galleryImages', images);
                    } catch (err) {}
                  }}
                  rows={10}
                  className="border-[#F1E2E2] focus:border-[#301CA0] focus:ring-[#301CA0]/20 font-mono text-sm"
                  placeholder='[{"imageUrl": "/path/to/image", "alt": "description"}]'
                />
                <p className="text-xs text-amber-600 dark:text-amber-400 flex items-center gap-1 mt-1">
                  <AlertCircle className="h-3 w-3" />
                  Make sure the JSON is valid or changes won't be saved
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="approach" className="space-y-4">
          <Card className="border-2 border-[#F1E2E2] shadow-lg hover:shadow-xl transition-shadow">
            <CardHeader className="bg-gradient-to-r from-[#301CA0]/5 to-[#F1E2E2]/20 border-b border-[#F1E2E2]">
              <CardTitle className="flex items-center gap-2 text-[#301CA0]">
                <Target className="h-5 w-5" />
                Approach Section
              </CardTitle>
              <CardDescription>
                Define your approach and methodology
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-6 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                    Subtitle
                  </Label>
                  <Input
                    value={formData.approachSection.subtitle}
                    onChange={(e) => updateField('approachSection', 'subtitle', e.target.value)}
                    className="border-[#F1E2E2] focus:border-[#301CA0] focus:ring-[#301CA0]/20"
                    placeholder="Enter subtitle..."
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                    Heading
                  </Label>
                  <Input
                    value={formData.approachSection.heading}
                    onChange={(e) => updateField('approachSection', 'heading', e.target.value)}
                    className="border-[#F1E2E2] focus:border-[#301CA0] focus:ring-[#301CA0]/20"
                    placeholder="Enter heading..."
                  />
                </div>
              </div>
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <Label className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                    Approaches
                  </Label>
                  <HelpCircle className="h-4 w-4 text-muted-foreground" />
                </div>
                <p className="text-xs text-muted-foreground mb-2">
                  Enter approaches in JSON format. Each approach should have relevant details.
                </p>
                <Textarea
                  value={JSON.stringify(formData.approachSection.approaches, null, 2)}
                  onChange={(e) => {
                    try {
                      const approaches = JSON.parse(e.target.value);
                      updateField('approachSection', 'approaches', approaches);
                    } catch (err) {}
                  }}
                  rows={15}
                  className="border-[#F1E2E2] focus:border-[#301CA0] focus:ring-[#301CA0]/20 font-mono text-sm"
                  placeholder='[{"title": "Approach 1", "description": "..."}]'
                />
                <p className="text-xs text-amber-600 dark:text-amber-400 flex items-center gap-1 mt-1">
                  <AlertCircle className="h-3 w-3" />
                  Make sure the JSON is valid or changes won't be saved
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="info" className="space-y-4">
          <Card className="border-2 border-[#F1E2E2] shadow-lg hover:shadow-xl transition-shadow">
            <CardHeader className="bg-gradient-to-r from-[#301CA0]/5 to-[#F1E2E2]/20 border-b border-[#F1E2E2]">
              <CardTitle className="flex items-center gap-2 text-[#301CA0]">
                <Info className="h-5 w-5" />
                Info Section
              </CardTitle>
              <CardDescription>
                Display statistics and key information
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-6 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                    Subtitle
                  </Label>
                  <Input
                    value={formData.infoSection.subtitle}
                    onChange={(e) => updateField('infoSection', 'subtitle', e.target.value)}
                    className="border-[#F1E2E2] focus:border-[#301CA0] focus:ring-[#301CA0]/20"
                    placeholder="Enter subtitle..."
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                    Heading
                  </Label>
                  <Input
                    value={formData.infoSection.heading}
                    onChange={(e) => updateField('infoSection', 'heading', e.target.value)}
                    className="border-[#F1E2E2] focus:border-[#301CA0] focus:ring-[#301CA0]/20"
                    placeholder="Enter heading..."
                  />
                </div>
              </div>
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <Label className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                    Stats
                  </Label>
                  <HelpCircle className="h-4 w-4 text-muted-foreground" />
                </div>
                <p className="text-xs text-muted-foreground mb-2">
                  Enter statistics in JSON format. Each stat should have a label and value.
                </p>
                <Textarea
                  value={JSON.stringify(formData.infoSection.stats, null, 2)}
                  onChange={(e) => {
                    try {
                      const stats = JSON.parse(e.target.value);
                      updateField('infoSection', 'stats', stats);
                    } catch (err) {}
                  }}
                  rows={10}
                  className="border-[#F1E2E2] focus:border-[#301CA0] focus:ring-[#301CA0]/20 font-mono text-sm"
                  placeholder='[{"label": "35+ Google reviews", "value": "4.9"}]'
                />
                <p className="text-xs text-amber-600 dark:text-amber-400 flex items-center gap-1 mt-1">
                  <AlertCircle className="h-3 w-3" />
                  Make sure the JSON is valid or changes won't be saved
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="media" className="space-y-4">
          <Card className="border-2 border-[#F1E2E2] shadow-lg hover:shadow-xl transition-shadow">
            <CardHeader className="bg-gradient-to-r from-[#301CA0]/5 to-[#F1E2E2]/20 border-b border-[#F1E2E2]">
              <CardTitle className="flex items-center gap-2 text-[#301CA0]">
                <Image className="h-5 w-5" />
                Media Section
              </CardTitle>
              <CardDescription>
                Configure media content and images
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-6 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                    Image URL
                  </Label>
                <Input
                  value={formData.mediaSection.mediaImage.imageUrl}
                  onChange={(e) =>
                    updateField('mediaSection', 'mediaImage', {
                      ...formData.mediaSection.mediaImage,
                      imageUrl: e.target.value,
                    })
                  }
                    className="border-[#F1E2E2] focus:border-[#301CA0] focus:ring-[#301CA0]/20"
                    placeholder="https://example.com/image.jpg"
                />
              </div>
                <div className="space-y-2">
                  <Label className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                    Image Alt Text
                  </Label>
                <Input
                  value={formData.mediaSection.mediaImage.alt}
                  onChange={(e) =>
                    updateField('mediaSection', 'mediaImage', {
                      ...formData.mediaSection.mediaImage,
                      alt: e.target.value,
                    })
                  }
                    className="border-[#F1E2E2] focus:border-[#301CA0] focus:ring-[#301CA0]/20"
                    placeholder="Image description"
                />
                </div>
              </div>
              <div className="space-y-2">
                <Label className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                  Heading
                </Label>
                <Input
                  value={formData.mediaSection.heading}
                  onChange={(e) => updateField('mediaSection', 'heading', e.target.value)}
                  className="border-[#F1E2E2] focus:border-[#301CA0] focus:ring-[#301CA0]/20"
                  placeholder="Enter heading..."
                />
              </div>
              <div className="space-y-2">
                <Label className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                  Text
                </Label>
                <Textarea
                  value={formData.mediaSection.text}
                  onChange={(e) => updateField('mediaSection', 'text', e.target.value)}
                  rows={3}
                  className="border-[#F1E2E2] focus:border-[#301CA0] focus:ring-[#301CA0]/20"
                  placeholder="Enter description text..."
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="awards" className="space-y-4">
          <Card className="border-2 border-[#F1E2E2] shadow-lg hover:shadow-xl transition-shadow">
            <CardHeader className="bg-gradient-to-r from-[#301CA0]/5 to-[#F1E2E2]/20 border-b border-[#F1E2E2]">
              <CardTitle className="flex items-center gap-2 text-[#301CA0]">
                <Award className="h-5 w-5" />
                Awards Section
              </CardTitle>
              <CardDescription>
                Showcase your awards and achievements
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-6 space-y-4">
              <div className="space-y-2">
                <Label className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                  Heading
                </Label>
                <Input
                  value={formData.awardsSection.heading}
                  onChange={(e) => updateField('awardsSection', 'heading', e.target.value)}
                  className="border-[#F1E2E2] focus:border-[#301CA0] focus:ring-[#301CA0]/20"
                  placeholder="Enter heading..."
                />
              </div>
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <Label className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                    Awards
                  </Label>
                  <HelpCircle className="h-4 w-4 text-muted-foreground" />
                </div>
                <p className="text-xs text-muted-foreground mb-2">
                  Enter awards in JSON format. Each award should have relevant details.
                </p>
                <Textarea
                  value={JSON.stringify(formData.awardsSection.awards, null, 2)}
                  onChange={(e) => {
                    try {
                      const awards = JSON.parse(e.target.value);
                      updateField('awardsSection', 'awards', awards);
                    } catch (err) {}
                  }}
                  rows={15}
                  className="border-[#F1E2E2] focus:border-[#301CA0] focus:ring-[#301CA0]/20 font-mono text-sm"
                  placeholder='[{"title": "Award Name", "year": "2024", "description": "..."}]'
                />
                <p className="text-xs text-amber-600 dark:text-amber-400 flex items-center gap-1 mt-1">
                  <AlertCircle className="h-3 w-3" />
                  Make sure the JSON is valid or changes won't be saved
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="team" className="space-y-4">
          <Card className="border-2 border-[#F1E2E2] shadow-lg hover:shadow-xl transition-shadow">
            <CardHeader className="bg-gradient-to-r from-[#301CA0]/5 to-[#F1E2E2]/20 border-b border-[#F1E2E2]">
              <CardTitle className="flex items-center gap-2 text-[#301CA0]">
                <Users className="h-5 w-5" />
                Team Section
              </CardTitle>
              <CardDescription>
                Manage your team members and their information
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-6 space-y-4">
              <div className="space-y-2">
                <Label className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                  Heading
                </Label>
                <Input
                  value={formData.teamSection.heading}
                  onChange={(e) => updateField('teamSection', 'heading', e.target.value)}
                  className="border-[#F1E2E2] focus:border-[#301CA0] focus:ring-[#301CA0]/20"
                  placeholder="Enter heading..."
                />
              </div>
              <div className="space-y-2">
                <Label className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                  Description
                </Label>
                <Textarea
                  value={formData.teamSection.description}
                  onChange={(e) => updateField('teamSection', 'description', e.target.value)}
                  rows={3}
                  className="border-[#F1E2E2] focus:border-[#301CA0] focus:ring-[#301CA0]/20"
                  placeholder="Enter team description..."
                />
              </div>
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <Label className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                    Team Members
                  </Label>
                  <HelpCircle className="h-4 w-4 text-muted-foreground" />
                </div>
                <p className="text-xs text-muted-foreground mb-2">
                  Enter team members in JSON format. Each member should have name, post, and imageUrl.
                </p>
                <Textarea
                  value={JSON.stringify(formData.teamSection.members, null, 2)}
                  onChange={(e) => {
                    try {
                      const members = JSON.parse(e.target.value);
                      updateField('teamSection', 'members', members);
                    } catch (err) {}
                  }}
                  rows={15}
                  className="border-[#F1E2E2] focus:border-[#301CA0] focus:ring-[#301CA0]/20 font-mono text-sm"
                  placeholder='[{"name": "John Doe", "post": "CEO", "imageUrl": "/path/to/image"}]'
                />
                <p className="text-xs text-amber-600 dark:text-amber-400 flex items-center gap-1 mt-1">
                  <AlertCircle className="h-3 w-3" />
                  Make sure the JSON is valid or changes won't be saved
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

