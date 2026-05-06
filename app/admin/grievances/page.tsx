'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import axios from 'axios';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { Card, CardBody } from '@/components/ui/Card';
import { StatusBadge, PriorityBadge } from '@/components/ui/StatusBadge';
import { Input } from '@/components/ui/Input';
import Loading from '@/components/ui/Loading';
import { formatDateTime } from '@/lib/utils/formatters';
import { Search, Filter, FileText, User, Building2, Calendar } from 'lucide-react';

export default function AdminGrievancesPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [grievances, setGrievances] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState({
    status: '',
    department: '',
    search: '',
  });

  useEffect(() => {
    fetchUser();
  }, []);

  useEffect(() => {
    if (user) {
      fetchGrievances();
    }
  }, [filter, user]);

  const fetchUser = async () => {
    try {
      const response = await axios.get('/api/auth/me');
      if (response.data.success) {
        setUser(response.data.data);
      }
    } catch (error: any) {
      if (error.response?.status === 401) {
        router.push('/login');
      }
    }
  };

  const fetchGrievances = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (filter.status) params.append('status', filter.status);
      if (filter.department) params.append('department', filter.department);
      if (filter.search) params.append('search', filter.search);

      const response = await axios.get(`/api/grievances?${params.toString()}`);
      if (response.data.success) {
        setGrievances(response.data.data.grievances || []);
      }
    } catch (error) {
      console.error('Error fetching grievances:', error);
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return <Loading fullScreen text="Loading..." />;
  }

  return (
    <DashboardLayout user={user} role="ADMIN">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          All Grievances
        </h1>
        <p className="text-gray-600">
          Manage and track all employee grievances
        </p>
      </div>

      {/* Filters */}
      <Card className="mb-6">
        <CardBody>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Input
              placeholder="Search by ticket ID or subject..."
              value={filter.search}
              onChange={(e) => setFilter({ ...filter, search: e.target.value })}
              icon={<Search className="w-5 h-5" />}
            />
            <div>
              <select
                value={filter.status}
                onChange={(e) => setFilter({ ...filter, status: e.target.value })}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
              >
                <option value="">All Status</option>
                <option value="NEW">New</option>
                <option value="IN_PROGRESS">In Progress</option>
                <option value="HOLD">On Hold</option>
                <option value="RESOLVED">Resolved</option>
                <option value="REJECTED">Rejected</option>
              </select>
            </div>
            <div>
              <select
                value={filter.department}
                onChange={(e) => setFilter({ ...filter, department: e.target.value })}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
              >
                <option value="">All Departments</option>
                <option value="IT">IT</option>
                <option value="HR">HR</option>
                <option value="Finance">Finance</option>
                <option value="Operations">Operations</option>
                <option value="Sales">Sales</option>
                <option value="Marketing">Marketing</option>
              </select>
            </div>
          </div>
        </CardBody>
      </Card>

      {/* Grievances List */}
      {loading ? (
        <Loading text="Loading grievances..." />
      ) : grievances.length === 0 ? (
        <Card>
          <CardBody>
            <div className="text-center py-12">
              <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                No grievances found
              </h3>
              <p className="text-gray-500">
                {filter.search || filter.status || filter.department
                  ? 'Try adjusting your filters'
                  : 'No grievances have been submitted yet'}
              </p>
            </div>
          </CardBody>
        </Card>
      ) : (
        <div className="space-y-4">
          {grievances.map((grievance, index) => (
            <Card
              key={grievance.id}
              hover
              onClick={() => router.push(`/admin/grievances/${grievance.id}`)}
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
                        <User className="w-4 h-4 mr-1.5" />
                        {grievance.employee_name}
                      </span>
                      <span className="flex items-center">
                        <Building2 className="w-4 h-4 mr-1.5" />
                        {grievance.department}
                      </span>
                      <span className="flex items-center">
                        <Calendar className="w-4 h-4 mr-1.5" />
                        {formatDateTime(grievance.created_at)}
                      </span>
                    </div>
                  </div>
                  <div className="flex lg:flex-col items-center gap-2">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        router.push(`/admin/grievances/${grievance.id}`);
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

      {/* Results count */}
      {!loading && grievances.length > 0 && (
        <div className="mt-6 text-center text-sm text-gray-600">
          Showing {grievances.length} grievance{grievances.length !== 1 ? 's' : ''}
        </div>
      )}
    </DashboardLayout>
  );
}
