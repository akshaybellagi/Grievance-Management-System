import { NextRequest, NextResponse } from 'next/server';
import { query, queryOne, insert } from '@/lib/db/mysql';
import { hashPassword } from '@/lib/auth/password';
import { z } from 'zod';

const registerSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  employeeId: z.string().optional(),
  department: z.string().optional(),
  role: z.enum(['EMPLOYEE', 'ADMIN']).optional(),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validatedData = registerSchema.parse(body);

    // Check if user already exists
    const existingUser = await queryOne(
      'SELECT id FROM users WHERE email = ?',
      [validatedData.email]
    );

    if (existingUser) {
      return NextResponse.json(
        { success: false, error: 'User with this email already exists' },
        { status: 400 }
      );
    }

    // Check if employee ID already exists
    if (validatedData.employeeId) {
      const existingEmployeeId = await queryOne(
        'SELECT id FROM users WHERE employee_id = ?',
        [validatedData.employeeId]
      );

      if (existingEmployeeId) {
        return NextResponse.json(
          { success: false, error: 'Employee ID already exists' },
          { status: 400 }
        );
      }
    }

    // Hash password
    const hashedPassword = await hashPassword(validatedData.password);

    // Create user
    await query(
      `INSERT INTO users (name, email, password, employee_id, department, role) 
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        validatedData.name,
        validatedData.email,
        hashedPassword,
        validatedData.employeeId || null,
        validatedData.department || null,
        validatedData.role || 'EMPLOYEE',
      ]
    );

    // Get created user
    const user = await queryOne(
      'SELECT id, name, email, employee_id, role, department, created_at FROM users WHERE email = ?',
      [validatedData.email]
    );

    return NextResponse.json(
      {
        success: true,
        message: 'User registered successfully',
        data: user,
      },
      { status: 201 }
    );
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: error.issues[0].message },
        { status: 400 }
      );
    }

    console.error('Registration error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
