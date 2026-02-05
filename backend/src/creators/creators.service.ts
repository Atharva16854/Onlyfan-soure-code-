import { Injectable, NotFoundException, ConflictException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateCreatorProfileDto, UpdateCreatorProfileDto, CreateSubscriptionTierDto, UpdateSubscriptionTierDto } from './dto/creator.dto';

@Injectable()
export class CreatorsService {
    constructor(private prisma: PrismaService) { }

    async applyForCreator(userId: string, dto: CreateCreatorProfileDto) {
        // Check if user already has a creator profile
        const existing = await this.prisma.creatorProfile.findUnique({
            where: { userId },
        });

        if (existing) {
            throw new ConflictException('You already have a creator profile');
        }

        // Create creator profile and update user role
        const [creatorProfile] = await this.prisma.$transaction([
            this.prisma.creatorProfile.create({
                data: {
                    userId,
                    bio: dto.bio,
                    bannerUrl: dto.bannerUrl,
                },
                include: {
                    user: {
                        select: {
                            id: true,
                            username: true,
                            displayName: true,
                            avatarUrl: true,
                        },
                    },
                },
            }),
            this.prisma.user.update({
                where: { id: userId },
                data: { role: 'CREATOR' },
            }),
        ]);

        // Create a default free tier
        await this.prisma.subscriptionTier.create({
            data: {
                creatorId: creatorProfile.id,
                name: 'Free',
                priceMonthly: 0,
                isFree: true,
                benefits: ['Access to free posts'],
            },
        });

        return creatorProfile;
    }

    async getCreatorProfile(creatorId: string) {
        const creator = await this.prisma.creatorProfile.findUnique({
            where: { id: creatorId },
            include: {
                user: {
                    select: {
                        id: true,
                        username: true,
                        displayName: true,
                        avatarUrl: true,
                    },
                },
                subscriptionTiers: {
                    where: { isActive: true },
                    orderBy: { priceMonthly: 'asc' },
                },
                _count: {
                    select: {
                        posts: true,
                    },
                },
            },
        });

        if (!creator) {
            throw new NotFoundException('Creator not found');
        }

        return creator;
    }

    async getCreatorByUsername(username: string) {
        const user = await this.prisma.user.findUnique({
            where: { username },
            include: {
                creatorProfile: {
                    include: {
                        subscriptionTiers: {
                            where: { isActive: true },
                            orderBy: { priceMonthly: 'asc' },
                        },
                        _count: {
                            select: {
                                posts: true,
                                subscriptions: {
                                    where: { status: { in: ['ACTIVE', 'TRIAL'] } },
                                },
                            },
                        },
                    },
                },
            },
        });

        if (!user || !user.creatorProfile) {
            throw new NotFoundException('Creator not found');
        }

        return {
            id: user.creatorProfile.id,
            userId: user.id,
            username: user.username,
            displayName: user.displayName,
            avatarUrl: user.avatarUrl,
            bio: user.creatorProfile.bio,
            bannerUrl: user.creatorProfile.bannerUrl,
            isVerified: user.creatorProfile.isVerified,
            subscriberCount: user.creatorProfile.subscriberCount,
            postCount: user.creatorProfile._count.posts,
            subscriptionTiers: user.creatorProfile.subscriptionTiers,
        };
    }

    async updateCreatorProfile(userId: string, dto: UpdateCreatorProfileDto) {
        const creator = await this.prisma.creatorProfile.findUnique({
            where: { userId },
        });

        if (!creator) {
            throw new NotFoundException('Creator profile not found');
        }

        return this.prisma.creatorProfile.update({
            where: { id: creator.id },
            data: dto,
        });
    }

