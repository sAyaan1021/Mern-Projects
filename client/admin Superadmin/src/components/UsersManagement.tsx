import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from './ui/table';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from './ui/dialog';
import { Badge } from './ui/badge';
import { Search, Plus, Edit, Trash2, UserPlus } from 'lucide-react';
import { Checkbox } from './ui/checkbox';

interface Admin {
  id: number;
  name: string;
  email: string;
  state: string;
  createdDate: string;
  status: 'active' | 'inactive';
  permissions: {
    viewAnalytics: boolean;
    exportData: boolean;
    manageStates: boolean;
    uploadData: boolean;
  };
}

export function UsersManagement() {
  const [admins, setAdmins] = useState<Admin[]>([
    {
      id: 1,
      name: 'Maharashtra Admin',
      email: 'maharashtra@admin.in',
      state: 'Maharashtra',
      createdDate: '2025-01-15',
      status: 'active',
      permissions: {
        viewAnalytics: true,
        exportData: true,
        manageStates: false,
        uploadData: true,
      },
    },
    {
      id: 2,
      name: 'Karnataka Admin',
      email: 'karnataka@admin.in',
      state: 'Karnataka',
      createdDate: '2025-02-10',
      status: 'active',
      permissions: {
        viewAnalytics: true,
        exportData: false,
        manageStates: false,
        uploadData: true,
      },
    },
    {
      id: 3,
      name: 'Tamil Nadu Admin',
      email: 'tamilnadu@admin.in',
      state: 'Tamil Nadu',
      createdDate: '2025-03-05',
      status: 'active',
      permissions: {
        viewAnalytics: true,
        exportData: true,
        manageStates: false,
        uploadData: false,
      },
    },
  ]);

  const [searchTerm, setSearchTerm] = useState('');
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [editingAdmin, setEditingAdmin] = useState<Admin | null>(null);

  // Form state
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    state: '',
    password: '',
    permissions: {
      viewAnalytics: true,
      exportData: false,
      manageStates: false,
      uploadData: false,
    },
  });

  const filteredAdmins = admins.filter(
    (admin) =>
      admin.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      admin.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      admin.state.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleCreateAdmin = (e: React.FormEvent) => {
    e.preventDefault();
    
    const newAdmin: Admin = {
      id: admins.length + 1,
      name: formData.name,
      email: formData.email,
      state: formData.state,
      createdDate: new Date().toISOString().split('T')[0],
      status: 'active',
      permissions: formData.permissions,
    };

    setAdmins([...admins, newAdmin]);
    setIsCreateDialogOpen(false);
    resetForm();
    alert('Admin created successfully!');
  };

  const handleUpdateAdmin = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!editingAdmin) return;

    const updatedAdmins = admins.map((admin) =>
      admin.id === editingAdmin.id
        ? {
            ...admin,
            name: formData.name,
            email: formData.email,
            state: formData.state,
            permissions: formData.permissions,
          }
        : admin
    );

    setAdmins(updatedAdmins);
    setEditingAdmin(null);
    resetForm();
    alert('Admin updated successfully!');
  };

  const handleDeleteAdmin = (id: number) => {
    if (confirm('Are you sure you want to delete this admin?')) {
      setAdmins(admins.filter((admin) => admin.id !== id));
      alert('Admin deleted successfully!');
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      email: '',
      state: '',
      password: '',
      permissions: {
        viewAnalytics: true,
        exportData: false,
        manageStates: false,
        uploadData: false,
      },
    });
  };

  const openEditDialog = (admin: Admin) => {
    setEditingAdmin(admin);
    setFormData({
      name: admin.name,
      email: admin.email,
      state: admin.state,
      password: '',
      permissions: admin.permissions,
    });
  };

  const AdminForm = ({ isEdit = false }: { isEdit?: boolean }) => (
    <form onSubmit={isEdit ? handleUpdateAdmin : handleCreateAdmin} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="name">Admin Name</Label>
        <Input
          id="name"
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          placeholder="Enter admin name"
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="email">Email Address</Label>
        <Input
          id="email"
          type="email"
          value={formData.email}
          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
          placeholder="admin@example.com"
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="state">State</Label>
        <Input
          id="state"
          value={formData.state}
          onChange={(e) => setFormData({ ...formData, state: e.target.value })}
          placeholder="Enter state name"
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="password">{isEdit ? 'New Password (leave blank to keep current)' : 'Password'}</Label>
        <Input
          id="password"
          type="password"
          value={formData.password}
          onChange={(e) => setFormData({ ...formData, password: e.target.value })}
          placeholder="Enter password"
          required={!isEdit}
        />
      </div>

      <div className="space-y-3">
        <Label>Permissions</Label>
        <div className="space-y-2">
          <div className="flex items-center space-x-2">
            <Checkbox
              id="viewAnalytics"
              checked={formData.permissions.viewAnalytics}
              onCheckedChange={(checked) =>
                setFormData({
                  ...formData,
                  permissions: { ...formData.permissions, viewAnalytics: checked as boolean },
                })
              }
            />
            <label htmlFor="viewAnalytics" className="text-gray-700 cursor-pointer">
              View Analytics
            </label>
          </div>

          <div className="flex items-center space-x-2">
            <Checkbox
              id="exportData"
              checked={formData.permissions.exportData}
              onCheckedChange={(checked) =>
                setFormData({
                  ...formData,
                  permissions: { ...formData.permissions, exportData: checked as boolean },
                })
              }
            />
            <label htmlFor="exportData" className="text-gray-700 cursor-pointer">
              Export Data
            </label>
          </div>

          <div className="flex items-center space-x-2">
            <Checkbox
              id="manageStates"
              checked={formData.permissions.manageStates}
              onCheckedChange={(checked) =>
                setFormData({
                  ...formData,
                  permissions: { ...formData.permissions, manageStates: checked as boolean },
                })
              }
            />
            <label htmlFor="manageStates" className="text-gray-700 cursor-pointer">
              Manage States
            </label>
          </div>

          <div className="flex items-center space-x-2">
            <Checkbox
              id="uploadData"
              checked={formData.permissions.uploadData}
              onCheckedChange={(checked) =>
                setFormData({
                  ...formData,
                  permissions: { ...formData.permissions, uploadData: checked as boolean },
                })
              }
            />
            <label htmlFor="uploadData" className="text-gray-700 cursor-pointer">
              Upload Data
            </label>
          </div>
        </div>
      </div>

      <div className="flex gap-2 pt-4">
        <Button type="submit" className="bg-blue-600 hover:bg-blue-700">
          {isEdit ? 'Update Admin' : 'Create Admin'}
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => {
            setIsCreateDialogOpen(false);
            setEditingAdmin(null);
            resetForm();
          }}
        >
          Cancel
        </Button>
      </div>
    </form>
  );

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <CardTitle className="flex items-center gap-2">
              <UserPlus className="w-5 h-5" />
              Admin Management
            </CardTitle>
            <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
              <DialogTrigger asChild>
                <Button className="bg-blue-600 hover:bg-blue-700">
                  <Plus className="w-4 h-4 mr-2" />
                  Create New Admin
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>Create New State Admin</DialogTitle>
                </DialogHeader>
                <AdminForm />
              </DialogContent>
            </Dialog>
          </div>
        </CardHeader>
        <CardContent>
          {/* Search Bar */}
          <div className="mb-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                placeholder="Search admins by name, email, or state..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          {/* Admins Table */}
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>State</TableHead>
                  <TableHead>Created Date</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Permissions</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredAdmins.map((admin) => (
                  <TableRow key={admin.id}>
                    <TableCell>{admin.name}</TableCell>
                    <TableCell>{admin.email}</TableCell>
                    <TableCell>{admin.state}</TableCell>
                    <TableCell>{admin.createdDate}</TableCell>
                    <TableCell>
                      <Badge
                        className={
                          admin.status === 'active'
                            ? 'bg-green-100 text-green-700 hover:bg-green-100'
                            : 'bg-gray-100 text-gray-700 hover:bg-gray-100'
                        }
                      >
                        {admin.status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-wrap gap-1">
                        {admin.permissions.viewAnalytics && (
                          <Badge variant="outline" className="text-xs">View</Badge>
                        )}
                        {admin.permissions.exportData && (
                          <Badge variant="outline" className="text-xs">Export</Badge>
                        )}
                        {admin.permissions.manageStates && (
                          <Badge variant="outline" className="text-xs">Manage</Badge>
                        )}
                        {admin.permissions.uploadData && (
                          <Badge variant="outline" className="text-xs">Upload</Badge>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Dialog
                          open={editingAdmin?.id === admin.id}
                          onOpenChange={(open) => {
                            if (!open) {
                              setEditingAdmin(null);
                              resetForm();
                            }
                          }}
                        >
                          <DialogTrigger asChild>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => openEditDialog(admin)}
                            >
                              <Edit className="w-4 h-4" />
                            </Button>
                          </DialogTrigger>
                          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                            <DialogHeader>
                              <DialogTitle>Edit Admin</DialogTitle>
                            </DialogHeader>
                            <AdminForm isEdit />
                          </DialogContent>
                        </Dialog>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleDeleteAdmin(admin.id)}
                          className="text-red-600 hover:text-red-700 hover:bg-red-50"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {filteredAdmins.length === 0 && (
            <div className="text-center py-8 text-gray-500">
              No admins found matching your search.
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
