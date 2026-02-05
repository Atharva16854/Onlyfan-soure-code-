import { Controller, Get, Post, Patch, Body, Param, Query, UseGuards } from '@nestjs/common';
import { AdminService } from './admin.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { UserRole } from '@prisma/client';

@Controller('admin')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ADMIN)
export class AdminController {
    constructor(private adminService: AdminService) { }

    @Get('dashboard')
    async getDashboardStats() {
        return this.adminService.getDashboardStats();
    }

    @Get('users')
    async getUsers(
        @Query('page') page?: number,
        @Query('limit') limit?: number,
        @Query('search') search?: string,
        @Query('role') role?: string,
    ) {
        return this.adminService.getUsers(page, limit, search, role);
    }

    @Post('users/:id/ban')
    async banUser(@Param('id') id: string, @Body() body: { reason: string }) {
        return this.adminService.banUser(id, body.reason);
    }

    @Post('users/:id/unban')
    async unbanUser(@Param('id') id: string) {
        return this.adminService.unbanUser(id);
    }

    @Post('creators/:id/verify')
    async verifyCreator(@Param('id') id: string) {
        return this.adminService.verifyCreator(id);
    }

    @Get('reports')
    async getReports(
        @Query('page') page?: number,
        @Query('limit') limit?: number,
        @Query('status') status?: string,
    ) {
        return this.adminService.getReports(page, limit, status);
    }

    @Patch('reports/:id')
    async resolveReport(
        @CurrentUser() user: any,
        @Param('id') id: string,
        @Body() body: { status: string; notes?: string },
    ) {
        return this.adminService.resolveReport(id, user.id, body.status, body.notes);
    }

    @Get('payouts')
    async getPendingPayouts(
        @Query('page') page?: number,
        @Query('limit') limit?: number,
    ) {
        return this.adminService.getPendingPayouts(page, limit);
    }

    @Post('payouts/:id/approve')
    async approvePayout(@Param('id') id: string) {
        return this.adminService.approvePayout(id);
    }

    @Post('payouts/:id/reject')
    async rejectPayout(@Param('id') id: string, @Body() body: { reason: string }) {
        return this.adminService.rejectPayout(id, body.reason);
    }
}
