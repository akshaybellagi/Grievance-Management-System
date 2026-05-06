// Enums
export type Role = 'EMPLOYEE' | 'ADMIN';

export type GrievanceStatus = 'NEW' | 'IN_PROGRESS' | 'HOLD' | 'RESOLVED' | 'REJECTED' | 'CLOSED';

export type Priority = 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';

export type GrievanceType =
  | 'IT_ISSUES'
  | 'WORKPLACE_ISSUES'
  | 'HR_ISSUES'
  | 'PAYROLL_ISSUES'
  | 'INFRASTRUCTURE_ISSUES'
  | 'HARASSMENT_COMPLAINTS'
  | 'OTHER';

export interface User {
  id: string;
  name: string;
  email: string;
  employeeId?: string | null;
  role: Role;
  department?: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface Grievance {
  id: string;
  ticketId: string;
  employeeId: string;
  department: string;
  grievanceType: GrievanceType;
  subject: string;
  description: string;
  priority: Priority;
  status: GrievanceStatus;
  attachment?: string | null;
  isAnonymous: boolean;
  adminResponse?: string | null;
  resolutionNotes?: string | null;
  internalNotes?: string | null;
  assignedTo?: string | null;
  resolvedAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
  employee?: User;
  comments?: Comment[];
}

export interface Comment {
  id: string;
  grievanceId: string;
  senderId: string;
  message: string;
  attachment?: string | null;
  isInternal: boolean;
  createdAt: Date;
  sender?: User;
}

export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: string;
  isRead: boolean;
  link?: string | null;
  createdAt: Date;
}

export interface DashboardStats {
  totalGrievances: number;
  pendingGrievances: number;
  resolvedGrievances: number;
  activeEmployees?: number;
  departmentWise?: { department: string; count: number }[];
  statusWise?: { status: string; count: number }[];
  recentActivity?: Grievance[];
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  name: string;
  email: string;
  password: string;
  employeeId?: string;
  department?: string;
}

export interface CreateGrievanceData {
  department: string;
  grievanceType: GrievanceType;
  subject: string;
  description: string;
  priority: Priority;
  attachment?: string;
  isAnonymous?: boolean;
}

export interface UpdateGrievanceData {
  status?: GrievanceStatus;
  adminResponse?: string;
  resolutionNotes?: string;
  internalNotes?: string;
  assignedTo?: string;
}

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}
