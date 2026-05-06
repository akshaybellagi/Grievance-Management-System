'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import axios from 'axios';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { Card, CardBody, CardHeader } from '@/components/ui/Card';
import Loading from '@/components/ui/Loading';
import { Users as UsersIcon, Mail, Briefcase, Shield, User } from 'lucide-react';

export default function UsersPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [userRes, usersRes] = await Promise.all([
        axios.get('/api/auth/me'),
        axios.get('/api/users'),
      ]);

      if (userRes.data.success) {
        setUser(userRes.data.data);
      }

      if (usersRes.data.success) {
        setUsers(usersRes.data.data.users || []);
      }
    } catch (error: any) {
      if (error.response?.status === 401) {
        router.push('/login');
      }
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <Loading fullScreen text="Loading users..." />;
  }

  if (!user) {
    return null;
  }

  const stats = {
    total: users.length,
    admins: users.filter(u => u.role === 'ADMIN').length,
    employees: users.filter(u => u.role === 'EMPLOYEE').length,
  };

  return (
    <DashboardLayout user={user} role="ADMIN">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          User Management
        </h1>
        <p className="text-gray-600">
          Manage system users and their roles
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <Card>
          <CardBody>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 mb-1">Total Users</p>
                <p className="text-3xl font-bold text-gray-900">{stats.total}</p>
              </div>
              <div className="bg-blue-50 p-3 rounded-xl">
                <UsersIcon className="w-8 h-8 text-blue-600" />
              </div>
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardBody>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 mb-1">Admins</p>
                <p className="text-3xl font-bold text-purple-600">{stats.admins}</p>
              </div>
              <div className="bg-purple-50 p-3 rounded-xl">
                <Shield className="w-8 h-8 text-purple-600" />
              </div>
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardBody>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 mb-1">Employees</p>
                <p className="text-3xl font-bold text-green-600">{stats.employees}</p>
              </div>
              <div className="bg-green-50 p-3 rounded-xl">
                <User className="w-8 h-8 text-green-600" />
              </div>
            </div>
          </CardBody>
        </Card>
      </div>

      {/* Users List */}
      <Card>
        <CardHeader>
          <h2 className="text-lg font-semibold text-gray-900">All Users</h2>
        </CardHeader>
        <CardBody>
          <div className="space-y-4">
            {users.map((u, index) => (
              <div
                key={u.id}
                className="flex items-center justify-between p-4 rounded-lg hover:bg-gray-50 transition-colors border border-gray-100"
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-semibold text-lg">
                    {u.name.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">{u.name}</h3>
                    <div className="flex items-center gap-4 text-sm text-gray-500 mt-1">
                      <span className="flex items-center">
                        <Mail className="w-4 h-4 mr-1.5" />
                        {u.email}
                      </span>
                      <span className="flex items-center">
                        <Briefcase className="w-4 h-4 mr-1.5" />
                        {u.department}
                      </span>
                      <span className="text-gray-400">•</span>
                      <span>{u.employee_id}</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-medium ${
                      u.role === 'ADMIN'
                        ? 'bg-purple-100 text-purple-700'
                        : 'bg-blue-100 text-blue-700'
                    }`}
                  >
                    {u.role}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </CardBody>
      </Card>

      {/* Coming Soon */}
      <Card className="mt-6 bg-gradient-to-br from-blue-50 to-purple-50 border-blue-200">
        <CardBody>
          <div className="text-center py-8">
            <UsersIcon className="w-16 h-16 text-blue-600 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              Advanced User Management Coming Soon
            </h3>
            <p className="text-gray-600 mb-4">
              Features like add/edit users, role management, and permissions will be available soon.
            </p>
          </div>
        </CardBody>
      </Card>
    </DashboardLayout>
  );
}
