import { Injectable, NotFoundException, ConflictException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateSubscriptionDto } from './dto/subscription.dto';

@Injectable()
export class SubscriptionsService {
    constructor(private prisma: PrismaService) { }

    async subscribe(userId: string, dto: CreateSubscriptionDto) {
        // Check if already subscribed
        const existing = await this.prisma.subscription.findUnique({
            where: {
                fanId_creatorId: { fanId: userId, creatorId: dto.creatorId },
            },
        });

        if (existing && ['ACTIVE', 'TRIAL'].includes(existing.status)) {
            throw new ConflictException('You are already subscribed to this creator');
        }

        // Get tier
        const tier = await this.prisma.subscriptionTier.findUnique({
            where: { id: dto.tierId },
            include: { creator: true },
        });

        if (!tier || tier.creatorId !== dto.creatorId) {
            throw new NotFoundException('Subscription tier not found');
        }

        // Don't allow subscribing to yourself
        const creator = await this.prisma.creatorProfile.findUnique({
            where: { id: dto.creatorId },
        });

        if (creator?.userId === userId) {
            throw new BadRequestException('You cannot subscribe to yourself');
        }

        const now = new Date();
        const periodEnd = new Date(now);
        periodEnd.setMonth(periodEnd.getMonth() + 1);

        // Handle free tier or trial
        const isTrial = tier.trialDays > 0 && !existing;
        const trialEnd = new Date(now);
        trialEnd.setDate(trialEnd.getDate() + tier.trialDays);

        // Create or update subscription
        const subscription = existing
            ? await this.prisma.subscription.update({
                where: { id: existing.id },
                data: {
                    tierId: dto.tierId,
                    status: tier.isFree ? 'ACTIVE' : isTrial ? 'TRIAL' : 'ACTIVE',
                    currentPeriodStart: now,
                    currentPeriodEnd: isTrial ? trialEnd : periodEnd,
                    autoRenew: !tier.isFree,
                    cancelledAt: null,
                },
                include: {
                    tier: true,
                    creator: {
                        include: {
                            user: {
                                select: { username: true, displayName: true, avatarUrl: true },
                            },
                        },
                    },
                },
            })
            : await this.prisma.subscription.create({
                data: {
                    fanId: userId,
                    creatorId: dto.creatorId,
                    tierId: dto.tierId,
                    status: tier.isFree ? 'ACTIVE' : isTrial ? 'TRIAL' : 'ACTIVE',
                    currentPeriodStart: now,
                    currentPeriodEnd: isTrial ? trialEnd : periodEnd,
                    autoRenew: !tier.isFree,
                },
                include: {
                    tier: true,
                    creator: {
                        include: {
                            user: {
                                select: { username: true, displayName: true, avatarUrl: true },
                            },
                        },
                    },
                },
            });

        // Update subscriber count
        await this.prisma.creatorProfile.update({
            where: { id: dto.creatorId },
            data: { subscriberCount: { increment: existing ? 0 : 1 } },
        });

        // Create payment record for paid subscriptions
        if (!tier.isFree && !isTrial) {
            const platformFee = Number(tier.priceMonthly) * 0.2;
            const creatorAmount = Number(tier.priceMonthly) - platformFee;

            await this.prisma.payment.create({
                data: {
                    userId,
                    creatorId: dto.creatorId,
                    type: 'SUBSCRIPTION',
                    amount: tier.priceMonthly,
                    platformFee,
                    creatorAmount,
                    status: 'COMPLETED',
                },
            });

            // Update creator balance
            await this.prisma.creatorProfile.update({
                where: { id: dto.creatorId },
                data: {
                    balance: { increment: creatorAmount },
                    totalEarnings: { increment: creatorAmount },
                },
            });
        }

        return subscription;
    }

    async cancelSubscription(userId: string, subscriptionId: string) {
        const subscription = await this.prisma.subscription.findFirst({
            where: { id: subscriptionId, fanId: userId },
        });

        if (!subscription) {
            throw new NotFoundException('Subscription not found');
        }

        const updated = await this.prisma.subscription.update({
            where: { id: subscriptionId },
            data: {
                autoRenew: false,
                cancelledAt: new Date(),
                // Status will change to CANCELLED when period ends
            },
        });

        return updated;
    }

    async getSubscription(userId: string, creatorId: string) {
        return this.prisma.subscription.findUnique({
            where: {
                fanId_creatorId: { fanId: userId, creatorId },
            },
            include: {
                tier: true,
            },
        });
    }

    async getUserSubscriptions(userId: string) {
        return this.prisma.subscription.findMany({
            where: {
                fanId: userId,
                status: { in: ['ACTIVE', 'TRIAL'] },
            },
            include: {
                tier: true,
                creator: {
                    include: {
                        user: {
                            select: { username: true, displayName: true, avatarUrl: true },
                        },
                    },
                },
            },
            orderBy: { createdAt: 'desc' },
        });
    }

    async getCreatorSubscribers(userId: string, page = 1, limit = 20) {
        const creator = await this.prisma.creatorProfile.findUnique({
            where: { userId },
        });

        if (!creator) {
            throw new NotFoundException('Creator profile not found');
        }

        const skip = (page - 1) * limit;

        const [subscribers, total] = await Promise.all([
            this.prisma.subscription.findMany({
                where: {
                    creatorId: creator.id,
                    status: { in: ['ACTIVE', 'TRIAL'] },
                },
                skip,
                take: limit,
                include: {
                    fan: {
                        select: { id: true, username: true, displayName: true, avatarUrl: true },
                    },
                    tier: true,
                },
                orderBy: { createdAt: 'desc' },
            }),
            this.prisma.subscription.count({
                where: { creatorId: creator.id, status: { in: ['ACTIVE', 'TRIAL'] } },
            }),
        ]);

        return {
            subscribers,
            pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
        };
    }
}
