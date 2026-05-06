'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import axios from 'axios';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { Card, CardBody, CardHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Textarea } from '@/components/ui/Textarea';
import Loading from '@/components/ui/Loading';
import { DEPARTMENTS, GRIEVANCE_TYPES, PRIORITIES } from '@/lib/utils/constants';
import { FileText, AlertCircle, CheckCircle } from 'lucide-react';

export default function NewGrievancePage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const [formData, setFormData] = useState({
    department: '',
    grievanceType: '',
    subject: '',
    description: '',
    priority: 'MEDIUM',
    isAnonymous: false,
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    fetchUser();
  }, []);

  const fetchUser = async () => {
    try {
      const response = await axios.get('/api/auth/me');
      if (response.data.success) {
        setUser(response.data.data);
        // Pre-fill department if user has one
        if (response.data.data.department) {
          setFormData(prev => ({ ...prev, department: response.data.data.department }));
        }
      }
    } catch (error: any) {
      if (error.response?.status === 401) {
        router.push('/login');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    const checked = (e.target as HTMLInputElement).checked;
    
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));

    // Clear error for this field
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validate = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.department) {
      newErrors.department = 'Department is required';
    }
    if (!formData.grievanceType) {
      newErrors.grievanceType = 'Grievance type is required';
    }
    if (!formData.subject || formData.subject.length < 5) {
      newErrors.subject = 'Subject must be at least 5 characters';
    }
    if (!formData.description || formData.description.length < 20) {
      newErrors.description = 'Description must be at least 20 characters';
    }
    if (!formData.priority) {
      newErrors.priority = 'Priority is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess(false);

    if (!validate()) return;

    setSubmitting(true);

    try {
      const response = await axios.post('/api/grievances', formData);

      if (response.data.success) {
        setSuccess(true);
        setTimeout(() => {
          router.push('/employee/grievances');
        }, 2000);
      }
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to submit grievance. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <Loading fullScreen text="Loading..." />;
  }

  if (!user) {
    return null;
  }

  return (
    <DashboardLayout user={user} role="EMPLOYEE">
      <div className="max-w-3xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Submit New Grievance
          </h1>
          <p className="text-gray-600">
            Fill out the form below to submit your grievance
          </p>
        </div>

        {/* Success Message */}
        {success && (
          <div className="mb-6 bg-green-50 border border-green-200 rounded-lg p-4 flex items-start animate-fade-in">
            <CheckCircle className="w-5 h-5 text-green-600 mr-3 flex-shrink-0 mt-0.5" />
            <div>
              <h3 className="text-green-800 font-semibold">Grievance Submitted Successfully!</h3>
              <p className="text-green-700 text-sm mt-1">
                Your grievance has been submitted and you will be notified of any updates.
              </p>
            </div>
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 rounded-lg p-4 flex items-start animate-fade-in">
            <AlertCircle className="w-5 h-5 text-red-600 mr-3 flex-shrink-0 mt-0.5" />
            <div>
              <h3 className="text-red-800 font-semibold">Error</h3>
              <p className="text-red-700 text-sm mt-1">{error}</p>
            </div>
          </div>
        )}

        {/* Form */}
        <Card>
          <CardHeader>
            <div className="flex items-center">
              <FileText className="w-5 h-5 mr-2 text-gray-600" />
              <h2 className="text-lg font-semibold text-gray-900">
                Grievance Details
              </h2>
            </div>
          </CardHeader>
          <CardBody>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Select
                  label="Department"
                  name="department"
                  value={formData.department}
                  onChange={handleChange}
                  error={errors.department}
                  required
                  options={DEPARTMENTS.map(dept => ({ value: dept, label: dept }))}
                />

                <Select
                  label="Grievance Type"
                  name="grievanceType"
                  value={formData.grievanceType}
                  onChange={handleChange}
                  error={errors.grievanceType}
                  required
                  options={GRIEVANCE_TYPES}
                />
              </div>

              <Select
                label="Priority"
                name="priority"
                value={formData.priority}
                onChange={handleChange}
                error={errors.priority}
                required
                options={PRIORITIES.map(p => ({ value: p.value, label: p.label }))}
              />

              <Input
                label="Subject"
                name="subject"
                value={formData.subject}
                onChange={handleChange}
                error={errors.subject}
                placeholder="Brief summary of your grievance"
                required
                helperText="Minimum 5 characters"
              />

              <Textarea
                label="Description"
                name="description"
                value={formData.description}
                onChange={handleChange}
                error={errors.description}
                placeholder="Provide detailed information about your grievance..."
                rows={6}
                required
                helperText="Minimum 20 characters"
              />

              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="isAnonymous"
                  name="isAnonymous"
                  checked={formData.isAnonymous}
                  onChange={handleChange}
                  className="w-4 h-4 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
                />
                <label htmlFor="isAnonymous" className="ml-2 text-sm text-gray-700">
                  Submit anonymously (your identity will be hidden from other employees)
                </label>
              </div>

              <div className="flex gap-4 pt-4">
                <Button
                  type="submit"
                  variant="primary"
                  isLoading={submitting}
                  disabled={success}
                  fullWidth
                >
                  {submitting ? 'Submitting...' : success ? 'Submitted!' : 'Submit Grievance'}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => router.push('/employee/grievances')}
                  disabled={submitting}
                >
                  Cancel
                </Button>
              </div>
            </form>
          </CardBody>
        </Card>

        {/* Info Card */}
        <Card className="mt-6 bg-blue-50 border-blue-200">
          <CardBody>
            <div className="flex items-start">
              <AlertCircle className="w-5 h-5 text-blue-600 mr-3 flex-shrink-0 mt-0.5" />
              <div className="text-sm text-blue-800">
                <p className="font-semibold mb-1">Important Information:</p>
                <ul className="list-disc list-inside space-y-1">
                  <li>Your grievance will be reviewed by administrators</li>
                  <li>You will receive notifications about status updates</li>
                  <li>You can track your grievance progress in "My Grievances"</li>
                  <li>All grievances are treated confidentially</li>
                </ul>
              </div>
            </div>
          </CardBody>
        </Card>
      </div>
    </DashboardLayout>
  );
}
