import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { UpdateUserDto } from './dto/update-user.dto';

@Injectable()
export class UsersService {
    constructor(private prisma: PrismaService) { }

    async findById(id: string) {
        const user = await this.prisma.user.findUnique({
            where: { id },
            select: {
                id: true,
                email: true,
                username: true,
                displayName: true,
                avatarUrl: true,
                role: true,
                emailVerified: true,
                createdAt: true,
                creatorProfile: {
                    select: {
                        id: true,
                        bio: true,
                        bannerUrl: true,
                        isVerified: true,
                        subscriberCount: true,
                    },
                },
            },
        });

        if (!user) {
            throw new NotFoundException('User not found');
        }

        return user;
    }

    async findByUsername(username: string) {
        const user = await this.prisma.user.findUnique({
            where: { username },
            select: {
                id: true,
                username: true,
                displayName: true,
                avatarUrl: true,
                role: true,
                createdAt: true,
                creatorProfile: {
                    select: {
                        id: true,
                        bio: true,
                        bannerUrl: true,
                        isVerified: true,
                        subscriberCount: true,
                        subscriptionTiers: {
                            where: { isActive: true },
                            select: {
                                id: true,
                                name: true,
                                priceMonthly: true,
                                isFree: true,
                                trialDays: true,
                                benefits: true,
                            },
                        },
                    },
                },
            },
        });

        if (!user) {
            throw new NotFoundException('User not found');
        }

        return user;
    }

    async updateProfile(userId: string, dto: UpdateUserDto) {
        const user = await this.prisma.user.update({
            where: { id: userId },
            data: {
                displayName: dto.displayName,
                avatarUrl: dto.avatarUrl,
                settings: dto.settings,
            },
            select: {
                id: true,
                email: true,
                username: true,
                displayName: true,
                avatarUrl: true,
                role: true,
                settings: true,
            },
        });

        return user;
    }

    async getSubscriptions(userId: string) {
        return this.prisma.subscription.findMany({
            where: {
                fanId: userId,
                status: { in: ['ACTIVE', 'TRIAL'] },
            },
            include: {
                creator: {
                    include: {
                        user: {
                            select: {
                                username: true,
                                displayName: true,
                                avatarUrl: true,
                            },
                        },
                    },
                },
                tier: true,
            },
        });
    }

    async getPaymentHistory(userId: string, page = 1, limit = 20) {
        const skip = (page - 1) * limit;

        const [payments, total] = await Promise.all([
            this.prisma.payment.findMany({
                where: { userId },
                orderBy: { createdAt: 'desc' },
                skip,
                take: limit,
                include: {
                    creator: {
                        include: {
                            user: {
                                select: {
                                    username: true,
                                    displayName: true,
                                },
                            },
                        },
                    },
                },
            }),
            this.prisma.payment.count({ where: { userId } }),
        ]);

        return {
            payments,
            pagination: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit),
            },
        };
    }
}
