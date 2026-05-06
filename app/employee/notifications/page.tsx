'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import axios from 'axios';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { Card, CardBody, CardHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import Loading from '@/components/ui/Loading';
import { formatRelativeTime } from '@/lib/utils/formatters';
import { Bell, CheckCircle, FileText, MessageSquare, AlertCircle } from 'lucide-react';

export default function NotificationsPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [userRes, notificationsRes] = await Promise.all([
        axios.get('/api/auth/me'),
        axios.get('/api/notifications'),
      ]);

      if (userRes.data.success) {
        setUser(userRes.data.data);
      }

      if (notificationsRes.data.success) {
        setNotifications(notificationsRes.data.data.notifications || []);
        setUnreadCount(notificationsRes.data.data.unreadCount || 0);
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

  const markAsRead = async (notificationId: string) => {
    try {
      await axios.post('/api/notifications/read', { notificationId });
      // Update local state
      setNotifications(prev =>
        prev.map(n => (n.id === notificationId ? { ...n, is_read: true } : n))
      );
      setUnreadCount(prev => Math.max(0, prev - 1));
    } catch (error) {
      console.error('Error marking notification as read:', error);
    }
  };

  const markAllAsRead = async () => {
    try {
      await axios.post('/api/notifications/read', { markAllRead: true });
      // Update local state
      setNotifications(prev => prev.map(n => ({ ...n, is_read: true })));
      setUnreadCount(0);
    } catch (error) {
      console.error('Error marking all as read:', error);
    }
  };

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'NEW_GRIEVANCE':
        return <FileText className="w-5 h-5 text-blue-600" />;
      case 'STATUS_UPDATE':
        return <CheckCircle className="w-5 h-5 text-green-600" />;
      case 'NEW_COMMENT':
        return <MessageSquare className="w-5 h-5 text-purple-600" />;
      default:
        return <Bell className="w-5 h-5 text-gray-600" />;
    }
  };

  if (loading) {
    return <Loading fullScreen text="Loading notifications..." />;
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
            Notifications
          </h1>
          <p className="text-gray-600">
            {unreadCount > 0 ? `You have ${unreadCount} unread notification${unreadCount !== 1 ? 's' : ''}` : 'All caught up!'}
          </p>
        </div>
        {unreadCount > 0 && (
          <Button variant="outline" onClick={markAllAsRead}>
            Mark All as Read
          </Button>
        )}
      </div>

      {/* Notifications List */}
      {notifications.length === 0 ? (
        <Card>
          <CardBody>
            <div className="text-center py-12">
              <Bell className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                No notifications yet
              </h3>
              <p className="text-gray-600">
                You'll see notifications here when there are updates to your grievances
              </p>
            </div>
          </CardBody>
        </Card>
      ) : (
        <div className="space-y-3">
          {notifications.map((notification, index) => (
            <Card
              key={notification.id}
              hover
              onClick={() => {
                if (!notification.is_read) {
                  markAsRead(notification.id);
                }
                if (notification.link) {
                  router.push(notification.link);
                }
              }}
              className={`animate-fade-in ${
                !notification.is_read ? 'border-l-4 border-l-blue-500 bg-blue-50' : ''
              }`}
              style={{ animationDelay: `${index * 50}ms` }}
            >
              <CardBody>
                <div className="flex items-start gap-4">
                  <div className={`p-3 rounded-xl ${
                    !notification.is_read ? 'bg-white' : 'bg-gray-100'
                  }`}>
                    {getNotificationIcon(notification.type)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <h3 className={`font-semibold mb-1 ${
                          !notification.is_read ? 'text-gray-900' : 'text-gray-700'
                        }`}>
                          {notification.title}
                        </h3>
                        <p className="text-sm text-gray-600 mb-2">
                          {notification.message}
                        </p>
                        <p className="text-xs text-gray-500">
                          {formatRelativeTime(notification.created_at)}
                        </p>
                      </div>
                      {!notification.is_read && (
                        <div className="flex-shrink-0">
                          <div className="w-2 h-2 bg-blue-600 rounded-full"></div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </CardBody>
            </Card>
          ))}
        </div>
      )}

      {/* Info Card */}
      {notifications.length > 0 && (
        <Card className="mt-6 bg-blue-50 border-blue-200">
          <CardBody>
            <div className="flex items-start">
              <AlertCircle className="w-5 h-5 text-blue-600 mr-3 flex-shrink-0 mt-0.5" />
              <div className="text-sm text-blue-800">
                <p className="font-semibold mb-1">Notification Settings</p>
                <p>
                  You'll receive notifications for status updates, new comments, and important updates on your grievances.
                  Click on any notification to view details.
                </p>
              </div>
            </div>
          </CardBody>
        </Card>
      )}
    </DashboardLayout>
  );
}
