# CoinKeeper LK — Expense Tracker (MERN Stack)

A full-stack personal finance and expense management application built with **MongoDB, Express.js, React (Vite + Tailwind CSS), and Node.js**.

## Key Features
- **Authentication & Security:** Email/password registration with email verification, JWT authentication, Google OAuth, Apple Sign-In, password hashing (`bcrypt`), and strict per-user data isolation.
- **Dashboard & Analytics:** Interactive KPI cards, Monthly/Yearly Income vs Expense bar charts, Category Distribution donut chart, Net Savings line chart, Income vs Expense split pie chart, Daily Spending area chart, Smart Insights & Forecasts, and CSV/printable reports.
- **Transactions, Expenses & Income:** Full CRUD with validation, search, category/date filters, sorting, recurring flags, and detail modals.
- **Budgets & Savings Goals:** Monthly, yearly, and custom-period category budgets with 4-tier alerts (`Normal Usage`, `Approaching Limit`, `Limit Reached`, `Budget Exceeded`), plus savings goals with direct fund additions.
- **Notifications Center:** MongoDB-persisted notifications for expenses, income, budgets, goals, and account security with unread count badge, filters, mark-read, delete, and clear-all.
- **Settings & Theme System:** Light, Dark, and System themes, currency display preferences (`LKR`, `USD`, `EUR`, `GBP`, `INR`, `AED`, `AUD`, `SGD`), regional formatting, notification preference toggles, CSV/JSON data exports, and one-click development Demo Mode.

---

## Project Structure
```text
Expense-Tracker-MERN/
├── client/          # React + Vite + Tailwind CSS frontend
│   └── src/
│       ├── components/
│       ├── context/ # AuthContext, ThemeContext
│       ├── layouts/ # AuthLayout, DashboardLayout
│       ├── pages/   # Dashboard, Transactions, Expenses, Income, Categories, Analytics, Budgets, Goals, Notifications, Profile, Settings
│       └── services/
└── server/          # Node.js + Express + Mongoose API
    ├── config/      # MongoDB connection
    ├── controllers/
    ├── middleware/  # JWT auth, errorHandler, avatar upload
    ├── models/      # User, Transaction, Category, Budget, Goal, Notification, Expense
    ├── routes/
    ├── scripts/     # Development demo data seeder
    └── services/    # Notification service
```

---

## Installation & Environment Setup

### 1. Install Dependencies
```bash
cd server
npm install

cd ../client
npm install
```

### 2. Configure Backend Environment (`server/.env`)
Create `server/.env` based on `server/.env.example`:
```env
PORT=5001
NODE_ENV=development
CLIENT_URL=http://localhost:5173
MONGO_URI=<your-mongodb-connection-string>
JWT_SECRET=<your-jwt-secret>
DEMO_USER_PASSWORD=<dev-only-demo-password>
```

### 3. Start Development Servers
```bash
# Terminal 1 — Backend API
cd server
npm run dev

# Terminal 2 — Frontend Vite Dev Server
cd client
npm run dev
```

### 4. Seed or Clean Development Demo Data
```bash
# Seed repeatable LKR demo data for demo@coinkeeper.lk (development only)
cd server
npm run seed:demo

# Safely remove ONLY demo@coinkeeper.lk and its demo records
npm run seed:demo:clean
```

### 5. Production Frontend Build
```bash
cd client
npm run build
```

---

## API Endpoints

### Auth, Profile, Settings & Data (`/api/auth`)
- `POST /api/auth/register` — Register user
- `POST /api/auth/login` — Login with email & password
- `POST /api/auth/demo-login` — Development-only 1-click demo login
- `POST /api/auth/google` — Google OAuth login
- `POST /api/auth/apple` — Apple Sign-In
- `POST /api/auth/verify` — Verify email code
- `POST /api/auth/resend-code` — Resend verification code
- `GET /api/auth/profile` — Get authenticated user profile *(Protected)*
- `PUT /api/auth/profile` — Update profile fields *(Protected)*
- `POST /api/auth/profile/avatar` — Upload profile picture *(Protected)*
- `DELETE /api/auth/profile/avatar` — Remove profile picture *(Protected)*
- `PUT /api/auth/change-password` — Change local password *(Protected)*
- `GET /api/auth/settings` — Get persistent user settings *(Protected)*
- `PUT /api/auth/settings` — Save theme, currency, regional & notification settings *(Protected)*
- `GET /api/auth/export-data` — Export personal financial archive *(Protected)*
- `DELETE /api/auth/data` — Clear financial records while keeping account *(Protected)*
- `DELETE /api/auth/account` — Permanently delete user account *(Protected)*

### Core Financial & System APIs *(All Protected)*
- **Transactions:** `GET /api/transactions`, `POST /api/transactions`, `GET /api/transactions/:id`, `PUT /api/transactions/:id`, `DELETE /api/transactions/:id`
- **Categories:** `GET /api/categories`, `POST /api/categories`, `PUT /api/categories/:id`, `DELETE /api/categories/:id`
- **Budgets:** `GET /api/budgets`, `POST /api/budgets`, `PUT /api/budgets/:id`, `DELETE /api/budgets/:id`
- **Goals:** `GET /api/goals`, `POST /api/goals`, `PUT /api/goals/:id`, `DELETE /api/goals/:id`, `PUT /api/goals/:id/add-money`
- **Analytics:** `GET /api/analytics` (supports `timeRange`, `year`, `month`, `category`, `type`, `startDate`, `endDate`)
- **Notifications:** `GET /api/notifications`, `GET /api/notifications/unread-count`, `PATCH /api/notifications/read-all`, `PATCH /api/notifications/:id/read`, `DELETE /api/notifications/clear-all`, `DELETE /api/notifications/:id`
- **Global Search:** `GET /api/search?q=`
