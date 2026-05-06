'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import axios from 'axios';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { Card, CardBody, CardHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import Loading from '@/components/ui/Loading';
import { 
  User, 
  Mail, 
  Briefcase, 
  Building2, 
  Shield, 
  Calendar,
  Edit,
  Save,
  X,
  CheckCircle,
  AlertCircle,
  FileText
} from 'lucide-react';
import { formatDateTime } from '@/lib/utils/formatters';

export default function EmployeeProfilePage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    employeeId: '',
    department: '',
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [userRes, grievancesRes] = await Promise.all([
        axios.get('/api/auth/me'),
        axios.get('/api/grievances'),
      ]);

      if (userRes.data.success) {
        const userData = userRes.data.data;
        setUser(userData);
        setFormData({
          name: userData.name || '',
          email: userData.email || '',
          employeeId: userData.employee_id || '',
          department: userData.department || '',
        });
      }

      if (grievancesRes.data.success) {
        const grievances = grievancesRes.data.data.grievances || [];
        setStats({
          total: grievances.length,
          pending: grievances.filter((g: any) => g.status === 'NEW' || g.status === 'IN_PROGRESS').length,
          resolved: grievances.filter((g: any) => g.status === 'RESOLVED').length,
        });
      }
    } catch (error: any) {
      if (error.response?.status === 401) {
        router.push('/login');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = () => {
    setEditing(true);
    setSuccess('');
    setError('');
  };

  const handleCancel = () => {
    setEditing(false);
    setFormData({
      name: user.name || '',
      email: user.email || '',
      employeeId: user.employee_id || '',
      department: user.department || '',
    });
    setError('');
  };

  const handleSave = async () => {
    setError('');
    setSuccess('');
    setSaving(true);

    try {
      const response = await axios.put('/api/profile', {
        name: formData.name,
        email: formData.email,
        employeeId: formData.employeeId,
        department: formData.department,
      });

      if (response.data.success) {
        setSuccess('Profile updated successfully!');
        setEditing(false);
        
        // Update local user state with the response data
        setUser(response.data.data);
      }
    } catch (err: any) {
      if (err.response?.status === 401) {
        router.push('/login');
      } else {
        setError(err.response?.data?.error || 'Failed to update profile');
      }
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <Loading fullScreen text="Loading profile..." />;
  }

  if (!user) {
    return null;
  }

  return (
    <DashboardLayout user={user} role="EMPLOYEE">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          My Profile
        </h1>
        <p className="text-gray-600">
          View and manage your account information
        </p>
      </div>

      {/* Success/Error Messages */}
      {success && (
        <div className="mb-6 bg-green-50 border border-green-200 rounded-lg p-4 flex items-start animate-fade-in">
          <CheckCircle className="w-5 h-5 text-green-600 mr-3 flex-shrink-0 mt-0.5" />
          <p className="text-green-800">{success}</p>
        </div>
      )}

      {error && (
        <div className="mb-6 bg-red-50 border border-red-200 rounded-lg p-4 flex items-start animate-fade-in">
          <AlertCircle className="w-5 h-5 text-red-600 mr-3 flex-shrink-0 mt-0.5" />
          <p className="text-red-800">{error}</p>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Profile Card */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-900">
                Profile Information
              </h2>
              {!editing ? (
                <Button variant="outline" size="sm" onClick={handleEdit}>
                  <Edit className="w-4 h-4 mr-2" />
                  Edit Profile
                </Button>
              ) : (
                <div className="flex gap-2">
                  <Button variant="primary" size="sm" onClick={handleSave} isLoading={saving}>
                    <Save className="w-4 h-4 mr-2" />
                    Save
                  </Button>
                  <Button variant="outline" size="sm" onClick={handleCancel} disabled={saving}>
                    <X className="w-4 h-4 mr-2" />
                    Cancel
                  </Button>
                </div>
              )}
            </div>
          </CardHeader>
          <CardBody>
            <div className="space-y-6">
              {editing ? (
                <>
                  <Input
                    label="Full Name"
                    name="name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    icon={<User className="w-5 h-5" />}
                    required
                  />

                  <Input
                    label="Email Address"
                    name="email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    icon={<Mail className="w-5 h-5" />}
                    required
                  />

                  <Input
                    label="Employee ID"
                    name="employeeId"
                    value={formData.employeeId}
                    onChange={(e) => setFormData({ ...formData, employeeId: e.target.value })}
                    icon={<Briefcase className="w-5 h-5" />}
                  />

                  <Input
                    label="Department"
                    name="department"
                    value={formData.department}
                    onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                    icon={<Building2 className="w-5 h-5" />}
                  />
                </>
              ) : (
                <>
                  <div className="flex items-center py-3 border-b border-gray-100">
                    <User className="w-5 h-5 text-gray-400 mr-3" />
                    <div className="flex-1">
                      <p className="text-sm text-gray-600">Full Name</p>
                      <p className="text-base font-medium text-gray-900">{user.name}</p>
                    </div>
                  </div>

                  <div className="flex items-center py-3 border-b border-gray-100">
                    <Mail className="w-5 h-5 text-gray-400 mr-3" />
                    <div className="flex-1">
                      <p className="text-sm text-gray-600">Email Address</p>
                      <p className="text-base font-medium text-gray-900">{user.email}</p>
                    </div>
                  </div>

                  <div className="flex items-center py-3 border-b border-gray-100">
                    <Briefcase className="w-5 h-5 text-gray-400 mr-3" />
                    <div className="flex-1">
                      <p className="text-sm text-gray-600">Employee ID</p>
                      <p className="text-base font-medium text-gray-900">{user.employee_id || 'N/A'}</p>
                    </div>
                  </div>

                  <div className="flex items-center py-3 border-b border-gray-100">
                    <Building2 className="w-5 h-5 text-gray-400 mr-3" />
                    <div className="flex-1">
                      <p className="text-sm text-gray-600">Department</p>
                      <p className="text-base font-medium text-gray-900">{user.department || 'N/A'}</p>
                    </div>
                  </div>

                  <div className="flex items-center py-3">
                    <Shield className="w-5 h-5 text-gray-400 mr-3" />
                    <div className="flex-1">
                      <p className="text-sm text-gray-600">Role</p>
                      <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-700">
                        {user.role}
                      </span>
                    </div>
                  </div>
                </>
              )}
            </div>
          </CardBody>
        </Card>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Avatar Card */}
          <Card>
            <CardBody>
              <div className="text-center">
                <div className="w-24 h-24 rounded-full bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center text-white text-3xl font-bold mx-auto mb-4">
                  {user.name?.charAt(0).toUpperCase()}
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-1">
                  {user.name}
                </h3>
                <p className="text-sm text-gray-600 mb-2">{user.email}</p>
                <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-700">
                  Employee
                </span>
              </div>
            </CardBody>
          </Card>

          {/* My Stats */}
          {stats && (
            <Card>
              <CardHeader>
                <h3 className="text-lg font-semibold text-gray-900">
                  My Statistics
                </h3>
              </CardHeader>
              <CardBody>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <FileText className="w-5 h-5 text-blue-600 mr-2" />
                      <span className="text-sm text-gray-600">Total Grievances</span>
                    </div>
                    <span className="text-lg font-semibold text-gray-900">{stats.total}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <AlertCircle className="w-5 h-5 text-yellow-600 mr-2" />
                      <span className="text-sm text-gray-600">Pending</span>
                    </div>
                    <span className="text-lg font-semibold text-yellow-600">{stats.pending}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <CheckCircle className="w-5 h-5 text-green-600 mr-2" />
                      <span className="text-sm text-gray-600">Resolved</span>
                    </div>
                    <span className="text-lg font-semibold text-green-600">{stats.resolved}</span>
                  </div>
                </div>
              </CardBody>
            </Card>
          )}

          {/* Account Info */}
          <Card>
            <CardHeader>
              <h3 className="text-lg font-semibold text-gray-900">
                Account Information
              </h3>
            </CardHeader>
            <CardBody>
              <div className="space-y-3">
                <div className="flex items-center text-sm">
                  <Calendar className="w-4 h-4 mr-2 text-gray-400" />
                  <span className="text-gray-600">Member since:</span>
                </div>
                <p className="text-sm font-medium text-gray-900 ml-6">
                  {user.created_at ? formatDateTime(user.created_at) : 'N/A'}
                </p>
              </div>
            </CardBody>
          </Card>

          {/* Security Card */}
          <Card className="bg-gradient-to-br from-blue-50 to-purple-50 border-blue-200">
            <CardBody>
              <div className="text-center">
                <Shield className="w-12 h-12 text-blue-600 mx-auto mb-3" />
                <h3 className="font-semibold text-gray-900 mb-2">Security</h3>
                <p className="text-sm text-gray-600 mb-4">
                  Keep your account secure by using a strong password.
                </p>
                <Button variant="outline" fullWidth disabled>
                  Change Password
                </Button>
              </div>
            </CardBody>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}
