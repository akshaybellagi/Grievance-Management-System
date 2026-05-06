# 🚀 START HERE - Grievance Management System

## Welcome! 👋

This is a complete **Grievance Management System** built with:
- **Frontend:** Next.js 15, React, TypeScript, Tailwind CSS
- **Backend:** Next.js API Routes, Node.js
- **Database:** MySQL (native driver, not ORM)
- **Authentication:** JWT with HTTP-only cookies

## ⚡ Quick Start (5 Minutes)

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Database
Edit `.env` file:
```env
DB_HOST="localhost"
DB_PORT="3306"
DB_USER="root"
DB_PASSWORD="YOUR_MYSQL_PASSWORD"
DB_NAME="grievance_db"
```

### 3. Setup Database
```bash
npm run db:setup    # Creates database and tables
npm run db:seed     # Adds demo data
```

### 4. Start Application
```bash
npm run dev
```

### 5. Open Browser
Go to: **http://localhost:3000**

### 6. Login
- **Admin:** admin@gms.com / admin123
- **Employee:** employee@gms.com / employee123

## 📚 Documentation

### New to the Project?
1. **[GETTING_STARTED.md](GETTING_STARTED.md)** - Overview and navigation
2. **[QUICKSTART.md](QUICKSTART.md)** - 5-minute setup
3. **[SETUP.md](SETUP.md)** - Detailed setup guide

### Working with Database?
- **[MYSQL_GUIDE.md](MYSQL_GUIDE.md)** - Complete MySQL documentation
- **[MYSQL_MIGRATION_COMPLETE.md](MYSQL_MIGRATION_COMPLETE.md)** - Migration details

### Development?
- **[PROJECT_SUMMARY.md](PROJECT_SUMMARY.md)** - What's built, what's next
- **[API_TESTING.md](API_TESTING.md)** - Test all API endpoints
- **[README.md](README.md)** - Complete documentation

### Need Help?
- **[INDEX.md](INDEX.md)** - Documentation index

## 🎯 What's Built

### ✅ Complete (60%)
- MySQL database with all tables
- Authentication system (JWT)
- All core API endpoints
- Reusable UI components
- Login & registration pages
- Home page

### 🚧 In Progress (40%)
- Employee dashboard
- Admin dashboard
- Grievance management pages
- File upload functionality
- Charts and analytics

## 🗄️ Database

### Technology
- **MySQL 8.0+** with native `mysql2` driver
- **No ORM** - Direct SQL queries for full control
- **Connection pooling** for performance
- **Prepared statements** for security

### Tables
- `users` - Employee and admin accounts
- `grievances` - Grievance tickets
- `comments` - Communication threads
- `status_history` - Audit trail
- `notifications` - User notifications

### Commands
```bash
npm run db:setup    # Create database and tables
npm run db:seed     # Add demo data
```

## 🔌 API Endpoints

### Authentication
- `POST /api/auth/register` - Register user
- `POST /api/auth/login` - Login
- `GET /api/auth/me` - Get current user
- `POST /api/auth/logout` - Logout

### Grievances
- `GET /api/grievances` - List grievances
- `POST /api/grievances` - Create grievance
- `GET /api/grievances/[id]` - Get single grievance
- `PUT /api/grievances/[id]` - Update (Admin)
- `DELETE /api/grievances/[id]` - Delete (Admin)

### More
- Comments, Notifications, Dashboard stats
- See **[API_TESTING.md](API_TESTING.md)** for details

## 🛠️ Tech Stack

```
Frontend:
├── Next.js 15 (App Router)
├── React 19
├── TypeScript
├── Tailwind CSS
└── Lucide Icons

Backend:
├── Next.js API Routes
├── Node.js
├── JWT Authentication
└── bcryptjs

Database:
├── MySQL 8.0+
├── mysql2 driver
└── Connection pooling
```

## 📁 Project Structure

```
grievance-management-system/
├── app/                    # Next.js pages & API
│   ├── api/               # ✅ API routes (COMPLETE)
│   ├── login/             # ✅ Login page
│   ├── register/          # ✅ Register page
│   ├── employee/          # 🚧 Employee pages (TODO)
│   └── admin/             # 🚧 Admin pages (TODO)
├── components/            # React components
│   └── ui/               # ✅ UI components
├── lib/                   # Utilities
│   ├── auth/             # ✅ Auth utilities
│   ├── db/               # ✅ MySQL connection
│   └── utils/            # ✅ Helpers
├── database/             # Database files
│   ├── schema.sql        # Database schema
│   ├── seed.ts           # Seed script
│   └── setup.js          # Setup script
├── types/                # ✅ TypeScript types
└── middleware/           # ✅ Auth middleware
```

## 🎨 Features

### For Employees
- ✅ Submit grievances
- ✅ Track status
- ✅ Add comments
- ✅ Receive notifications
- 🚧 Dashboard (TODO)

### For Admins
- ✅ View all grievances
- ✅ Update status
- ✅ Add responses
- ✅ View analytics
- 🚧 Dashboard (TODO)

## 🔐 Security

- JWT authentication
- Password hashing (bcrypt)
- HTTP-only cookies
- Role-based access control
- SQL injection prevention
- Input validation (Zod)

## 🐛 Troubleshooting

### Can't connect to database?
```bash
# Check MySQL is running
# Verify credentials in .env
# Run: npm run db:setup
```

### Port 3000 in use?
```bash
PORT=3001 npm run dev
```

### Module errors?
```bash
rm -rf node_modules package-lock.json
npm install
```

## 📖 Learn More

- **MySQL Guide:** [MYSQL_GUIDE.md](MYSQL_GUIDE.md)
- **API Testing:** [API_TESTING.md](API_TESTING.md)
- **Full Docs:** [README.md](README.md)

## 🤝 Contributing

The backend is complete! You can contribute by:
1. Building dashboard pages
2. Creating grievance management UI
3. Adding charts and analytics
4. Implementing file uploads
5. Adding email notifications

## 📞 Support

- Check documentation files
- Review code (well-documented)
- See troubleshooting sections

---

## 🎉 Ready to Start?

```bash
# 1. Install
npm install

# 2. Configure .env
# Edit with your MySQL password

# 3. Setup database
npm run db:setup
npm run db:seed

# 4. Start
npm run dev

# 5. Open
# http://localhost:3000
```

**Login:** admin@gms.com / admin123

---

**Happy Coding!** 🚀

*For detailed instructions, see [QUICKSTART.md](QUICKSTART.md)*
