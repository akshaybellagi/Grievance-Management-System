'use client';

import { useRouter } from 'next/navigation';
import { Button } from './Button';
import { AlertCircle, RefreshCw } from 'lucide-react';

interface ErrorDisplayProps {
  title?: string;
  message?: string;
  onRetry?: () => void;
  showLoginButton?: boolean;
}

export function ErrorDisplay({ 
  title = 'Something went wrong',
  message = 'An error occurred while loading this page.',
  onRetry,
  showLoginButton = false
}: ErrorDisplayProps) {
  const router = useRouter();

  return (
    <div className="min-h-[400px] flex items-center justify-center p-8">
      <div className="text-center max-w-md">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-red-100 mb-4">
          <AlertCircle className="w-8 h-8 text-red-600" />
        </div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">{title}</h2>
        <p className="text-gray-600 mb-6">{message}</p>
        <div className="flex gap-3 justify-center">
          {onRetry && (
            <Button variant="primary" onClick={onRetry}>
              <RefreshCw className="w-4 h-4 mr-2" />
              Try Again
            </Button>
          )}
          {showLoginButton && (
            <Button variant="outline" onClick={() => router.push('/login')}>
              Go to Login
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

export function SessionExpiredError() {
  const router = useRouter();

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-8">
      <div className="text-center max-w-md bg-white rounded-xl shadow-lg p-8">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-yellow-100 mb-4">
          <AlertCircle className="w-8 h-8 text-yellow-600" />
        </div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Session Expired</h2>
        <p className="text-gray-600 mb-6">
          Your session has expired. Please log in again to continue.
        </p>
        <Button 
          variant="primary" 
          onClick={() => router.push('/login')}
          fullWidth
        >
          Go to Login
        </Button>
      </div>
    </div>
  );
}
