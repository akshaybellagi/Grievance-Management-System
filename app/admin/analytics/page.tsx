'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import axios from 'axios';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { Card, CardBody, CardHeader } from '@/components/ui/Card';
import Loading from '@/components/ui/Loading';
import { BarChart3, TrendingUp, TrendingDown, Activity, PieChart } from 'lucide-react';

export default function AnalyticsPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [userRes, statsRes] = await Promise.all([
        axios.get('/api/auth/me'),
        axios.get('/api/dashboard/stats'),
      ]);

      if (userRes.data.success) {
        setUser(userRes.data.data);
      }

      if (statsRes.data.success) {
        setStats(statsRes.data.data);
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
    return <Loading fullScreen text="Loading analytics..." />;
  }

  if (!user) {
    return null;
  }

  const resolutionRate = stats?.total > 0 
    ? Math.round((stats.resolved / stats.total) * 100) 
    : 0;

  return (
    <DashboardLayout user={user} role="ADMIN">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          Analytics & Reports
        </h1>
        <p className="text-gray-600">
          Comprehensive insights and statistics
        </p>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <Card>
          <CardBody>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 mb-1">Total Grievances</p>
                <p className="text-3xl font-bold text-gray-900">{stats?.total || 0}</p>
                <p className="text-xs text-green-600 mt-1 flex items-center">
                  <TrendingUp className="w-3 h-3 mr-1" />
                  All time
                </p>
              </div>
              <div className="bg-blue-50 p-3 rounded-xl">
                <Activity className="w-8 h-8 text-blue-600" />
              </div>
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardBody>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 mb-1">Resolution Rate</p>
                <p className="text-3xl font-bold text-green-600">{resolutionRate}%</p>
                <p className="text-xs text-gray-500 mt-1">
                  {stats?.resolved || 0} of {stats?.total || 0} resolved
                </p>
              </div>
              <div className="bg-green-50 p-3 rounded-xl">
                <TrendingUp className="w-8 h-8 text-green-600" />
              </div>
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardBody>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 mb-1">Pending</p>
                <p className="text-3xl font-bold text-yellow-600">{stats?.pending || 0}</p>
                <p className="text-xs text-gray-500 mt-1">
                  Awaiting action
                </p>
              </div>
              <div className="bg-yellow-50 p-3 rounded-xl">
                <Activity className="w-8 h-8 text-yellow-600" />
              </div>
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardBody>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 mb-1">This Month</p>
                <p className="text-3xl font-bold text-purple-600">{stats?.thisMonth || 0}</p>
                <p className="text-xs text-gray-500 mt-1">
                  New submissions
                </p>
              </div>
              <div className="bg-purple-50 p-3 rounded-xl">
                <BarChart3 className="w-8 h-8 text-purple-600" />
              </div>
            </div>
          </CardBody>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Department-wise Distribution */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-900">
                Department-wise Distribution
              </h2>
              <PieChart className="w-5 h-5 text-gray-400" />
            </div>
          </CardHeader>
          <CardBody>
            {stats?.departmentWise && stats.departmentWise.length > 0 ? (
              <div className="space-y-4">
                {stats.departmentWise.map((dept: any, index: number) => (
                  <div key={index} className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium text-gray-700">
                          {dept.department}
                        </span>
                        <span className="text-sm font-semibold text-gray-900">
                          {dept.count}
                        </span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div
                          className="bg-gradient-to-r from-blue-500 to-purple-600 h-2 rounded-full transition-all"
                          style={{
                            width: `${(dept.count / stats.total) * 100}%`,
                          }}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500">
                No data available
              </div>
            )}
          </CardBody>
        </Card>

        {/* Status-wise Distribution */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-900">
                Status-wise Distribution
              </h2>
              <BarChart3 className="w-5 h-5 text-gray-400" />
            </div>
          </CardHeader>
          <CardBody>
            {stats?.statusWise && stats.statusWise.length > 0 ? (
              <div className="space-y-4">
                {stats.statusWise.map((status: any, index: number) => {
                  const colors: Record<string, string> = {
                    NEW: 'from-blue-500 to-blue-600',
                    IN_PROGRESS: 'from-purple-500 to-purple-600',
                    HOLD: 'from-gray-500 to-gray-600',
                    RESOLVED: 'from-green-500 to-green-600',
                    REJECTED: 'from-red-500 to-red-600',
                    CLOSED: 'from-slate-500 to-slate-600',
                  };
                  return (
                    <div key={index} className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-sm font-medium text-gray-700">
                            {status.status.replace('_', ' ')}
                          </span>
                          <span className="text-sm font-semibold text-gray-900">
                            {status.count}
                          </span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div
                            className={`bg-gradient-to-r ${colors[status.status] || 'from-gray-500 to-gray-600'} h-2 rounded-full transition-all`}
                            style={{
                              width: `${(status.count / stats.total) * 100}%`,
                            }}
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500">
                No data available
              </div>
            )}
          </CardBody>
        </Card>
      </div>

      {/* Performance Metrics */}
      <Card className="mt-6">
        <CardHeader>
          <h2 className="text-lg font-semibold text-gray-900">
            Performance Metrics
          </h2>
        </CardHeader>
        <CardBody>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center p-6 bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl">
              <div className="text-4xl font-bold text-blue-600 mb-2">
                {resolutionRate}%
              </div>
              <div className="text-sm text-blue-800 font-medium">
                Resolution Rate
              </div>
              <div className="text-xs text-blue-600 mt-1">
                {stats?.resolved || 0} resolved / {stats?.total || 0} total
              </div>
            </div>

            <div className="text-center p-6 bg-gradient-to-br from-green-50 to-green-100 rounded-xl">
              <div className="text-4xl font-bold text-green-600 mb-2">
                2.5
              </div>
              <div className="text-sm text-green-800 font-medium">
                Avg. Response Time
              </div>
              <div className="text-xs text-green-600 mt-1">
                Days to first response
              </div>
            </div>

            <div className="text-center p-6 bg-gradient-to-br from-purple-50 to-purple-100 rounded-xl">
              <div className="text-4xl font-bold text-purple-600 mb-2">
                {stats?.activeUsers || 0}
              </div>
              <div className="text-sm text-purple-800 font-medium">
                Active Users
              </div>
              <div className="text-xs text-purple-600 mt-1">
                Users with grievances
              </div>
            </div>
          </div>
        </CardBody>
      </Card>
    </DashboardLayout>
  );
}
