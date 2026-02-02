import { Controller, Get, Post, Body, UseGuards, Delete, Param } from '@nestjs/common';
import { RolesGuard } from '../auth/guards/roles.guard';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { Role } from '../auth/enums/role.enum';
import { PrismaService } from '../prisma/prisma.service';

@Controller('users')
@UseGuards(JwtAuthGuard, RolesGuard)
export class UsersController {
  constructor(private prisma: PrismaService) {}

  @Get('profile')
  async getProfile(@CurrentUser() user: any) {
    return {
      message: 'This is your profile',
      user,
    };
  }

  @Get('all')
  @Roles(Role.ADMIN, Role.SUPER_ADMIN)
  async getAllUsers() {
    const users = await this.prisma.user.findMany({
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        createdAt: true,
      },
    });
    return {
      message: 'List of all users (Admin/Super Admin only)',
      users,
    };
  }

  @Post('promote/:userId')
  @Roles(Role.SUPER_ADMIN)
  async promoteToAdmin(@Param('userId') userId: string) {
    const user = await this.prisma.user.update({
      where: { id: userId },
      data: { role: Role.ADMIN },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
      },
    });
    return {
      message: 'User promoted to admin (Super Admin only)',
      user,
    };
  }

  @Delete(':userId')
  @Roles(Role.SUPER_ADMIN)
  async deleteUser(@Param('userId') userId: string) {
    await this.prisma.user.delete({
      where: { id: userId },
    });
    return {
      message: 'User deleted successfully (Super Admin only)',
    };
  }

  @Get('admin/dashboard')
  @Roles(Role.ADMIN, Role.SUPER_ADMIN)
  async adminDashboard() {
    return {
      message: 'Admin Dashboard - Accessible by Admin and Super Admin',
      features: ['User Management', 'Content Moderation', 'Analytics'],
    };
  }

  @Get('super-admin/dashboard')
  @Roles(Role.SUPER_ADMIN)
  async superAdminDashboard() {
    return {
      message: 'Super Admin Dashboard - Accessible only by Super Admin',
      features: ['User Management', 'Role Management', 'System Settings', 'Analytics'],
    };
  }
}