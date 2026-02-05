import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AdminService {
    constructor(private prisma: PrismaService) { }

    async getUsers(page = 1, limit = 20, search?: string, role?: string) {
        const skip = (page - 1) * limit;
        const where: any = {};

        if (search) {
            where.OR = [
                { email: { contains: search, mode: 'insensitive' } },
                { username: { contains: search, mode: 'insensitive' } },
            ];
        }

        if (role) {
            where.role = role;
        }

        const [users, total] = await Promise.all([
            this.prisma.user.findMany({
                where,
                skip,
                take: limit,
                select: {
                    id: true,
                    email: true,
                    username: true,
                    displayName: true,
                    role: true,
                    emailVerified: true,
                    ageVerified: true,
                    createdAt: true,
                    creatorProfile: {
                        select: { isVerified: true, subscriberCount: true },
                    },
                },
                orderBy: { createdAt: 'desc' },
            }),
            this.prisma.user.count({ where }),
        ]);

        return { users, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } };
    }

    async banUser(userId: string, reason: string) {
        // In production, implement proper ban logic
        await this.prisma.user.update({
            where: { id: userId },
            data: { settings: { banned: true, banReason: reason, bannedAt: new Date() } },
        });
        return { success: true };
    }

    async unbanUser(userId: string) {
        await this.prisma.user.update({
            where: { id: userId },
            data: { settings: {} },
        });
        return { success: true };
    }

    async verifyCreator(creatorId: string) {
        await this.prisma.creatorProfile.update({
            where: { id: creatorId },
            data: { isVerified: true },
        });
        return { success: true };
    }

    async getReports(page = 1, limit = 20, status?: string) {
        const skip = (page - 1) * limit;
        const where: any = status ? { status } : {};

        const [reports, total] = await Promise.all([
            this.prisma.report.findMany({
                where,
                skip,
                take: limit,
                include: {
                    reporter: { select: { id: true, username: true } },
                    reportedUser: { select: { id: true, username: true } },
                    reportedPost: { select: { id: true, content: true } },
                },
                orderBy: { createdAt: 'desc' },
            }),
            this.prisma.report.count({ where }),
        ]);

        return { reports, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } };
    }

    async resolveReport(reportId: string, adminId: string, status: string, notes?: string) {
        const report = await this.prisma.report.update({
            where: { id: reportId },
            data: {
                status: status as any,
                reviewedById: adminId,
                reviewNotes: notes,
            },
        });
        return report;
    }

    async getPendingPayouts(page = 1, limit = 20) {
        const skip = (page - 1) * limit;

        const [payouts, total] = await Promise.all([
            this.prisma.payout.findMany({
                where: { status: 'PENDING' },
                skip,
                take: limit,
                include: {
                    creator: {
                        include: {
                            user: { select: { username: true, email: true } },
                        },
                    },
                },
                orderBy: { requestedAt: 'asc' },
            }),
            this.prisma.payout.count({ where: { status: 'PENDING' } }),
        ]);

        return { payouts, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } };
    }

    async approvePayout(payoutId: string) {
        const payout = await this.prisma.payout.findUnique({ where: { id: payoutId } });

        if (!payout) {
            throw new NotFoundException('Payout not found');
        }

        // In production, process payout via Stripe
        await this.prisma.payout.update({
            where: { id: payoutId },
            data: {
                status: 'COMPLETED',
                completedAt: new Date(),
            },
        });

        return { success: true };
    }

    async rejectPayout(payoutId: string, reason: string) {
        const payout = await this.prisma.payout.findUnique({
            where: { id: payoutId },
        });

        if (!payout) {
            throw new NotFoundException('Payout not found');
        }

        // Return funds to creator balance
        await this.prisma.$transaction([
            this.prisma.payout.update({
                where: { id: payoutId },
                data: { status: 'FAILED' },
            }),
            this.prisma.creatorProfile.update({
                where: { id: payout.creatorId },
                data: { balance: { increment: payout.amount } },
            }),
        ]);

        return { success: true };
    }

    async getDashboardStats() {
        const now = new Date();
        const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
        const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);

        const [
            totalUsers,
            totalCreators,
            newUsersThisMonth,
            totalRevenue,
            revenueThisMonth,
            pendingReports,
            pendingPayouts,
        ] = await Promise.all([
            this.prisma.user.count(),
            this.prisma.user.count({ where: { role: 'CREATOR' } }),
            this.prisma.user.count({ where: { createdAt: { gte: startOfMonth } } }),
            this.prisma.payment.aggregate({
                where: { status: 'COMPLETED' },
                _sum: { platformFee: true },
            }),
            this.prisma.payment.aggregate({
                where: { status: 'COMPLETED', createdAt: { gte: startOfMonth } },
                _sum: { platformFee: true },
            }),
            this.prisma.report.count({ where: { status: 'PENDING' } }),
            this.prisma.payout.count({ where: { status: 'PENDING' } }),
        ]);

        return {
            totalUsers,
            totalCreators,
            newUsersThisMonth,
            totalRevenue: totalRevenue._sum.platformFee || 0,
            revenueThisMonth: revenueThisMonth._sum.platformFee || 0,
            pendingReports,
            pendingPayouts,
        };
    }
}
