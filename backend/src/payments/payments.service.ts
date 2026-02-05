import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { SendTipDto, UnlockPostDto, RequestPayoutDto } from './dto/payment.dto';

@Injectable()
export class PaymentsService {
    constructor(private prisma: PrismaService) { }

    async sendTip(userId: string, dto: SendTipDto) {
        const creator = await this.prisma.creatorProfile.findUnique({
            where: { id: dto.creatorId },
        });

        if (!creator) {
            throw new NotFoundException('Creator not found');
        }

        if (creator.userId === userId) {
            throw new BadRequestException('You cannot tip yourself');
        }

        const platformFee = dto.amount * 0.2;
        const creatorAmount = dto.amount - platformFee;

        const payment = await this.prisma.payment.create({
            data: {
                userId,
                creatorId: dto.creatorId,
                type: 'TIP',
                amount: dto.amount,
                platformFee,
                creatorAmount,
                status: 'COMPLETED',
                metadata: { message: dto.message },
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

        return payment;
    }

    async unlockPost(userId: string, dto: UnlockPostDto) {
        const post = await this.prisma.post.findUnique({
            where: { id: dto.postId },
            include: { creator: true },
        });

        if (!post) {
            throw new NotFoundException('Post not found');
        }

        if (!post.ppvPrice || post.ppvPrice <= 0) {
            throw new BadRequestException('This post is not pay-per-view');
        }

        // Check if already unlocked
        const existing = await this.prisma.postUnlock.findUnique({
            where: { postId_userId: { postId: dto.postId, userId } },
        });

        if (existing) {
            throw new BadRequestException('You have already unlocked this post');
        }

        const platformFee = Number(post.ppvPrice) * 0.2;
        const creatorAmount = Number(post.ppvPrice) - platformFee;

        // Create payment and unlock in transaction
        const [payment] = await this.prisma.$transaction([
            this.prisma.payment.create({
                data: {
                    userId,
                    creatorId: post.creatorId,
                    type: 'PPV',
                    amount: post.ppvPrice,
                    platformFee,
                    creatorAmount,
                    status: 'COMPLETED',
                },
            }),
            this.prisma.creatorProfile.update({
                where: { id: post.creatorId },
                data: {
                    balance: { increment: creatorAmount },
                    totalEarnings: { increment: creatorAmount },
                },
            }),
        ]);

        await this.prisma.postUnlock.create({
            data: {
                postId: dto.postId,
                userId,
                paymentId: payment.id,
            },
        });

        return { success: true, payment };
    }

    async requestPayout(userId: string, dto: RequestPayoutDto) {
        const creator = await this.prisma.creatorProfile.findUnique({
            where: { userId },
        });

        if (!creator) {
            throw new NotFoundException('Creator profile not found');
        }

        if (Number(creator.balance) < dto.amount) {
            throw new BadRequestException('Insufficient balance');
        }

        // Check for pending payouts
        const pendingPayout = await this.prisma.payout.findFirst({
            where: { creatorId: creator.id, status: { in: ['PENDING', 'PROCESSING'] } },
        });

        if (pendingPayout) {
            throw new BadRequestException('You already have a pending payout request');
        }

        const payout = await this.prisma.payout.create({
            data: {
                creatorId: creator.id,
                amount: dto.amount,
                status: 'PENDING',
            },
        });

        // Deduct from balance
        await this.prisma.creatorProfile.update({
            where: { id: creator.id },
            data: { balance: { decrement: dto.amount } },
        });

        return payout;
    }

    async getPayoutHistory(userId: string, page = 1, limit = 20) {
        const creator = await this.prisma.creatorProfile.findUnique({
            where: { userId },
        });

        if (!creator) {
            throw new NotFoundException('Creator profile not found');
        }

        const skip = (page - 1) * limit;

        const [payouts, total] = await Promise.all([
            this.prisma.payout.findMany({
                where: { creatorId: creator.id },
                orderBy: { requestedAt: 'desc' },
                skip,
                take: limit,
            }),
            this.prisma.payout.count({ where: { creatorId: creator.id } }),
        ]);

        return {
            payouts,
            pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
        };
    }
}
