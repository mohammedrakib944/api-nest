# Authentication and Authorization System - NestJS

A robust, production-ready authentication and authorization system built with NestJS, Prisma ORM, PostgreSQL, and JWT tokens.

## Features

- **User Registration & Authentication**: Secure registration and login with email/password
- **JWT-based Authentication**: Stateless authentication with JWT tokens
- **Role-Based Access Control (RBAC)**: Three-tier role system (Super Admin, Admin, User)
- **Secure Password Handling**: Password hashing with bcrypt (10 rounds)
- **Input Validation**: Comprehensive DTO validation with class-validator
- **Modular Architecture**: Clean separation of concerns following NestJS best practices
- **Type Safety**: Full TypeScript support with Prisma-generated types

## Architecture

### Roles Hierarchy

1. **SUPER_ADMIN**: Full system access
   - Can manage all users
   - Can promote users to admin
   - Can delete users
   - Access to all dashboards

2. **ADMIN**: Administrative access
   - Can view all users
   - Access to admin dashboard
   - Cannot promote or delete users

3. **USER**: Standard user access
   - Can access their own profile
   - Cannot access admin features

### Project Structure

```
src/
├── auth/
│   ├── controllers/
│   │   └── auth.controller.ts       # Register, login, and profile endpoints
│   ├── services/
│   │   ├── auth.service.ts          # Business logic for authentication
│   │   └── jwt/jwt.service.ts       # JWT token generation and validation
│   ├── strategies/
│   │   └── jwt.strategy.ts          # Passport JWT strategy
│   ├── guards/
│   │   ├── jwt-auth.guard.ts        # JWT authentication guard
│   │   └── roles.guard.ts           # Role-based authorization guard
│   ├── decorators/
│   │   ├── current-user.decorator.ts # Get current logged-in user
│   │   └── roles.decorator.ts        # Set required roles for endpoints
│   ├── dto/
│   │   ├── register.dto.ts          # Registration data validation
│   │   └── login.dto.ts             # Login data validation
│   ├── enums/
│   │   └── role.enum.ts             # Role definitions
│   └── auth.module.ts               # Auth module configuration
├── prisma/
│   ├── prisma.service.ts            # Prisma client service
│   └── prisma.module.ts             # Prisma module
├── users/
│   ├── users.controller.ts          # User management endpoints
│   └── users.module.ts              # Users module
└── app.module.ts                    # Root module
```

## API Endpoints

### Authentication Endpoints

#### POST /auth/register
Register a new user account.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "password123",
  "name": "John Doe"
}
```

**Response:**
```json
{
  "id": "uuid",
  "email": "user@example.com",
  "name": "John Doe",
  "role": "USER",
  "createdAt": "2024-01-01T00:00:00.000Z"
}
```

#### POST /auth/login
Authenticate user and receive JWT token.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "name": "John Doe",
    "role": "USER"
  }
}
```

#### GET /auth/me
Get current user profile (requires authentication).

**Headers:**
```
Authorization: Bearer {access_token}
```

**Response:**
```json
{
  "id": "uuid",
  "email": "user@example.com",
  "name": "John Doe",
  "role": "USER"
}
```

### User Management Endpoints

All user endpoints require authentication (JWT token in Authorization header).

#### GET /users/profile
Get current user's profile.

#### GET /users/all
Get all users (Admin and Super Admin only).

#### POST /users/promote/:userId
Promote user to admin (Super Admin only).

#### DELETE /users/:userId
Delete a user (Super Admin only).

#### GET /users/admin/dashboard
Access admin dashboard (Admin and Super Admin only).

#### GET /users/super-admin/dashboard
Access super admin dashboard (Super Admin only).

## Security Features

### Password Security
- Passwords are hashed using bcrypt with 10 salt rounds
- Passwords are never stored in plain text
- Minimum password length of 8 characters

### JWT Security
- JWT tokens expire after 7 days (configurable)
- Tokens are signed with a secret key from environment variables
- Tokens must be included in the Authorization header as Bearer tokens

### Role-Based Access Control
- Decorator-based role checking (`@Roles(Role.ADMIN, Role.SUPER_ADMIN)`)
- Guards protect endpoints based on user roles
- User information is automatically extracted from JWT tokens

## Environment Variables

Create a `.env` file in the root directory:

