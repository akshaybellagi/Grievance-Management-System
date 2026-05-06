# Grievance Management System (GMS)

A comprehensive full-stack web application for managing employee grievances in organizations. Built with Next.js, MySQL, Prisma, and Tailwind CSS.

## Features

### Core Features
- 🔐 **Secure Authentication** - JWT-based authentication with role-based access control
- 👥 **Role Management** - Separate interfaces for Employees and Admins
- 📝 **Grievance Submission** - Easy-to-use form for submitting complaints
- 📊 **Dashboard Analytics** - Real-time statistics and insights
- 💬 **Communication System** - Comment/chat functionality between employees and admins
- 📎 **File Attachments** - Support for uploading documents and images
- 🔔 **Notifications** - Real-time notifications for status updates
- 🔍 **Advanced Filtering** - Search and filter grievances by multiple criteria
- 📈 **Status Tracking** - Complete grievance lifecycle management
- 📱 **Responsive Design** - Works seamlessly on desktop, tablet, and mobile

### Employee Features
- Submit new grievances
- Track grievance status
- View grievance history
- Communicate with admins
- Receive notifications
- Anonymous submission option

### Admin Features
- View all grievances
- Update grievance status
- Assign grievances
- Add resolution notes
- Filter and search grievances
- View analytics and reports
- Manage users
- Department-wise statistics

## Tech Stack

### Frontend
- **Next.js 15+** - React framework with App Router
- **TypeScript** - Type-safe development
- **Tailwind CSS** - Utility-first CSS framework
- **Axios** - HTTP client
- **Lucide Icons** - Icon library
- **React Hook Form** - Form management
- **Zod** - Schema validation

### Backend
- **Next.js API Routes** - Serverless API endpoints
- **Prisma ORM** - Database ORM
- **MySQL** - Relational database
- **JWT** - Authentication tokens
- **bcryptjs** - Password hashing

## Prerequisites

Before you begin, ensure you have the following installed:
- Node.js 18+ and npm
- MySQL 8.0+
- Git

## Installation

### 1. Clone the Repository

```bash
git clone <repository-url>
cd grievance-management-system
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Set Up Database

Create a MySQL database:

```sql
CREATE DATABASE grievance_db;
```

### 4. Configure Environment Variables

Copy the `.env.example` file to `.env`:

```bash
cp .env.example .env
```

Update the `.env` file with your configuration:

```env
DATABASE_URL="mysql://root:your_password@localhost:3306/grievance_db"
JWT_SECRET="your-super-secret-jwt-key-change-this-in-production"
NEXT_PUBLIC_API_URL="http://localhost:3000"
```

### 5. Run Database Migrations

```bash
npx prisma generate
npx prisma db push
```

### 6. Seed the Database (Optional)

Create demo users for testing:

```bash
npx prisma db seed
```

Or manually create users using the register page.

### 7. Start the Development Server

```bash
npm run dev
```

The application will be available at `http://localhost:3000`

## Database Schema

The application uses the following main models:

- **User** - Employee and admin accounts
- **Grievance** - Grievance tickets
- **Comment** - Communication threads
- **StatusHistory** - Audit trail for status changes
- **Notification** - User notifications

## Project Structure

```
grievance-management-system/
├── app/                      # Next.js app directory
│   ├── api/                  # API routes
│   │   ├── auth/            # Authentication endpoints
│   │   ├── grievances/      # Grievance CRUD operations
│   │   ├── comments/        # Comment endpoints
│   │   ├── notifications/   # Notification endpoints
│   │   └── dashboard/       # Dashboard stats
│   ├── login/               # Login page
│   ├── register/            # Registration page
│   ├── employee/            # Employee dashboard
│   └── admin/               # Admin dashboard
├── components/              # React components
│   ├── ui/                  # Reusable UI components
│   ├── auth/                # Authentication components
│   ├── dashboard/           # Dashboard components
│   ├── grievance/           # Grievance components
│   └── layout/              # Layout components
├── lib/                     # Utility libraries
│   ├── auth/                # Authentication utilities
│   ├── db/                  # Database client
│   └── utils/               # Helper functions
├── types/                   # TypeScript type definitions
├── middleware/              # Next.js middleware
├── prisma/                  # Prisma schema and migrations
└── public/                  # Static assets
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `POST /api/auth/logout` - Logout user
- `GET /api/auth/me` - Get current user

### Grievances
- `GET /api/grievances` - Get all grievances (with filters)
- `POST /api/grievances` - Create new grievance
- `GET /api/grievances/[id]` - Get single grievance
- `PUT /api/grievances/[id]` - Update grievance (Admin)
- `DELETE /api/grievances/[id]` - Delete grievance (Admin)

### Comments
- `POST /api/comments` - Add comment to grievance

### Notifications
- `GET /api/notifications` - Get user notifications
- `PUT /api/notifications/read` - Mark notifications as read

### Dashboard
- `GET /api/dashboard/stats` - Get dashboard statistics

## Default User Roles

The system supports two roles:

1. **EMPLOYEE** - Can submit and track their own grievances
2. **ADMIN** - Can view and manage all grievances

## Grievance Workflow

1. **NEW** - Grievance submitted
2. **IN_PROGRESS** - Admin is working on it
3. **HOLD** - Temporarily paused
4. **RESOLVED** - Issue resolved
5. **REJECTED** - Grievance rejected
6. **CLOSED** - Grievance closed

## Priority Levels

- **LOW** - Non-urgent issues
- **MEDIUM** - Standard priority
- **HIGH** - Important issues
- **URGENT** - Critical issues requiring immediate attention

## Grievance Types

- IT Issues
- Workplace Issues
- HR Issues
- Payroll Issues
- Infrastructure Issues
- Harassment Complaints
- Other

## Security Features

- JWT-based authentication
- HTTP-only cookies
- Password hashing with bcryptjs
- Role-based access control (RBAC)
- Protected API routes
- Input validation with Zod
- SQL injection prevention (Prisma)
- XSS protection

## Development

### Run Development Server

```bash
npm run dev
```

### Build for Production

```bash
npm run build
```

### Start Production Server

```bash
npm start
```

### Database Commands

```bash
# Generate Prisma Client
npx prisma generate

# Push schema changes to database
npx prisma db push

# Open Prisma Studio (Database GUI)
npx prisma studio

# Create migration
npx prisma migrate dev --name migration_name

# Reset database
npx prisma migrate reset
```

## Deployment

### Vercel (Recommended)

1. Push your code to GitHub
2. Import project in Vercel
3. Add environment variables
4. Deploy

### Environment Variables for Production

Make sure to set these in your production environment:

```env
DATABASE_URL="your-production-database-url"
JWT_SECRET="strong-random-secret-key"
NEXT_PUBLIC_API_URL="https://your-domain.com"
```

## Future Enhancements

- [ ] Email notifications
- [ ] File upload to cloud storage (Cloudinary)
- [ ] Real-time chat with Socket.io
- [ ] PDF export for reports
- [ ] Advanced analytics dashboard
- [ ] Multi-language support
- [ ] Mobile app
- [ ] AI-powered grievance categorization
- [ ] SLA management
- [ ] Escalation system

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License.

## Support

For support, email support@gms.com or create an issue in the repository.

## Acknowledgments

- Next.js team for the amazing framework
- Prisma team for the excellent ORM
- Tailwind CSS for the utility-first CSS framework
