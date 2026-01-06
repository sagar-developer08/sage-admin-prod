'use client';

import { useState, useEffect } from 'react';
import { contactAPI } from '@/lib/api';
import { showToast, getErrorMessage } from '@/lib/toast';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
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
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Mail,
  Loader2,
  Search,
  Filter,
  Trash2,
  Eye,
  CheckCircle2,
  Clock,
  Archive,
  MessageSquare,
  Phone,
  Building,
  User,
  Calendar,
} from 'lucide-react';
import { cn } from '@/lib/utils';

export default function ContactsPage() {
  const [loading, setLoading] = useState(true);
  const [contacts, setContacts] = useState([]);
  const [stats, setStats] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
  const [selectedContact, setSelectedContact] = useState(null);

  useEffect(() => {
    loadData();
  }, [statusFilter]);

  const loadData = async () => {
    try {
      setLoading(true);
      const params = {};
      if (statusFilter !== 'all') params.status = statusFilter;
      if (searchTerm) params.search = searchTerm;

      const [contactsRes, statsRes] = await Promise.all([
        contactAPI.getAll(params).catch(() => ({ contacts: [] })),
        contactAPI.getStats().catch(() => null),
      ]);

      setContacts(contactsRes.contacts || []);
      setStats(statsRes?.stats || null);
    } catch (error) {
      console.error('Error loading data:', error);
      showToast('error', getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    loadData();
  };

  const handleViewContact = async (contact) => {
    try {
      const contactData = await contactAPI.getById(contact._id);
      setSelectedContact(contactData);
      setIsViewDialogOpen(true);
      
      // Mark as read if not already read
      if (!contactData.isRead) {
        await contactAPI.updateStatus(contact._id, { isRead: true, status: 'read' });
        loadData();
      }
    } catch (error) {
      showToast('error', getErrorMessage(error));
    }
  };

  const handleUpdateStatus = async (id, status) => {
    try {
      await contactAPI.updateStatus(id, { status });
      showToast('success', 'Contact status updated successfully');
      loadData();
    } catch (error) {
      showToast('error', getErrorMessage(error));
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this contact?')) return;
    
    try {
      await contactAPI.delete(id);
      showToast('success', 'Contact deleted successfully');
      loadData();
    } catch (error) {
      showToast('error', getErrorMessage(error));
    }
  };

  const getStatusBadge = (status) => {
    const configs = {
      new: { color: 'bg-blue-100 text-blue-700', label: 'New', icon: Clock },
      read: { color: 'bg-yellow-100 text-yellow-700', label: 'Read', icon: Eye },
      replied: { color: 'bg-green-100 text-green-700', label: 'Replied', icon: CheckCircle2 },
      archived: { color: 'bg-gray-100 text-gray-700', label: 'Archived', icon: Archive },
    };
    const config = configs[status] || configs.new;
    const Icon = config.icon;
    return (
      <span className={cn('inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium', config.color)}>
        <Icon className="h-3 w-3" />
        {config.label}
      </span>
    );
  };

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

  const filteredContacts = contacts.filter((contact) => {
    if (!searchTerm) return true;
    const search = searchTerm.toLowerCase();
    return (
      contact.name?.toLowerCase().includes(search) ||
      contact.email?.toLowerCase().includes(search) ||
      contact.phone?.toLowerCase().includes(search) ||
      contact.company?.toLowerCase().includes(search) ||
      contact.message?.toLowerCase().includes(search)
    );
  });

  if (loading && !contacts.length) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-8 w-8 animate-spin text-[#301CA0]" />
          <p className="text-sm text-muted-foreground">Loading contacts...</p>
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
              <Mail className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold bg-gradient-to-r from-[#301CA0] to-[#2a1a8a] bg-clip-text text-transparent">
                Contact Messages
              </h1>
              <p className="text-muted-foreground mt-1.5">
                Manage and respond to contact form submissions
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      {stats && (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
          <Card className="border-2 border-[#F1E2E2]">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground">Total</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-[#301CA0]">{stats.total}</div>
            </CardContent>
          </Card>
          <Card className="border-2 border-[#F1E2E2]">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground">New</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-600">{stats.new}</div>
            </CardContent>
          </Card>
          <Card className="border-2 border-[#F1E2E2]">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground">Read</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-yellow-600">{stats.read}</div>
            </CardContent>
          </Card>
          <Card className="border-2 border-[#F1E2E2]">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground">Replied</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">{stats.replied}</div>
            </CardContent>
          </Card>
          <Card className="border-2 border-[#F1E2E2]">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground">Today</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-purple-600">{stats.today}</div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Filters and Search */}
      <div className="flex flex-col sm:flex-row gap-4">
        <form onSubmit={handleSearch} className="flex-1 flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search contacts..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          <Button type="submit" variant="outline">
            Search
          </Button>
        </form>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-[180px]">
            <Filter className="h-4 w-4 mr-2" />
            <SelectValue placeholder="Filter by status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="new">New</SelectItem>
            <SelectItem value="read">Read</SelectItem>
            <SelectItem value="replied">Replied</SelectItem>
            <SelectItem value="archived">Archived</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Contacts Table */}
      <Card className="border-2 border-[#F1E2E2]">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Phone</TableHead>
                  <TableHead>Company</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredContacts.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                      No contacts found
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredContacts.map((contact) => (
                    <TableRow key={contact._id} className={cn(!contact.isRead && 'bg-blue-50/50')}>
                      <TableCell className="font-medium">
                        <div className="flex items-center gap-2">
                          {!contact.isRead && (
                            <span className="h-2 w-2 rounded-full bg-blue-600"></span>
                          )}
                          {contact.name}
                        </div>
                      </TableCell>
                      <TableCell>{contact.email}</TableCell>
                      <TableCell>{contact.phone}</TableCell>
                      <TableCell>{contact.company || '-'}</TableCell>
                      <TableCell>{getStatusBadge(contact.status)}</TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {formatDate(contact.createdAt)}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleViewContact(contact)}
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Select
                            value={contact.status}
                            onValueChange={(value) => handleUpdateStatus(contact._id, value)}
                          >
                            <SelectTrigger className="w-[120px] h-8">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="new">New</SelectItem>
                              <SelectItem value="read">Read</SelectItem>
                              <SelectItem value="replied">Replied</SelectItem>
                              <SelectItem value="archived">Archived</SelectItem>
                            </SelectContent>
                          </Select>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDelete(contact._id)}
                            className="text-red-600 hover:text-red-700"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* View Contact Dialog */}
      <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <User className="h-5 w-5" />
              Contact Details
            </DialogTitle>
            <DialogDescription>View full contact information</DialogDescription>
          </DialogHeader>
          {selectedContact && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-sm font-semibold text-muted-foreground">Name</Label>
                  <p className="mt-1 text-sm">{selectedContact.name}</p>
                </div>
                <div>
                  <Label className="text-sm font-semibold text-muted-foreground flex items-center gap-1">
                    <Mail className="h-3 w-3" />
                    Email
                  </Label>
                  <p className="mt-1 text-sm break-all">{selectedContact.email}</p>
                </div>
                <div>
                  <Label className="text-sm font-semibold text-muted-foreground flex items-center gap-1">
                    <Phone className="h-3 w-3" />
                    Phone
                  </Label>
                  <p className="mt-1 text-sm">{selectedContact.phone}</p>
                </div>
                <div>
                  <Label className="text-sm font-semibold text-muted-foreground flex items-center gap-1">
                    <Building className="h-3 w-3" />
                    Company
                  </Label>
                  <p className="mt-1 text-sm">{selectedContact.company || '-'}</p>
                </div>
                {selectedContact.budget && (
                  <div>
                    <Label className="text-sm font-semibold text-muted-foreground">Budget</Label>
                    <p className="mt-1 text-sm">{selectedContact.budget}</p>
                  </div>
                )}
                {selectedContact.solution && (
                  <div>
                    <Label className="text-sm font-semibold text-muted-foreground">Solution</Label>
                    <p className="mt-1 text-sm">{selectedContact.solution}</p>
                  </div>
                )}
                <div>
                  <Label className="text-sm font-semibold text-muted-foreground flex items-center gap-1">
                    <Calendar className="h-3 w-3" />
                    Submitted
                  </Label>
                  <p className="mt-1 text-sm">{formatDate(selectedContact.createdAt)}</p>
                </div>
                <div>
                  <Label className="text-sm font-semibold text-muted-foreground">Status</Label>
                  <div className="mt-1">{getStatusBadge(selectedContact.status)}</div>
                </div>
              </div>
              <div>
                <Label className="text-sm font-semibold text-muted-foreground flex items-center gap-1 mb-2">
                  <MessageSquare className="h-3 w-3" />
                  Message
                </Label>
                <p className="text-sm bg-[#F1E2E2]/30 p-3 rounded-lg whitespace-pre-wrap">
                  {selectedContact.message}
                </p>
              </div>
              <div className="flex gap-2 pt-4 border-t">
                <Button
                  variant="outline"
                  onClick={() => {
                    window.location.href = `mailto:${selectedContact.email}`;
                  }}
                  className="flex-1"
                >
                  <Mail className="h-4 w-4 mr-2" />
                  Reply via Email
                </Button>
                <Button
                  variant="outline"
                  onClick={() => {
                    const whatsappMessage = `Hi ${selectedContact.name}, thank you for contacting us!`;
                    const whatsappNumber = "8779742206";
                    const encodedMessage = encodeURIComponent(whatsappMessage);
                    window.open(`https://wa.me/${whatsappNumber}?text=${encodedMessage}`, '_blank');
                  }}
                  className="flex-1"
                >
                  <MessageSquare className="h-4 w-4 mr-2" />
                  Reply via WhatsApp
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

