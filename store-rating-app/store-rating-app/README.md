# Store Rating Platform

A full-stack web application for submitting and managing store ratings.

## Tech Stack

- **Backend**: NestJS + TypeORM
- **Database**: PostgreSQL
- **Frontend**: React

## Features

### User Roles
- **Admin**: Full platform management
- **Normal User**: Browse and rate stores  
- **Store Owner**: View their store's ratings dashboard

### Functionalities
- Single login system with JWT authentication
- Role-based access control
- Admin dashboard with stats (users, stores, ratings)
- User/store management with filters and sorting
- Store browsing with search
- Star ratings (1–5) with submit/modify
- Store Owner dashboard with rater list and average rating
- Password update for all roles
- Form validation (name 20–60 chars, password 8–16 chars + uppercase + special char, etc.)

---

## Quick Start

### Option A: Docker Compose (Recommended)

```bash
docker-compose up --build
```

Then seed the database:
```bash
cd backend
npm install
node seed.js
```

Access:
- Frontend: http://localhost:3000
- Backend API: http://localhost:4000/api

---

### Option B: Manual Setup

#### 1. Database

Create a PostgreSQL database:
```sql
CREATE DATABASE store_rating;
```

#### 2. Backend

```bash
cd backend
npm install
```

Create a `.env` file:
```env
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASS=postgres
DB_NAME=store_rating
JWT_SECRET=your-secret-key-here
```

Start the backend:
```bash
npm run start:dev
```

Seed the first admin user:
```bash
node seed.js
```

#### 3. Frontend

```bash
cd frontend
npm install
npm start
```

---

## Default Admin Account

After running `seed.js`:
- **Email**: admin@storerating.com
- **Password**: Admin@12345

> ⚠️ Change the admin password after first login!

---

## API Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | /api/auth/login | None | Login |
| POST | /api/auth/register | None | Register (normal user) |
| GET | /api/dashboard | Admin | Platform stats |
| GET | /api/users | Admin | List users (with filters) |
| POST | /api/users | Admin | Create user |
| GET | /api/users/:id | Admin | User detail |
| PATCH | /api/users/password | Any | Update own password |
| GET | /api/stores | Any | List stores |
| POST | /api/stores | Admin | Create store |
| GET | /api/stores/dashboard | Store Owner | Owner dashboard |
| POST | /api/ratings | User | Submit/update rating |

---

## Form Validation Rules

| Field | Rule |
|-------|------|
| Name | 20–60 characters |
| Email | Valid email format |
| Address | Max 400 characters |
| Password | 8–16 chars, ≥1 uppercase, ≥1 special character |
| Rating | Integer 1–5 |

---

## Project Structure

```
store-rating-app/
├── backend/
│   ├── src/
│   │   ├── auth/          # JWT auth, login, register
│   │   ├── users/         # User management
│   │   ├── stores/        # Store management
│   │   ├── ratings/       # Rating submission
│   │   └── common/        # Guards, dashboard controller
│   ├── seed.js            # Admin seeder
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── contexts/      # Auth context
│   │   ├── components/    # Navbar, SortableTable, StarRating
│   │   ├── pages/         # LoginPage, RegisterPage, AdminDashboard,
│   │   │                  # UserDashboard, StoreOwnerDashboard
│   │   └── utils/         # API service, validators
│   └── Dockerfile
├── docker-compose.yml
└── README.md
```
