import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class NotificationsService {
    constructor(private prisma: PrismaService) { }

    async createNotification(userId: string, type: string, title: string, body: string, data?: Record<string, any>) {
        return this.prisma.notification.create({
            data: {
                userId,
                type,
                title,
                body,
                data: data || {},
            },
        });
    }

    async getNotifications(userId: string, page = 1, limit = 20) {
        const skip = (page - 1) * limit;

        const [notifications, total, unreadCount] = await Promise.all([
            this.prisma.notification.findMany({
                where: { userId },
                orderBy: { createdAt: 'desc' },
                skip,
                take: limit,
            }),
            this.prisma.notification.count({ where: { userId } }),
            this.prisma.notification.count({ where: { userId, isRead: false } }),
        ]);

        return {
            notifications,
            unreadCount,
            pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
        };
    }

    async markAsRead(userId: string, notificationId?: string) {
        if (notificationId) {
            await this.prisma.notification.updateMany({
                where: { id: notificationId, userId },
                data: { isRead: true },
            });
        } else {
            await this.prisma.notification.updateMany({
                where: { userId, isRead: false },
                data: { isRead: true },
            });
        }
        return { success: true };
    }

    // Notification triggers
    async notifyNewSubscriber(creatorUserId: string, fanUsername: string) {
        return this.createNotification(
            creatorUserId,
            'NEW_SUBSCRIBER',
            'New Subscriber!',
            `${fanUsername} just subscribed to you!`,
        );
    }

    async notifyNewTip(creatorUserId: string, fanUsername: string, amount: number) {
        return this.createNotification(
            creatorUserId,
            'NEW_TIP',
            'You received a tip!',
            `${fanUsername} tipped you $${amount}`,
        );
    }

    async notifyNewMessage(userId: string, senderUsername: string) {
        return this.createNotification(
            userId,
            'NEW_MESSAGE',
            'New Message',
            `${senderUsername} sent you a message`,
        );
    }

    async notifyNewPost(fanId: string, creatorUsername: string) {
        return this.createNotification(
            fanId,
            'NEW_POST',
            'New Post!',
            `${creatorUsername} just posted new content`,
        );
    }
}
