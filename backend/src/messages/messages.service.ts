import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { SendMessageDto } from './dto/message.dto';

@Injectable()
export class MessagesService {
    constructor(private prisma: PrismaService) { }

    async sendMessage(senderId: string, dto: SendMessageDto) {
        // Check recipient exists
        const recipient = await this.prisma.user.findUnique({
            where: { id: dto.recipientId },
        });

        if (!recipient) {
            throw new NotFoundException('Recipient not found');
        }

        // Get or create conversation
        const [p1, p2] = [senderId, dto.recipientId].sort();
        let conversation = await this.prisma.conversation.findUnique({
            where: { participant1_participant2: { participant1: p1, participant2: p2 } },
        });

        if (!conversation) {
            conversation = await this.prisma.conversation.create({
                data: { participant1: p1, participant2: p2 },
            });
        }

        // Handle tip if included
        if (dto.tipAmount && dto.tipAmount > 0) {
            const creatorProfile = await this.prisma.creatorProfile.findUnique({
                where: { userId: dto.recipientId },
            });

            if (creatorProfile) {
                const platformFee = dto.tipAmount * 0.2;
                const creatorAmount = dto.tipAmount - platformFee;

                await this.prisma.payment.create({
                    data: {
                        userId: senderId,
                        creatorId: creatorProfile.id,
                        type: 'TIP',
                        amount: dto.tipAmount,
                        platformFee,
                        creatorAmount,
                        status: 'COMPLETED',
                        metadata: { source: 'message' },
                    },
                });

                await this.prisma.creatorProfile.update({
                    where: { id: creatorProfile.id },
                    data: {
                        balance: { increment: creatorAmount },
                        totalEarnings: { increment: creatorAmount },
                    },
                });
            }
        }

        // Create message
        const message = await this.prisma.message.create({
            data: {
                conversationId: conversation.id,
                senderId,
                recipientId: dto.recipientId,
                content: dto.content,
                tipAmount: dto.tipAmount,
            },
            include: {
                sender: {
                    select: { id: true, username: true, displayName: true, avatarUrl: true },
                },
            },
        });

        // Update conversation
        await this.prisma.conversation.update({
            where: { id: conversation.id },
            data: {
                lastMessage: dto.content.substring(0, 100),
                lastMessageAt: new Date(),
            },
        });

        return message;
    }

    async getConversations(userId: string) {
        const conversations = await this.prisma.conversation.findMany({
            where: {
                OR: [{ participant1: userId }, { participant2: userId }],
            },
            orderBy: { lastMessageAt: 'desc' },
        });

        // Get participant info for each conversation
        const result = await Promise.all(
            conversations.map(async (conv) => {
                const otherUserId = conv.participant1 === userId ? conv.participant2 : conv.participant1;
                const otherUser = await this.prisma.user.findUnique({
                    where: { id: otherUserId },
                    select: { id: true, username: true, displayName: true, avatarUrl: true },
                });

                const unreadCount = await this.prisma.message.count({
                    where: { conversationId: conv.id, recipientId: userId, isRead: false },
                });

                return {
                    id: conv.id,
                    otherUser,
                    lastMessage: conv.lastMessage,
                    lastMessageAt: conv.lastMessageAt,
                    unreadCount,
                };
            }),
        );

        return result;
    }

    async getMessages(userId: string, conversationId: string, page = 1, limit = 50) {
        // Verify user is part of conversation
        const conversation = await this.prisma.conversation.findUnique({
            where: { id: conversationId },
        });

        if (!conversation) {
            throw new NotFoundException('Conversation not found');
        }

        if (conversation.participant1 !== userId && conversation.participant2 !== userId) {
            throw new ForbiddenException('Access denied');
        }

        const skip = (page - 1) * limit;

        const [messages, total] = await Promise.all([
            this.prisma.message.findMany({
                where: { conversationId },
                orderBy: { createdAt: 'desc' },
                skip,
                take: limit,
                include: {
                    sender: {
                        select: { id: true, username: true, displayName: true, avatarUrl: true },
                    },
                },
            }),
            this.prisma.message.count({ where: { conversationId } }),
        ]);

        // Mark messages as read
        await this.prisma.message.updateMany({
            where: { conversationId, recipientId: userId, isRead: false },
            data: { isRead: true },
        });

        return {
            messages: messages.reverse(),
            pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
        };
    }
}
