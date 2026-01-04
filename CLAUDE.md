# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## General Rules

- **Always update GitHub**: After completing a task or a significant set of changes, always push the changes to the remote repository. This ensures the project is always backed up and up-to-date.

## Project Overview

CondomTrack is a Next.js 14 application for managing package deliveries in condominiums (apartment buildings). It features a multi-tenant architecture where each condominium is isolated, with separate admin and resident portals. The system uses QR codes for package tracking and confirmation.

## Development Commands

```bash
# Install dependencies
npm install

# Development server
npm run dev

# Production build
npm run build

# Production server
npm start

# Linting
npm run lint

# Database operations
npm run prisma:migrate      # Run database migrations
npm run prisma:studio       # Open Prisma Studio (DB GUI)
npm run prisma:seed         # Seed database with test data
```

## Tech Stack

- **Framework**: Next.js 14 App Router with TypeScript
- **Database**: PostgreSQL with Prisma ORM
- **Authentication**: JWT (access tokens: 1h, refresh tokens: 7d)
- **UI**: Shadcn/UI components + Tailwind CSS + Radix UI primitives
- **Validation**: Zod schemas with React Hook Form
- **QR Codes**: `qrcode` for generation, `html5-qrcode` for scanning
- **Email**: Nodemailer with React Email templates
- **Charts**: Recharts
- **PDF**: jsPDF + jspdf-autotable

## Multi-Tenant Architecture

**Critical Security Pattern**: All data is scoped by `condominiumId` to ensure tenant isolation.

### Tenant-Scoped Prisma Client

The `createTenantPrisma()` function in `src/lib/prisma.ts` creates a Prisma client with automatic filtering:
- Automatically injects `condominiumId` into all queries for Apartment and Delivery models
- Prevents cross-tenant data access
- Used in all API routes and server actions

**Usage pattern**:
```typescript
import { createTenantPrisma } from '@/lib/prisma';

// In API routes or server actions:
const condominiumId = headers().get('x-condominium-id');
const db = createTenantPrisma(condominiumId);

// Now all queries are automatically filtered by condominiumId
const apartments = await db.apartment.findMany(); // Auto-filtered
```

### Authentication Flow

1. **Middleware** (`src/middleware.ts`):
   - Validates JWT tokens from cookies
   - Injects tenant context into request headers: `x-condominium-id`, `x-user-id`, `x-user-role`, `x-apartment-id` (residents only)
   - Redirects unauthenticated users to login
   - Separates admin (`/admin/*`) and resident (`/resident/*`) routes

2. **JWT Tokens** (`src/lib/jwt.ts`):
   - Tokens contain: `userId`, `email`, `role`, `condominiumId`, `apartmentId` (residents)
   - Access tokens expire in 1 hour
   - Refresh tokens expire in 7 days

3. **Password Hashing**:
   - Uses bcryptjs with 12 rounds
   - See `src/lib/auth.ts`

## Database Schema

Key models (see `prisma/schema.prisma`):
- **Condominium**: Top-level tenant entity
- **Administrator**: Admin users (linked to condominium)
- **Apartment**: Units within a condominium
- **Resident**: Resident users (linked to apartment)
- **Delivery**: Package deliveries with QR codes and tracking
- **DeliveryHistory**: Audit trail of status changes

Important relationships:
- Each delivery belongs to one condominium and one apartment
- Each resident belongs to one apartment
- Each apartment belongs to one condominium

## QR Code System

QR codes are central to the package tracking workflow:

1. **Generation** (`src/lib/qrcode.ts`):
   - Uses `nanoid(32)` for cryptographically secure unique IDs
   - QR code contains JSON: `{ code: string, version: number }`
   - Stored in `Delivery.qrCodeUnique` field (unique constraint)

2. **Scanning**:
   - Residents scan QR codes via camera using `html5-qrcode`
   - System validates the QR code and matches it to a delivery
   - Only the correct apartment can confirm their delivery

3. **Validation**:
   - QR codes must be 32-character alphanumeric strings
   - See `isValidQRCode()` in `src/lib/qrcode.ts`

## Code Organization

```
src/
├── app/                    # Next.js App Router (pages/routes)
│   ├── layout.tsx         # Root layout
│   └── page.tsx           # Landing page
├── components/
│   ├── admin/             # Admin-only components
│   ├── resident/          # Resident-only components
│   ├── shared/            # Shared between admin/resident
│   └── ui/                # Shadcn/UI components
├── emails/                # React Email templates
├── hooks/                 # Custom React hooks
├── lib/
│   ├── auth.ts           # Password hashing utilities
│   ├── jwt.ts            # JWT generation/verification
│   ├── prisma.ts         # Prisma client + tenant scoping
│   ├── qrcode.ts         # QR code utilities
│   ├── utils.ts          # General utilities
│   └── validators.ts     # Zod schemas
├── services/
│   ├── admin/            # Admin business logic
│   └── resident/         # Resident business logic
├── types/                # TypeScript type definitions
└── middleware.ts         # Next.js middleware (auth)
```

**Note**: The project currently has minimal implementation in most directories (only 9 source files total). Most routes, components, and services are not yet built.

## Environment Variables

Required environment variables (see `.env.example`):
- `DATABASE_URL`: PostgreSQL connection string
- `JWT_SECRET`: Secret for access tokens (generate with `openssl rand -base64 32`)
- `JWT_REFRESH_SECRET`: Secret for refresh tokens
- `SMTP_*`: Email configuration for nodemailer
- `NEXT_PUBLIC_APP_URL`: Application URL

## Key Development Patterns

1. **Always use tenant-scoped Prisma client** for apartment/delivery operations
2. **Extract tenant context from headers** in API routes and server actions
3. **Validate all inputs** using Zod schemas from `src/lib/validators.ts`
4. **Follow JWT pattern**: Store tokens in HTTP-only cookies, verify in middleware
5. **Audit trail**: Create DeliveryHistory records when delivery status changes

## Security Considerations

- All passwords are hashed with bcrypt (12 rounds)
- SQL injection protection via Prisma ORM (parameterized queries)
- JWT tokens use proper issuer/audience claims
- Multi-tenancy enforced at database query level
- QR codes use cryptographically secure random generation
- Middleware validates authentication and authorization
