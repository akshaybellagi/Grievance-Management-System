'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import axios from 'axios';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { Card, CardBody, CardHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import Loading from '@/components/ui/Loading';
import { FileText, Clock, CheckCircle, PlusCircle, MessageSquare } from 'lucide-react';

export default function EmployeeDashboard() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [grievances, setGrievances] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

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
        setUser(userRes.data.data);
      }
      if (grievancesRes.data.success) {
        setGrievances(grievancesRes.data.data.grievances || []);
      }
    } catch (error: any) {
      if (error.response?.status === 401) {
        router.push('/login');
      }
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <Loading fullScreen text="Loading dashboard..." />;
  }

  if (!user) {
    return null;
  }

  const stats = {
    total: grievances.length,
    pending: grievances.filter(g => g.status === 'NEW' || g.status === 'IN_PROGRESS').length,
    resolved: grievances.filter(g => g.status === 'RESOLVED').length,
  };

  return (
    <DashboardLayout user={user} role="EMPLOYEE">
      {/* Welcome Section */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          Welcome back, {user.name}! 👋
        </h1>
        <p className="text-gray-600">
          Track and manage your grievances from one place.
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <Card className="animate-fade-in">
          <CardBody>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 mb-1">
                  My Grievances
                </p>
                <p className="text-3xl font-bold text-gray-900">{stats.total}</p>
              </div>
              <div className="bg-blue-50 p-3 rounded-xl">
                <FileText className="w-8 h-8 text-blue-600" />
              </div>
            </div>
          </CardBody>
        </Card>

        <Card className="animate-fade-in" style={{ animationDelay: '100ms' }}>
          <CardBody>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 mb-1">Pending</p>
                <p className="text-3xl font-bold text-yellow-600">{stats.pending}</p>
              </div>
              <div className="bg-yellow-50 p-3 rounded-xl">
                <Clock className="w-8 h-8 text-yellow-600" />
              </div>
            </div>
          </CardBody>
        </Card>

        <Card className="animate-fade-in" style={{ animationDelay: '200ms' }}>
          <CardBody>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 mb-1">Resolved</p>
                <p className="text-3xl font-bold text-green-600">{stats.resolved}</p>
              </div>
              <div className="bg-green-50 p-3 rounded-xl">
                <CheckCircle className="w-8 h-8 text-green-600" />
              </div>
            </div>
          </CardBody>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Quick Actions */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <h2 className="text-lg font-semibold text-gray-900">Quick Actions</h2>
          </CardHeader>
          <CardBody>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <button
                onClick={() => router.push('/employee/grievances/new')}
                className="group p-6 border-2 border-blue-200 rounded-xl hover:bg-blue-50 hover:border-blue-400 transition-all text-left"
              >
                <div className="flex items-start">
                  <div className="bg-blue-100 p-3 rounded-xl mr-4 group-hover:bg-blue-200 transition-colors">
                    <PlusCircle className="w-6 h-6 text-blue-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-1">
                      Submit New Grievance
                    </h3>
                    <p className="text-sm text-gray-600">
                      Report a new issue or complaint
                    </p>
                  </div>
                </div>
              </button>

              <button
                onClick={() => router.push('/employee/grievances')}
                className="group p-6 border-2 border-gray-200 rounded-xl hover:bg-gray-50 hover:border-gray-400 transition-all text-left"
              >
                <div className="flex items-start">
                  <div className="bg-gray-100 p-3 rounded-xl mr-4 group-hover:bg-gray-200 transition-colors">
                    <FileText className="w-6 h-6 text-gray-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-1">
                      View My Grievances
                    </h3>
                    <p className="text-sm text-gray-600">
                      Check status of your submissions
                    </p>
                  </div>
                </div>
              </button>
            </div>
          </CardBody>
        </Card>

        {/* Help Card */}
        <Card className="bg-gradient-to-br from-blue-500 to-purple-600 text-white">
          <CardBody>
            <MessageSquare className="w-12 h-12 mb-4 text-white opacity-90" />
            <h3 className="text-lg font-semibold mb-2">Need Help?</h3>
            <p className="text-sm text-blue-50 mb-4">
              Our support team is here to assist you with any questions or concerns.
            </p>
            <Button
              variant="secondary"
              className="w-full bg-white text-blue-600 hover:bg-blue-50"
            >
              Contact Support
            </Button>
          </CardBody>
        </Card>
      </div>

      {/* Recent Grievances */}
      {grievances.length > 0 && (
        <Card className="mt-6">
          <CardHeader>
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-900">
                Recent Grievances
              </h2>
              <button
                onClick={() => router.push('/employee/grievances')}
                className="text-sm text-blue-600 hover:text-blue-700 font-medium"
              >
                View all →
              </button>
            </div>
          </CardHeader>
          <CardBody>
            <div className="space-y-4">
              {grievances.slice(0, 5).map((grievance) => (
                <div
                  key={grievance.id}
                  className="flex items-start gap-4 p-4 rounded-lg hover:bg-gray-50 transition-colors cursor-pointer"
                  onClick={() => router.push(`/employee/grievances/${grievance.id}`)}
                >
                  <div className="flex-shrink-0">
                    <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
                      <FileText className="w-5 h-5 text-blue-600" />
                    </div>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">
                      {grievance.subject}
                    </p>
                    <p className="text-sm text-gray-500">
                      {grievance.ticket_id} • {new Date(grievance.created_at).toLocaleDateString()}
                    </p>
                  </div>
                  <span className={`px-2.5 py-1 rounded-full text-xs font-medium whitespace-nowrap ${
                    grievance.status === 'NEW' ? 'bg-blue-100 text-blue-700' :
                    grievance.status === 'IN_PROGRESS' ? 'bg-purple-100 text-purple-700' :
                    grievance.status === 'RESOLVED' ? 'bg-green-100 text-green-700' :
                    'bg-gray-100 text-gray-700'
                  }`}>
                    {grievance.status.replace('_', ' ')}
                  </span>
                </div>
              ))}
            </div>
          </CardBody>
        </Card>
      )}

      {/* Empty State */}
      {grievances.length === 0 && (
        <Card className="mt-6">
          <CardBody>
            <div className="text-center py-12">
              <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                No grievances yet
              </h3>
              <p className="text-gray-600 mb-6">
                Get started by submitting your first grievance
              </p>
              <Button
                variant="primary"
                onClick={() => router.push('/employee/grievances/new')}
              >
                <PlusCircle className="w-4 h-4 mr-2" />
                Submit Grievance
              </Button>
            </div>
          </CardBody>
        </Card>
      )}
    </DashboardLayout>
  );
}
