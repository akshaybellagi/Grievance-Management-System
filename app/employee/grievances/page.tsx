'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import axios from 'axios';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { Card, CardBody } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { StatusBadge, PriorityBadge } from '@/components/ui/StatusBadge';
import Loading from '@/components/ui/Loading';
import { formatDateTime } from '@/lib/utils/formatters';
import { FileText, PlusCircle, Calendar, MessageSquare } from 'lucide-react';

export default function EmployeeGrievancesPage() {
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
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <Loading fullScreen text="Loading grievances..." />;
  }

  if (!user) {
    return null;
  }

  return (
    <DashboardLayout user={user} role="EMPLOYEE">
      {/* Header */}
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            My Grievances
          </h1>
          <p className="text-gray-600">
            Track and manage your submitted grievances
          </p>
        </div>
        <Button
          variant="primary"
          onClick={() => router.push('/employee/grievances/new')}
        >
          <PlusCircle className="w-5 h-5 mr-2" />
          Submit New
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <Card>
          <CardBody>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 mb-1">Total</p>
                <p className="text-3xl font-bold text-gray-900">{grievances.length}</p>
              </div>
              <div className="bg-blue-50 p-3 rounded-xl">
                <FileText className="w-8 h-8 text-blue-600" />
              </div>
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardBody>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 mb-1">Pending</p>
                <p className="text-3xl font-bold text-yellow-600">
                  {grievances.filter(g => g.status === 'NEW' || g.status === 'IN_PROGRESS').length}
                </p>
              </div>
              <div className="bg-yellow-50 p-3 rounded-xl">
                <MessageSquare className="w-8 h-8 text-yellow-600" />
              </div>
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardBody>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 mb-1">Resolved</p>
                <p className="text-3xl font-bold text-green-600">
                  {grievances.filter(g => g.status === 'RESOLVED').length}
                </p>
              </div>
              <div className="bg-green-50 p-3 rounded-xl">
                <FileText className="w-8 h-8 text-green-600" />
              </div>
            </div>
          </CardBody>
        </Card>
      </div>

      {/* Grievances List */}
      {grievances.length === 0 ? (
        <Card>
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
      ) : (
        <div className="space-y-4">
          {grievances.map((grievance, index) => (
            <Card
              key={grievance.id}
              hover
              onClick={() => router.push(`/employee/grievances/${grievance.id}`)}
              className="animate-fade-in"
              style={{ animationDelay: `${index * 50}ms` }}
            >
              <CardBody>
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 mb-3">
                      <span className="text-lg font-semibold text-blue-600">
                        {grievance.ticket_id}
                      </span>
                      <StatusBadge status={grievance.status} />
                      <PriorityBadge priority={grievance.priority} />
                    </div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">
                      {grievance.subject}
                    </h3>
                    <p className="text-gray-600 mb-3 line-clamp-2">
                      {grievance.description}
                    </p>
                    <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500">
                      <span className="flex items-center">
                        <Calendar className="w-4 h-4 mr-1.5" />
                        {formatDateTime(grievance.created_at)}
                      </span>
                      <span className="flex items-center">
                        <FileText className="w-4 h-4 mr-1.5" />
                        {grievance.grievance_type?.replace('_', ' ')}
                      </span>
                    </div>
                  </div>
                  <div className="flex lg:flex-col items-center gap-2">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        router.push(`/employee/grievances/${grievance.id}`);
                      }}
                      className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium whitespace-nowrap"
                    >
                      View Details
                    </button>
                  </div>
                </div>
              </CardBody>
            </Card>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}