```env
DATABASE_URL="your-postgresql-connection-string"
JWT_SECRET="your-super-secret-jwt-key"
JWT_EXPIRATION="7d"
```

## Database Schema

### User Model
```prisma
model User {
  id        String   @id @default(uuid())
  email     String   @unique
  password  String
  name      String?
  role      Role     @default(USER)
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}

enum Role {
  SUPER_ADMIN
  ADMIN
  USER
}
```

## Setup Instructions

### 1. Install Dependencies
```bash
npm install @nestjs/passport passport passport-jwt @nestjs/jwt bcrypt @nestjs/config @prisma/client class-validator class-transformer
npm install -D prisma @types/passport-jwt @types/bcrypt @types/passport
```

### 2. Configure Environment
Copy the example environment variables and update them:
- DATABASE_URL (PostgreSQL connection string)
- JWT_SECRET (Generate a strong random string)
- JWT_EXPIRATION (Token expiration time, e.g., "7d", "24h")

### 3. Set Up Database
```bash
npx prisma generate
npx prisma migrate dev --name init
```

### 4. Seed Database (Optional)
Run the seed script to create initial users:
```bash
npx prisma db seed
```

Default test users:
- **Super Admin**: superadmin@example.com / SuperAdmin123
- **Admin**: admin@example.com / Admin123
- **User**: user@example.com / User123

### 5. Run the Application
```bash
# Development mode
npm run start:dev

# Production mode
npm run build
npm run start:prod
```

## Usage Examples

### Register a New User
```bash
curl -X POST http://localhost:3000/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "newuser@example.com",
    "password": "SecurePassword123",
    "name": "New User"
  }'
```

### Login
```bash
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "password123"
  }'
```

### Access Protected Endpoint
```bash
curl -X GET http://localhost:3000/users/profile \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### Access Admin Endpoint
```bash
curl -X GET http://localhost:3000/users/admin/dashboard \
  -H "Authorization: Bearer ADMIN_JWT_TOKEN"
```

## Decorators Usage

### @Roles()
Apply role restrictions to endpoints:
```typescript
@Get('all')
@Roles(Role.ADMIN, Role.SUPER_ADMIN)
async getAllUsers() {
  // Only accessible by Admin and Super Admin
}
```

### @UseGuards()
Apply guards to endpoints:
```typescript
@UseGuards(JwtAuthGuard, RolesGuard)
@Get('profile')
async getProfile(@CurrentUser() user: any) {
  // Requires authentication
}
```

### @CurrentUser()
Access the current logged-in user:
```typescript
@Get('profile')
async getProfile(@CurrentUser() user: any) {
  return user;
}
```

## Testing the System

### 1. Register a user
```bash
POST /auth/register
```

### 2. Login to get token
```bash
POST /auth/login
```

### 3. Access user profile
```bash
GET /users/profile
Headers: Authorization: Bearer <token>
```

### 4. Access admin dashboard (will fail for regular users)
```bash
GET /users/admin/dashboard
Headers: Authorization: Bearer <token>
```

### 5. Login as admin and try again
```bash
POST /auth/login (with admin credentials)
GET /users/admin/dashboard
```

## Best Practices

1. **Change JWT Secret**: Always use a strong, random JWT secret in production
2. **Use HTTPS**: Always use HTTPS in production to protect tokens in transit
3. **Token Expiration**: Set appropriate token expiration times
4. **Password Requirements**: Enforce strong password policies
5. **Rate Limiting**: Implement rate limiting on authentication endpoints
6. **Input Validation**: Always validate and sanitize user input
7. **Error Handling**: Never expose sensitive information in error messages
8. **Logging**: Implement proper logging for security audits

## Troubleshooting

### "Cannot find module '@prisma/client'"
Run: `npx prisma generate`

### JWT token expired
Re-login to get a new token

### "Invalid credentials"
Check email and password, or ensure user exists in database

### Permission denied on protected endpoints
Ensure user has the required role and token is valid

## Future Enhancements

- Email verification for registration
- Password reset functionality
- Refresh token implementation
- Two-factor authentication (2FA)
- Session management
- Rate limiting and throttling
- Account lockout after failed attempts
- OAuth2/OIDC integration (Google, Facebook, etc.)
- Audit logging for sensitive operations

## License

Proprietary - All rights reserved