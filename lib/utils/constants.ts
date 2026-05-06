import { GrievanceType, Priority, GrievanceStatus } from '@/types';

export const DEPARTMENTS = [
  'IT',
  'HR',
  'Finance',
  'Operations',
  'Sales',
  'Marketing',
  'Engineering',
  'Customer Support',
  'Administration',
  'Other',
] as const;

export const GRIEVANCE_TYPES: { value: GrievanceType; label: string }[] = [
  { value: 'IT_ISSUES', label: 'IT Issues' },
  { value: 'WORKPLACE_ISSUES', label: 'Workplace Issues' },
  { value: 'HR_ISSUES', label: 'HR Issues' },
  { value: 'PAYROLL_ISSUES', label: 'Payroll Issues' },
  { value: 'INFRASTRUCTURE_ISSUES', label: 'Infrastructure Issues' },
  { value: 'HARASSMENT_COMPLAINTS', label: 'Harassment Complaints' },
  { value: 'OTHER', label: 'Other' },
];

export const PRIORITIES: { value: Priority; label: string; color: string }[] = [
  { value: 'LOW', label: 'Low', color: 'text-green-600 bg-green-50' },
  { value: 'MEDIUM', label: 'Medium', color: 'text-yellow-600 bg-yellow-50' },
  { value: 'HIGH', label: 'High', color: 'text-orange-600 bg-orange-50' },
  { value: 'URGENT', label: 'Urgent', color: 'text-red-600 bg-red-50' },
];

export const STATUSES: { value: GrievanceStatus; label: string; color: string }[] = [
  { value: 'NEW', label: 'New', color: 'text-blue-600 bg-blue-50' },
  { value: 'IN_PROGRESS', label: 'In Progress', color: 'text-purple-600 bg-purple-50' },
  { value: 'HOLD', label: 'On Hold', color: 'text-gray-600 bg-gray-50' },
  { value: 'RESOLVED', label: 'Resolved', color: 'text-green-600 bg-green-50' },
  { value: 'REJECTED', label: 'Rejected', color: 'text-red-600 bg-red-50' },
  { value: 'CLOSED', label: 'Closed', color: 'text-slate-600 bg-slate-50' },
];

export const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
export const ALLOWED_FILE_TYPES = [
  'image/png',
  'image/jpeg',
  'image/jpg',
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
];

export const ITEMS_PER_PAGE = 10;
