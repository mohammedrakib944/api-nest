# Quick Start Guide - Authentication System

## Prerequisites

- Node.js installed
- PostgreSQL database (or use the provided Prisma Cloud database)
- npm or yarn

## Installation Steps

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment Variables
The `.env` file is already configured with:
- DATABASE_URL (PostgreSQL connection)
- JWT_SECRET (Change this in production!)
- JWT_EXPIRATION (7 days)

### 3. Set Up Database
```bash
# Generate Prisma Client
npx prisma generate

# Run migrations to create tables
npx prisma migrate dev --name init
```

### 4. Seed Database (Optional)
Create initial test users:
```bash
npx prisma db seed
```

This creates three users:
- **Super Admin**: superadmin@example.com / SuperAdmin123
- **Admin**: admin@example.com / Admin123
- **User**: user@example.com / User123

### 5. Start the Application
```bash
# Development mode
npm run start:dev

# Production mode
npm run build
npm run start:prod
```

The server will start on `http://localhost:3000`

## Testing the API

### Register a New User
```bash
curl -X POST http://localhost:3000/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "Password123",
    "name": "Test User"
  }'
```

### Login
```bash
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "Password123"
  }'
```

Save the `access_token` from the response for the next steps.

### Access Protected Endpoint
```bash
curl -X GET http://localhost:3000/users/profile \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

### Try Admin Endpoint (with regular user token - should fail)
```bash
curl -X GET http://localhost:3000/users/admin/dashboard \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

### Login as Admin and Try Again
```bash
# Login as admin
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@example.com",
    "password": "Admin123"
  }'

# Use the admin token to access admin dashboard
curl -X GET http://localhost:3000/users/admin/dashboard \
  -H "Authorization: Bearer ADMIN_ACCESS_TOKEN"
```

## API Endpoints Summary

### Public Endpoints
- `POST /auth/register` - Register new user
- `POST /auth/login` - Login and get JWT token

### Protected Endpoints (Require JWT)
- `GET /auth/me` - Get current user info
- `GET /users/profile` - Get user profile
- `GET /users/all` - Get all users (Admin/Super Admin only)
- `POST /users/promote/:userId` - Promote to admin (Super Admin only)
- `DELETE /users/:userId` - Delete user (Super Admin only)
- `GET /users/admin/dashboard` - Admin dashboard (Admin/Super Admin only)
- `GET /users/super-admin/dashboard` - Super Admin dashboard (Super Admin only)

## Next Steps

1. **Security**: Change JWT_SECRET in `.env` for production
2. **Validation**: Add more validation rules to DTOs
3. **Features**: Implement refresh tokens, email verification, etc.
4. **Testing**: Write unit and integration tests
5. **Documentation**: Add API documentation (Swagger)

## Troubleshooting

### Build Errors
```bash
# Regenerate Prisma client
npx prisma generate

# Clean and rebuild
rm -rf dist
npm run build
```

### Database Connection Issues
- Check DATABASE_URL in `.env`
- Ensure PostgreSQL is running
- Verify database credentials

### Import Errors
- Run `npx prisma generate`
- Restart the development server

## Support

For detailed documentation, see `AUTHENTICATION_README.md`