    async createSubscriptionTier(userId: string, dto: CreateSubscriptionTierDto) {
        const creator = await this.prisma.creatorProfile.findUnique({
            where: { userId },
        });

        if (!creator) {
            throw new ForbiddenException('You must be a creator to create subscription tiers');
        }

        return this.prisma.subscriptionTier.create({
            data: {
                creatorId: creator.id,
                name: dto.name,
                description: dto.description,
                priceMonthly: dto.priceMonthly,
                isFree: dto.isFree || dto.priceMonthly === 0,
                trialDays: dto.trialDays || 0,
                discountPercent: dto.discountPercent || 0,
                benefits: dto.benefits || [],
            },
        });
    }

    async updateSubscriptionTier(userId: string, tierId: string, dto: UpdateSubscriptionTierDto) {
        const creator = await this.prisma.creatorProfile.findUnique({
            where: { userId },
        });

        if (!creator) {
            throw new ForbiddenException('You must be a creator');
        }

        const tier = await this.prisma.subscriptionTier.findFirst({
            where: { id: tierId, creatorId: creator.id },
        });

        if (!tier) {
            throw new NotFoundException('Subscription tier not found');
        }

        return this.prisma.subscriptionTier.update({
            where: { id: tierId },
            data: dto,
        });
    }

    async getEarnings(userId: string) {
        const creator = await this.prisma.creatorProfile.findUnique({
            where: { userId },
        });

        if (!creator) {
            throw new ForbiddenException('You must be a creator');
        }

        const now = new Date();
        const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
        const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);

        const [currentMonthEarnings, lastMonthEarnings, pendingBalance, recentPayments] = await Promise.all([
            this.prisma.payment.aggregate({
                where: {
                    creatorId: creator.id,
                    status: 'COMPLETED',
                    createdAt: { gte: startOfMonth },
                },
                _sum: { creatorAmount: true },
            }),
            this.prisma.payment.aggregate({
                where: {
                    creatorId: creator.id,
                    status: 'COMPLETED',
                    createdAt: { gte: startOfLastMonth, lt: startOfMonth },
                },
                _sum: { creatorAmount: true },
            }),
            this.prisma.creatorProfile.findUnique({
                where: { id: creator.id },
                select: { balance: true, totalEarnings: true },
            }),
            this.prisma.payment.findMany({
                where: { creatorId: creator.id, status: 'COMPLETED' },
                orderBy: { createdAt: 'desc' },
                take: 10,
                include: {
                    user: {
                        select: { username: true, displayName: true },
                    },
                },
            }),
        ]);

        return {
            currentMonthEarnings: currentMonthEarnings._sum.creatorAmount || 0,
            lastMonthEarnings: lastMonthEarnings._sum.creatorAmount || 0,
            pendingBalance: pendingBalance?.balance || 0,
            totalEarnings: pendingBalance?.totalEarnings || 0,
            subscriberCount: creator.subscriberCount,
            recentPayments,
        };
    }

    async searchCreators(query?: string, page = 1, limit = 20) {
        const skip = (page - 1) * limit;

        const where = query
            ? {
                role: 'CREATOR' as const,
                OR: [
                    { username: { contains: query, mode: 'insensitive' as const } },
                    { displayName: { contains: query, mode: 'insensitive' as const } },
                ],
            }
            : { role: 'CREATOR' as const };

        const [creators, total] = await Promise.all([
            this.prisma.user.findMany({
                where,
                skip,
                take: limit,
                include: {
                    creatorProfile: {
                        select: {
                            id: true,
                            bio: true,
                            isVerified: true,
                            subscriberCount: true,
                        },
                    },
                },
                orderBy: {
                    creatorProfile: { subscriberCount: 'desc' },
                },
            }),
            this.prisma.user.count({ where }),
        ]);

        return {
            creators: creators.map((u) => ({
                id: u.creatorProfile?.id,
                userId: u.id,
                username: u.username,
                displayName: u.displayName,
                avatarUrl: u.avatarUrl,
                bio: u.creatorProfile?.bio,
                isVerified: u.creatorProfile?.isVerified,
                subscriberCount: u.creatorProfile?.subscriberCount,
            })),
            pagination: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit),
            },
        };
    }
}
