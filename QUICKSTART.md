# Quick Start Guide - Grievance Management System

Get up and running in 5 minutes! ⚡

## Prerequisites

- Node.js 18+ installed
- MySQL 8.0+ installed and running

## Quick Setup

### 1. Install Dependencies (1 min)

```bash
npm install
```

### 2. Configure Environment (30 seconds)

Create `.env` file:

```bash
cp .env.example .env
```

Edit `.env` and update your MySQL credentials:

```env
DB_HOST="localhost"
DB_PORT="3306"
DB_USER="root"
DB_PASSWORD="YOUR_MYSQL_PASSWORD"
DB_NAME="grievance_db"
JWT_SECRET="change-this-to-random-string-abc123xyz"
NEXT_PUBLIC_API_URL="http://localhost:3000"
```

### 3. Setup Database (1 min)

```bash
npm run db:setup
npm run db:seed
```

### 4. Start Application (30 seconds)

```bash
npm run dev
```

Open http://localhost:3000

## Login Credentials

**Admin:**
- Email: `admin@gms.com`
- Password: `admin123`

**Employee:**
- Email: `employee@gms.com`
- Password: `employee123`

## That's It! 🎉

You're ready to use the Grievance Management System!

### What to Try:

1. **As Employee:**
   - Login with employee credentials
   - Submit a new grievance
   - View your grievance history
   - Add comments to grievances

2. **As Admin:**
   - Login with admin credentials
   - View all grievances
   - Update grievance status
   - Respond to employee grievances
   - View dashboard analytics

## Need Help?

- Full setup guide: See `SETUP.md`
- Documentation: See `README.md`
- Troubleshooting: Check `SETUP.md` troubleshooting section

## Common Issues

**Can't connect to database?**
- Make sure MySQL is running
- Check your credentials in `.env`
- Verify MySQL is running on port 3306

**Port 3000 in use?**
```bash
PORT=3001 npm run dev
```

**Module errors?**
```bash
rm -rf node_modules package-lock.json
npm install
```

**Database setup fails?**
- Ensure MySQL server is running
- Check DB_USER and DB_PASSWORD in .env
- Try running MySQL as administrator

---

Happy coding! 🚀
