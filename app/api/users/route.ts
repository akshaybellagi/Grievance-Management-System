import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db/mysql';
import { verifyToken } from '@/lib/auth/jwt';

// GET - Fetch all users (Admin only)
export async function GET(request: NextRequest) {
  try {
    const token = request.cookies.get('token')?.value;
    if (!token) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const payload = verifyToken(token);
    if (!payload) {
      return NextResponse.json(
        { success: false, error: 'Invalid token' },
        { status: 401 }
      );
    }

    // Only admins can view all users
    if (payload.role !== 'ADMIN') {
      return NextResponse.json(
        { success: false, error: 'Forbidden - Admin access required' },
        { status: 403 }
      );
    }

    const users = await query(
      `SELECT id, name, email, employee_id, role, department, created_at, updated_at 
       FROM users 
       ORDER BY created_at DESC`
    );

    return NextResponse.json(
      {
        success: true,
        data: { users },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Fetch users error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
