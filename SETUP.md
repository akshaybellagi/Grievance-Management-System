# Grievance Management System - Setup Guide

This guide will walk you through setting up the Grievance Management System on your local machine.

## Prerequisites

Make sure you have the following installed on your system:

1. **Node.js** (v18 or higher)
   - Download from: https://nodejs.org/
   - Verify installation: `node --version`

2. **npm** (comes with Node.js)
   - Verify installation: `npm --version`

3. **MySQL** (v8.0 or higher)
   - Download from: https://dev.mysql.com/downloads/mysql/
   - Or use XAMPP/MAMP/WAMP for easier setup
   - Verify installation: `mysql --version`

4. **Git** (optional, for cloning)
   - Download from: https://git-scm.com/

## Step-by-Step Setup

### Step 1: Install Dependencies

Navigate to the project directory and install all required packages:

```bash
cd grievance-management-system
npm install
```

This will install all dependencies listed in `package.json`.

### Step 2: Set Up MySQL Database

1. **Start MySQL Server**
   - If using XAMPP/MAMP: Start the MySQL service from the control panel
   - If using standalone MySQL: Ensure the MySQL service is running

2. **Create Database**

Open MySQL command line or phpMyAdmin and run:

```sql
CREATE DATABASE grievance_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

3. **Create MySQL User (Optional but Recommended)**

```sql
CREATE USER 'gms_user'@'localhost' IDENTIFIED BY 'your_secure_password';
GRANT ALL PRIVILEGES ON grievance_db.* TO 'gms_user'@'localhost';
FLUSH PRIVILEGES;
```

### Step 3: Configure Environment Variables

1. **Copy the example environment file:**

```bash
cp .env.example .env
```

2. **Edit the `.env` file** with your configuration:

```env
# Database Configuration
DATABASE_URL="mysql://root:your_mysql_password@localhost:3306/grievance_db"

# If you created a specific user:
# DATABASE_URL="mysql://gms_user:your_secure_password@localhost:3306/grievance_db"

# JWT Secret (Change this to a random string)
JWT_SECRET="your-super-secret-jwt-key-change-this-in-production-abc123xyz"

# Application URL
NEXT_PUBLIC_API_URL="http://localhost:3000"
```

**Important Notes:**
- Replace `your_mysql_password` with your actual MySQL root password
- Change `JWT_SECRET` to a long, random string for security
- If MySQL is running on a different port, update `3306` accordingly

### Step 4: Set Up Database Schema

Run Prisma commands to create the database tables:

```bash
# Generate Prisma Client
npm run db:generate

# Push schema to database
npm run db:push
```

You should see output confirming that tables have been created.

### Step 5: Seed the Database (Optional)

Populate the database with demo data:

```bash
npm run db:seed
```

This will create:
- 1 Admin user: `admin@gms.com` / `admin123`
- 3 Employee users:
  - `employee@gms.com` / `employee123`
  - `jane.smith@gms.com` / `employee123`
  - `mike.johnson@gms.com` / `employee123`
- Sample grievances
- Sample comments and notifications

### Step 6: Start the Development Server

```bash
npm run dev
```

The application will start on `http://localhost:3000`

### Step 7: Access the Application

Open your browser and navigate to:

```
http://localhost:3000
```

You should see the home page of the Grievance Management System.

## Login Credentials

### Admin Account
- **Email:** admin@gms.com
- **Password:** admin123

### Employee Account
- **Email:** employee@gms.com
- **Password:** employee123

## Troubleshooting

### Issue: "Can't reach database server"

**Solution:**
1. Verify MySQL is running
2. Check your DATABASE_URL in `.env`
3. Ensure the database exists
4. Verify MySQL credentials are correct

### Issue: "Port 3000 is already in use"

**Solution:**
Run the app on a different port:
```bash
PORT=3001 npm run dev
```

### Issue: Prisma Client errors

**Solution:**
Regenerate the Prisma Client:
```bash
npm run db:generate
```

### Issue: "Module not found" errors

**Solution:**
Reinstall dependencies:
```bash
rm -rf node_modules package-lock.json
npm install
```

### Issue: Database connection timeout

**Solution:**
1. Check if MySQL is running
2. Verify firewall settings
3. Try using `127.0.0.1` instead of `localhost` in DATABASE_URL

## Useful Commands

### Database Management

```bash
# Open Prisma Studio (Database GUI)
npm run db:studio

# Reset database (WARNING: Deletes all data)
npx prisma migrate reset

# View database schema
npx prisma db pull
```

### Development

```bash
# Start development server
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Run linter
npm run lint
```

## Project Structure Overview

```
grievance-management-system/
├── app/                    # Next.js App Router
│   ├── api/               # API endpoints
│   ├── login/             # Login page
│   ├── register/          # Registration page
│   ├── employee/          # Employee dashboard (to be created)
│   └── admin/             # Admin dashboard (to be created)
├── components/            # React components
│   └── ui/               # Reusable UI components
├── lib/                   # Utility functions
│   ├── auth/             # Authentication utilities
│   ├── db/               # Database client
│   └── utils/            # Helper functions
├── prisma/               # Database schema and migrations
│   ├── schema.prisma     # Database schema
│   └── seed.ts           # Seed script
├── types/                # TypeScript types
├── middleware/           # Next.js middleware
├── middleware.ts         # Route protection
├── .env                  # Environment variables (create this)
└── .env.example          # Environment template
```

## Next Steps

After successful setup:

1. **Explore the Application**
   - Login as admin to see the admin dashboard
   - Login as employee to submit grievances
   - Test the grievance submission flow

2. **Customize**
   - Update branding and colors in `app/globals.css`
   - Modify departments in `lib/utils/constants.ts`
   - Add custom grievance types

3. **Deploy**
   - Follow deployment guide in README.md
   - Set up production database
   - Configure environment variables for production

## Getting Help

If you encounter any issues:

1. Check the troubleshooting section above
2. Review the README.md file
3. Check Prisma documentation: https://www.prisma.io/docs
4. Check Next.js documentation: https://nextjs.org/docs

## Security Notes

⚠️ **Important for Production:**

1. Change the JWT_SECRET to a strong, random value
2. Use a secure database password
3. Enable HTTPS
4. Set secure cookie flags
5. Implement rate limiting
6. Regular security audits
7. Keep dependencies updated

## Development Tips

1. **Hot Reload:** The dev server supports hot reload. Changes to files will automatically refresh the browser.

2. **Database Changes:** After modifying `prisma/schema.prisma`, run:
   ```bash
   npm run db:push
   npm run db:generate
   ```

3. **API Testing:** Use tools like Postman or Thunder Client to test API endpoints.

4. **Debugging:** Use browser DevTools and check the terminal for server-side logs.

## Success!

If you've followed all steps, your Grievance Management System should now be running successfully! 🎉

You can now:
- ✅ Login as admin or employee
- ✅ Submit grievances
- ✅ Track grievance status
- ✅ Communicate via comments
- ✅ View dashboard statistics

Happy coding! 🚀
