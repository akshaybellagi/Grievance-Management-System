'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import axios from 'axios';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { Card, CardBody, CardHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Select } from '@/components/ui/Select';
import { Textarea } from '@/components/ui/Textarea';
import { StatusBadge, PriorityBadge } from '@/components/ui/StatusBadge';
import Loading from '@/components/ui/Loading';
import { formatDateTime } from '@/lib/utils/formatters';
import { 
  ArrowLeft, 
  User, 
  Building2, 
  Calendar, 
  FileText, 
  MessageSquare,
  Send,
  CheckCircle,
  AlertCircle
} from 'lucide-react';

export default function GrievanceDetailPage() {
  const router = useRouter();
  const params = useParams();
  const id = params.id as string;

  const [user, setUser] = useState<any>(null);
  const [grievance, setGrievance] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [commenting, setCommenting] = useState(false);

  const [updateData, setUpdateData] = useState({
    status: '',
    adminResponse: '',
    resolutionNotes: '',
  });

  const [comment, setComment] = useState('');
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    fetchData();
  }, [id]);

  const fetchData = async () => {
    try {
      const [userRes, grievanceRes] = await Promise.all([
        axios.get('/api/auth/me'),
        axios.get(`/api/grievances/${id}`),
      ]);

      if (userRes.data.success) {
        setUser(userRes.data.data);
      }

      if (grievanceRes.data.success) {
        const g = grievanceRes.data.data;
        setGrievance(g);
        setUpdateData({
          status: g.status,
          adminResponse: g.admin_response || '',
          resolutionNotes: g.resolution_notes || '',
        });
      }
    } catch (error: any) {
      if (error.response?.status === 401) {
        router.push('/login');
      } else if (error.response?.status === 404) {
        setError('Grievance not found');
      }
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = async () => {
    setError('');
    setSuccess('');
    setUpdating(true);

    try {
      const response = await axios.put(`/api/grievances/${id}`, updateData);
      if (response.data.success) {
        setSuccess('Grievance updated successfully');
        fetchData(); // Refresh data
      }
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to update grievance');
    } finally {
      setUpdating(false);
    }
  };

  const handleAddComment = async () => {
    if (!comment.trim()) return;

    setError('');
    setCommenting(true);

    try {
      const response = await axios.post('/api/comments', {
        grievanceId: id,
        message: comment,
        isInternal: false,
      });

      if (response.data.success) {
        setComment('');
        fetchData(); // Refresh to show new comment
      }
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to add comment');
    } finally {
      setCommenting(false);
    }
  };

  if (loading) {
    return <Loading fullScreen text="Loading grievance..." />;
  }

  if (!user || !grievance) {
    return (
      <DashboardLayout user={user} role="ADMIN">
        <div className="text-center py-12">
          <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Grievance Not Found</h2>
          <p className="text-gray-600 mb-6">{error || 'The grievance you are looking for does not exist.'}</p>
          <Button onClick={() => router.push('/admin/grievances')}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Grievances
          </Button>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout user={user} role="ADMIN">
      {/* Header */}
      <div className="mb-8">
        <Button
          variant="ghost"
          onClick={() => router.push('/admin/grievances')}
          className="mb-4"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to All Grievances
        </Button>
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              {grievance.ticket_id}
            </h1>
            <div className="flex items-center gap-3">
              <StatusBadge status={grievance.status} />
              <PriorityBadge priority={grievance.priority} />
            </div>
          </div>
        </div>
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
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Grievance Details */}
          <Card>
            <CardHeader>
              <h2 className="text-xl font-semibold text-gray-900">
                {grievance.subject}
              </h2>
            </CardHeader>
            <CardBody>
              <div className="space-y-4">
                <div>
                  <h3 className="text-sm font-medium text-gray-700 mb-2">Description</h3>
                  <p className="text-gray-600 whitespace-pre-wrap">{grievance.description}</p>
                </div>

                {grievance.admin_response && (
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                    <h3 className="text-sm font-medium text-blue-900 mb-2">Admin Response</h3>
                    <p className="text-blue-800 whitespace-pre-wrap">{grievance.admin_response}</p>
                  </div>
                )}

                {grievance.resolution_notes && (
                  <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                    <h3 className="text-sm font-medium text-green-900 mb-2">Resolution Notes</h3>
                    <p className="text-green-800 whitespace-pre-wrap">{grievance.resolution_notes}</p>
                  </div>
                )}
              </div>
            </CardBody>
          </Card>

          {/* Update Status */}
          <Card>
            <CardHeader>
              <h2 className="text-lg font-semibold text-gray-900">Update Grievance</h2>
            </CardHeader>
            <CardBody>
              <div className="space-y-4">
                <Select
                  label="Status"
                  name="status"
                  value={updateData.status}
                  onChange={(e) => setUpdateData({ ...updateData, status: e.target.value })}
                  options={[
                    { value: 'NEW', label: 'New' },
                    { value: 'IN_PROGRESS', label: 'In Progress' },
                    { value: 'HOLD', label: 'On Hold' },
                    { value: 'RESOLVED', label: 'Resolved' },
                    { value: 'REJECTED', label: 'Rejected' },
                    { value: 'CLOSED', label: 'Closed' },
                  ]}
                />

                <Textarea
                  label="Admin Response"
                  name="adminResponse"
                  value={updateData.adminResponse}
                  onChange={(e) => setUpdateData({ ...updateData, adminResponse: e.target.value })}
                  placeholder="Your response to the employee..."
                  rows={4}
                />

                <Textarea
                  label="Resolution Notes"
                  name="resolutionNotes"
                  value={updateData.resolutionNotes}
                  onChange={(e) => setUpdateData({ ...updateData, resolutionNotes: e.target.value })}
                  placeholder="Internal notes about the resolution..."
                  rows={3}
                />

                <Button
                  variant="primary"
                  onClick={handleUpdate}
                  isLoading={updating}
                  fullWidth
                >
                  {updating ? 'Updating...' : 'Update Grievance'}
                </Button>
              </div>
            </CardBody>
          </Card>

          {/* Comments */}
          <Card>
            <CardHeader>
              <h2 className="text-lg font-semibold text-gray-900">
                Comments ({grievance.comments?.length || 0})
              </h2>
            </CardHeader>
            <CardBody>
              <div className="space-y-4">
                {/* Add Comment */}
                <div className="flex gap-3">
                  <div className="flex-1">
                    <Textarea
                      placeholder="Add a comment..."
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      rows={3}
                    />
                  </div>
                  <Button
                    variant="primary"
                    onClick={handleAddComment}
                    isLoading={commenting}
                    disabled={!comment.trim()}
                  >
                    <Send className="w-4 h-4" />
                  </Button>
                </div>

                {/* Comments List */}
                {grievance.comments && grievance.comments.length > 0 ? (
                  <div className="space-y-4 mt-6">
                    {grievance.comments.map((c: any) => (
                      <div key={c.id} className="bg-gray-50 rounded-lg p-4">
                        <div className="flex items-start justify-between mb-2">
                          <div className="flex items-center gap-2">
                            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white text-sm font-semibold">
                              {c.sender_name?.charAt(0).toUpperCase()}
                            </div>
                            <div>
                              <p className="font-medium text-gray-900">{c.sender_name}</p>
                              <p className="text-xs text-gray-500">{formatDateTime(c.created_at)}</p>
                            </div>
                          </div>
                          <span className={`px-2 py-1 rounded text-xs font-medium ${
                            c.sender_role === 'ADMIN' 
                              ? 'bg-purple-100 text-purple-700' 
                              : 'bg-blue-100 text-blue-700'
                          }`}>
                            {c.sender_role}
                          </span>
                        </div>
                        <p className="text-gray-700 whitespace-pre-wrap">{c.message}</p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    <MessageSquare className="w-12 h-12 mx-auto mb-2 text-gray-300" />
                    <p>No comments yet</p>
                  </div>
                )}
              </div>
            </CardBody>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Employee Info */}
          <Card>
            <CardHeader>
              <h3 className="text-lg font-semibold text-gray-900">Employee Information</h3>
            </CardHeader>
            <CardBody>
              <div className="space-y-3">
                <div className="flex items-center text-sm">
                  <User className="w-4 h-4 mr-2 text-gray-400" />
                  <span className="text-gray-600">Name:</span>
                  <span className="ml-auto font-medium text-gray-900">{grievance.employee_name}</span>
                </div>
                <div className="flex items-center text-sm">
                  <Building2 className="w-4 h-4 mr-2 text-gray-400" />
                  <span className="text-gray-600">Department:</span>
                  <span className="ml-auto font-medium text-gray-900">{grievance.employee_department}</span>
                </div>
                <div className="flex items-center text-sm">
                  <FileText className="w-4 h-4 mr-2 text-gray-400" />
                  <span className="text-gray-600">Employee ID:</span>
                  <span className="ml-auto font-medium text-gray-900">{grievance.employee_emp_id}</span>
                </div>
              </div>
            </CardBody>
          </Card>

          {/* Grievance Info */}
          <Card>
            <CardHeader>
              <h3 className="text-lg font-semibold text-gray-900">Grievance Information</h3>
            </CardHeader>
            <CardBody>
              <div className="space-y-3">
                <div className="flex items-center text-sm">
                  <FileText className="w-4 h-4 mr-2 text-gray-400" />
                  <span className="text-gray-600">Type:</span>
                  <span className="ml-auto font-medium text-gray-900">
                    {grievance.grievance_type?.replace('_', ' ')}
                  </span>
                </div>
                <div className="flex items-center text-sm">
                  <Building2 className="w-4 h-4 mr-2 text-gray-400" />
                  <span className="text-gray-600">Department:</span>
                  <span className="ml-auto font-medium text-gray-900">{grievance.department}</span>
                </div>
                <div className="flex items-center text-sm">
                  <Calendar className="w-4 h-4 mr-2 text-gray-400" />
                  <span className="text-gray-600">Created:</span>
                  <span className="ml-auto font-medium text-gray-900">
                    {formatDateTime(grievance.created_at)}
                  </span>
                </div>
                {grievance.resolved_at && (
                  <div className="flex items-center text-sm">
                    <CheckCircle className="w-4 h-4 mr-2 text-gray-400" />
                    <span className="text-gray-600">Resolved:</span>
                    <span className="ml-auto font-medium text-gray-900">
                      {formatDateTime(grievance.resolved_at)}
                    </span>
                  </div>
                )}
              </div>
            </CardBody>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}
