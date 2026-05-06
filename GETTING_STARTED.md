# Getting Started with Grievance Management System

Welcome! This guide will help you understand and run the Grievance Management System.

## 📚 Documentation Overview

We have several documentation files to help you:

1. **QUICKSTART.md** - Get running in 5 minutes ⚡
2. **SETUP.md** - Detailed setup instructions 📖
3. **README.md** - Complete project documentation 📋
4. **PROJECT_SUMMARY.md** - What's built and what's next 📊
5. **API_TESTING.md** - Test all API endpoints 🧪
6. **This file** - Navigation guide 🗺️

## 🚀 Quick Start (5 Minutes)

If you want to get started immediately:

```bash
# 1. Install dependencies
npm install

# 2. Create database
# Open MySQL and run: CREATE DATABASE grievance_db;

# 3. Configure environment
cp .env.example .env
# Edit .env with your MySQL password

# 4. Setup database
npm run db:generate
npm run db:push
npm run db:seed

# 5. Start the app
npm run dev
```

Then open http://localhost:3000 and login with:
- **Admin:** admin@gms.com / admin123
- **Employee:** employee@gms.com / employee123

👉 **See QUICKSTART.md for details**

## 📖 Detailed Setup

If you want step-by-step instructions with explanations:

👉 **See SETUP.md**

This includes:
- Prerequisites
- Detailed installation steps
- Troubleshooting guide
- Configuration options
- Development tips

## 🏗️ What's Built

The project currently has:

✅ **Complete Backend:**
- Authentication system (JWT)
- All API endpoints
- Database schema
- Security measures

✅ **UI Components:**
- Reusable components (Button, Input, Card, etc.)
- Login page
- Registration page
- Home page

🚧 **In Progress:**
- Employee dashboard
- Admin dashboard
- Grievance management pages

👉 **See PROJECT_SUMMARY.md for complete status**

## 🧪 Testing the API

All API endpoints are working and can be tested:

```bash
# Login
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"employee@gms.com","password":"employee123"}' \
  -c cookies.txt

# Get grievances
curl -X GET http://localhost:3000/api/grievances \
  -b cookies.txt
```

👉 **See API_TESTING.md for all endpoints**

## 📋 Project Structure

```
grievance-management-system/
├── app/                    # Next.js pages and API
│   ├── api/               # ✅ All API routes (COMPLETE)
│   ├── login/             # ✅ Login page (COMPLETE)
│   ├── register/          # ✅ Register page (COMPLETE)
│   ├── employee/          # 🚧 Employee pages (TODO)
│   └── admin/             # 🚧 Admin pages (TODO)
├── components/            # React components
│   └── ui/               # ✅ UI components (COMPLETE)
├── lib/                   # ✅ Utilities (COMPLETE)
├── prisma/               # ✅ Database (COMPLETE)
└── types/                # ✅ TypeScript types (COMPLETE)
```

## 🎯 What You Can Do Now

### 1. Test the Backend
- All API endpoints are working
- Use Postman or curl to test
- See API_TESTING.md for examples

### 2. Explore the Code
- Check out the clean architecture
- Review the database schema
- Understand the authentication flow

### 3. Build the Frontend
- Employee dashboard pages
- Admin dashboard pages
- Grievance management UI
- Charts and analytics

## 🛠️ Development Commands

```bash
# Development
npm run dev              # Start dev server
npm run build           # Build for production
npm start               # Start production server

# Database
npm run db:generate     # Generate Prisma client
npm run db:push         # Push schema to database
npm run db:seed         # Seed with demo data
npm run db:studio       # Open Prisma Studio (GUI)

# Utilities
npm run lint            # Run linter
```

## 📱 Pages Available

### ✅ Working Pages
- **/** - Home/Landing page
- **/login** - Login page
- **/register** - Registration page

### 🚧 To Be Built
- **/employee/dashboard** - Employee dashboard
- **/employee/grievances** - Grievance list
- **/employee/grievances/new** - Submit grievance
- **/employee/grievances/[id]** - Grievance details
- **/admin/dashboard** - Admin dashboard
- **/admin/grievances** - All grievances
- **/admin/grievances/[id]** - Manage grievance

## 🔐 Demo Accounts

After running `npm run db:seed`:

**Admin Account:**
- Email: admin@gms.com
- Password: admin123
- Access: Full system access

**Employee Accounts:**
- employee@gms.com / employee123
- jane.smith@gms.com / employee123
- mike.johnson@gms.com / employee123

## 🎨 Tech Stack

- **Frontend:** Next.js 15, React, TypeScript, Tailwind CSS
- **Backend:** Next.js API Routes, Node.js
- **Database:** MySQL + Prisma ORM
- **Auth:** JWT with HTTP-only cookies
- **Validation:** Zod
- **Icons:** Lucide React

## 📊 Features

### For Employees
- Submit grievances
- Track status
- Add comments
- Receive notifications
- View history

### For Admins
- View all grievances
- Update status
- Assign tickets
- Add responses
- View analytics
- Manage users

## 🐛 Troubleshooting

**Can't connect to database?**
- Check MySQL is running
- Verify DATABASE_URL in .env
- Ensure database exists

**Port 3000 in use?**
```bash
PORT=3001 npm run dev
```

**Module errors?**
```bash
rm -rf node_modules package-lock.json
npm install
```

👉 **See SETUP.md for more troubleshooting**

## 📚 Learning Resources

- **Next.js:** https://nextjs.org/docs
- **Prisma:** https://www.prisma.io/docs
- **Tailwind CSS:** https://tailwindcss.com/docs
- **TypeScript:** https://www.typescriptlang.org/docs

## 🤝 Contributing

The backend is complete! You can contribute by:

1. Building dashboard pages
2. Creating grievance management UI
3. Adding charts and analytics
4. Implementing file uploads
5. Adding email notifications

## 📞 Need Help?

1. Check the troubleshooting section in SETUP.md
2. Review the API documentation in API_TESTING.md
3. Check the project summary in PROJECT_SUMMARY.md
4. Review the code - it's well-documented!

## 🎉 Next Steps

1. **Run the application** - Follow QUICKSTART.md
2. **Test the API** - Use API_TESTING.md
3. **Understand the code** - Review PROJECT_SUMMARY.md
4. **Build the UI** - Start with employee dashboard
5. **Deploy** - Follow deployment guide in README.md

---

**Ready to start?** 

👉 Go to **QUICKSTART.md** and get running in 5 minutes!

Happy coding! 🚀
