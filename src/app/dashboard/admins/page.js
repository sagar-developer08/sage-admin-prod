'use client';

import { useState, useEffect } from 'react';
import { adminAPI } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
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
  DialogTrigger,
} from '@/components/ui/dialog';
import { Plus, Edit, Trash2 } from 'lucide-react';

export default function AdminsPage() {
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [admins, setAdmins] = useState([]);
  const [editingAdmin, setEditingAdmin] = useState(null);
  const [adminDialogOpen, setAdminDialogOpen] = useState(false);
  const [adminForm, setAdminForm] = useState({
    email: '',
    password: '',
    currentPassword: '',
  });

  useEffect(() => {
    loadAdmins();
  }, []);

  const loadAdmins = async () => {
    setLoading(true);
    try {
      const data = await adminAPI.getAll();
      setAdmins(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Error loading admins:', error);
      setAdmins([]);
    } finally {
      setLoading(false);
    }
  };

  const handleAddAdmin = () => {
    setEditingAdmin(null);
    setAdminForm({
      email: '',
      password: '',
      currentPassword: '',
    });
    setAdminDialogOpen(true);
  };

  const handleEditAdmin = (admin) => {
    setEditingAdmin(admin);
    setAdminForm({
      email: admin.email || '',
      password: '',
      currentPassword: '',
    });
    setAdminDialogOpen(true);
  };

  const handleSaveAdmin = async () => {
    if (!adminForm.email) {
      alert('Email is required');
      return;
    }

    if (!editingAdmin && !adminForm.password) {
      alert('Password is required for new admins');
      return;
    }

    setSaving(true);
    try {
      if (editingAdmin?._id || editingAdmin?.id) {
        const updateData = { email: adminForm.email };
        if (adminForm.password) {
          updateData.password = adminForm.password;
          updateData.currentPassword = adminForm.currentPassword;
        }
        await adminAPI.update(editingAdmin._id || editingAdmin.id, updateData);
      } else {
        await adminAPI.create({
          email: adminForm.email,
          password: adminForm.password,
        });
      }
      alert('Admin saved successfully!');
      setAdminDialogOpen(false);
      setAdminForm({ email: '', password: '', currentPassword: '' });
      await loadAdmins();
    } catch (error) {
      console.error('Error saving admin:', error);
      alert('Error saving admin: ' + (error.response?.data?.message || error.message));
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteAdmin = async (adminId) => {
    if (confirm('Are you sure you want to delete this admin? This action cannot be undone.')) {
      try {
        await adminAPI.delete(adminId);
        alert('Admin deleted successfully!');
        await loadAdmins();
      } catch (error) {
        console.error('Error deleting admin:', error);
        alert('Error deleting admin: ' + (error.response?.data?.message || error.message));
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
          <h1 className="text-xl font-bold text-gray-900 dark:text-white">Admin Users</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-2">
            Manage admin users and their access
          </p>
        </div>
        <Dialog open={adminDialogOpen} onOpenChange={setAdminDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={handleAddAdmin}>
              <Plus className="h-4 w-4 mr-2" />
              Add Admin
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>
                {editingAdmin ? 'Edit Admin' : 'Add New Admin'}
              </DialogTitle>
              <DialogDescription>
                {editingAdmin
                  ? 'Update admin email or password. Leave password blank to keep current password.'
                  : 'Create a new admin user with email and password.'}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 mt-4">
              <div>
                <Label>Email *</Label>
                <Input
                  type="email"
                  value={adminForm.email}
                  onChange={(e) =>
                    setAdminForm({ ...adminForm, email: e.target.value })
                  }
                  placeholder="admin@example.com"
                />
              </div>
              {editingAdmin && (
                <div>
                  <Label>Current Password (required if changing password)</Label>
                  <Input
                    type="password"
                    value={adminForm.currentPassword}
                    onChange={(e) =>
                      setAdminForm({ ...adminForm, currentPassword: e.target.value })
                    }
                    placeholder="Enter current password"
                  />
                </div>
              )}
              <div>
                <Label>
                  {editingAdmin ? 'New Password (leave blank to keep current)' : 'Password *'}
                </Label>
                <Input
                  type="password"
                  value={adminForm.password}
                  onChange={(e) =>
                    setAdminForm({ ...adminForm, password: e.target.value })
                  }
                  placeholder={editingAdmin ? 'Enter new password' : 'Enter password'}
                />
              </div>
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setAdminDialogOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={handleSaveAdmin} disabled={saving}>
                  {saving ? 'Saving...' : 'Save Admin'}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Admins List</CardTitle>
          <CardDescription>All admin users with access to this panel</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Email</TableHead>
                <TableHead>Created At</TableHead>
                <TableHead>Updated At</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {admins.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} className="text-center text-gray-500">
                    No admins found. Add your first admin!
                  </TableCell>
                </TableRow>
              ) : (
                admins.map((admin) => (
                  <TableRow key={admin._id || admin.id}>
                    <TableCell className="font-medium">{admin.email}</TableCell>
                    <TableCell>
                      {admin.createdAt
                        ? new Date(admin.createdAt).toLocaleDateString()
                        : 'N/A'}
                    </TableCell>
                    <TableCell>
                      {admin.updatedAt
                        ? new Date(admin.updatedAt).toLocaleDateString()
                        : 'N/A'}
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-2">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleEditAdmin(admin)}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleDeleteAdmin(admin._id || admin.id)}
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

