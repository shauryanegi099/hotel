# 🏨 Hotel Management System

A production-ready hotel property management system built with Next.js 14, Prisma, PostgreSQL, and TypeScript.

## ✨ Features

- **Dashboard** — Real-time room occupancy, revenue, and activity stats
- **Room Management** — CRUD rooms with status tracking
- **Guest Check-In** — Comprehensive registration form
- **Guest Check-Out** — Balance calculation, invoice PDF generation
- **Guest History** — Searchable, filterable booking records
- **Reports** — Date-range reports with PDF/print export
- **Global Search** — Instant search across guests, rooms, and bookings
- **Secure Login** — JWT-based single admin login

---

## 🚀 Quick Start

### Prerequisites

- Node.js 18+
- PostgreSQL 14+ (or Docker)
- npm

### 1. Clone & Install

```bash
cd /Users/shaurya555/Desktop/dad
npm install
```

### 2. Start Database

**Option A — Docker (recommended):**
```bash
docker-compose up -d
```

**Option B — Local PostgreSQL:**

Create a database manually and update `.env`:
```bash
createdb hotel_db
```

### 3. Configure Environment

Edit `.env`:
```env
DATABASE_URL="postgresql://hotel_admin:secretpassword@localhost:5432/hotel_db?schema=public"
JWT_SECRET="your-super-secret-key-here"
```

### 4. Initialize Database

```bash
# Generate Prisma client + push schema
npm run db:push

# Or run migrations (production-preferred):
npm run db:migrate

# Seed sample data (rooms, admin user, sample guests)
npm run db:seed
```

### 5. Run the App

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

**Default Login:** `admin` / `admin123`

---

## 📋 Environment Variables

| Variable | Description | Default |
|---|---|---|
| `DATABASE_URL` | PostgreSQL connection string | Required |
| `JWT_SECRET` | Secret key for JWT tokens | Required |

---

## 🗄️ Prisma Commands

```bash
npm run db:push      # Push schema changes (development)
npm run db:migrate   # Run migrations (production)
npm run db:seed      # Seed sample data
npm run db:studio    # Open Prisma Studio GUI
```

---

## 💾 Backup & Restore

### Manual Backup
```bash
npm run backup
# Backups are saved in ./backups/ directory (keeps 7 latest)
```

### Manual Restore
```bash
psql -h localhost -U hotel_admin -d hotel_db -f backups/backup-YYYY-MM-DD.sql
```

### Automated Daily Backup (cron)
Add to crontab (`crontab -e`):
```cron
0 2 * * * cd /Users/shaurya555/Desktop/dad && node scripts/backup.mjs >> backups/backup.log 2>&1
```

---

## 🏗️ Project Structure

```
src/
├── app/
│   ├── (main)/           # Protected app pages (wrapped in AppLayout)
│   │   ├── page.tsx       # Dashboard
│   │   ├── rooms/         # Room management
│   │   ├── checkin/       # Guest check-in
│   │   ├── checkout/      # Guest check-out
│   │   ├── guests/        # Guest history
│   │   └── reports/       # Reports & exports
│   ├── api/               # API route handlers
│   │   ├── auth/          # Login / Logout
│   │   ├── rooms/         # Room CRUD
│   │   ├── bookings/      # Booking CRUD + checkout
│   │   ├── dashboard/     # Dashboard stats
│   │   ├── reports/       # Report generation
│   │   └── search/        # Global search
│   └── login/             # Login page
├── components/
│   ├── ui/                # shadcn/ui components
│   ├── AppLayout.tsx      # Sidebar + header layout
│   └── GlobalSearch.tsx   # Global search component
└── lib/
    ├── prisma.ts          # Prisma client singleton
    ├── auth.ts            # JWT utilities
    ├── utils.ts           # Formatting utilities
    ├── validations.ts     # Zod schemas
    └── printUtils.ts      # PDF & print functions
prisma/
├── schema.prisma          # Database schema
└── seed.ts               # Sample data seed
```

---

## 🚢 Production Deployment

```bash
# Build the app
npm run build

# Start production server
npm start

# Or deploy to Vercel / Railway / DigitalOcean
```

For production, ensure:
1. Set a strong `JWT_SECRET` in environment variables
2. Use `npm run db:migrate` (not `db:push`)
3. Run `npm run db:seed` once for initial admin user
4. Change the admin password via database: `UPDATE "User" SET password = 'hashed_password' WHERE username = 'admin';`

---

## 📄 License

MIT
