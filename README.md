# CreatorHub - Subscription-Based Creator Platform

A full-stack creator monetization platform similar to OnlyFans, built with Next.js and NestJS.

## Features

- 🔐 **Secure Authentication** - JWT-based auth with role-based access control
- 👤 **Creator Profiles** - Bio, banner, verification badges, custom subscription tiers
- 💰 **Monetization** - Subscriptions, tips, pay-per-view content
- 💬 **Messaging** - Private fan-creator DMs with tip support
- 📝 **Content Management** - Posts with visibility controls and media uploads
- 📊 **Creator Dashboard** - Earnings analytics and payout management
- 🔔 **Notifications** - Real-time updates for new subscribers, tips, messages
- 👮 **Admin Panel** - User management, reports, payout approvals

## Tech Stack

### Frontend
- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS with custom dark theme
- **State**: React Context API

### Backend
- **Framework**: NestJS
- **Language**: TypeScript
- **Database**: PostgreSQL with Prisma ORM
- **Auth**: JWT with Passport.js

## Project Structure

```
OF/
├── frontend/               # Next.js frontend
│   ├── src/
│   │   ├── app/           # App router pages
│   │   ├── components/    # React components
│   │   ├── context/       # Auth context
│   │   ├── lib/           # API client
│   │   └── types/         # TypeScript types
│   └── package.json
│
├── backend/                # NestJS API
│   ├── src/
│   │   ├── auth/          # Authentication
│   │   ├── users/         # User management
│   │   ├── creators/      # Creator profiles
│   │   ├── posts/         # Content management
│   │   ├── subscriptions/ # Subscription handling
│   │   ├── payments/      # Tips, PPV, payouts
│   │   ├── messages/      # Messaging system
│   │   ├── media/         # File uploads
│   │   ├── notifications/ # Notification system
│   │   ├── admin/         # Admin panel
│   │   └── prisma/        # Database service
│   ├── prisma/
│   │   └── schema.prisma  # Database schema
│   └── package.json
```

## Getting Started

### Prerequisites
- Node.js 18+
- PostgreSQL database
- npm or yarn

### Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env
# Edit .env with your database URL and secrets

# Generate Prisma client
npm run db:generate

# Run database migrations
npm run db:push

# Start development server
npm run dev
```

The API will be running at `http://localhost:3001`

### Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

The app will be running at `http://localhost:3000`

## Environment Variables

### Backend (.env)
```
DATABASE_URL="postgresql://..."
JWT_SECRET="your-secret"
JWT_REFRESH_SECRET="your-refresh-secret"
STRIPE_SECRET_KEY="sk_test_..."
```

### Frontend
Create `.env.local`:
```
NEXT_PUBLIC_API_URL=http://localhost:3001/api
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - Login
- `POST /api/auth/refresh` - Refresh token
- `POST /api/auth/logout` - Logout

### Users
- `GET /api/users/me` - Current user profile
- `PATCH /api/users/me` - Update profile
- `GET /api/users/:username` - Get user by username

### Creators
- `POST /api/creators/apply` - Become a creator
- `GET /api/creators/:username` - Get creator profile
- `GET /api/creators/earnings` - Earnings dashboard
- `POST /api/creators/tiers` - Create subscription tier

### Posts
- `POST /api/posts` - Create post
- `GET /api/posts/feed` - User feed
- `POST /api/posts/:id/like` - Like/unlike post

### Subscriptions
- `POST /api/subscriptions` - Subscribe to creator
- `DELETE /api/subscriptions/:id` - Cancel subscription
- `GET /api/subscriptions/my` - My subscriptions

### Payments
- `POST /api/payments/tip` - Send tip
- `POST /api/payments/unlock` - Unlock PPV post
- `POST /api/payments/payout` - Request payout

### Messages
- `GET /api/messages/conversations` - List conversations
- `POST /api/messages` - Send message

## License

MIT
