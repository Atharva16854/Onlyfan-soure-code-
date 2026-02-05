import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { v4 as uuidv4 } from 'uuid';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class MediaService {
    constructor(
        private prisma: PrismaService,
        private configService: ConfigService,
    ) { }

    async initiateUpload(userId: string, type: 'IMAGE' | 'VIDEO', filename: string) {
        const creator = await this.prisma.creatorProfile.findUnique({
            where: { userId },
        });

        if (!creator) {
            throw new NotFoundException('Creator profile not found');
        }

        const storageKey = `creators/${creator.id}/${uuidv4()}-${filename}`;

        // Create media record
        const media = await this.prisma.media.create({
            data: {
                creatorId: creator.id,
                type,
                storageKey,
                processingStatus: 'PENDING',
            },
        });

        // In production, generate a presigned S3 upload URL
        // For now, return a mock URL
        const uploadUrl = `${this.configService.get('CDN_URL') || 'http://localhost:3001'}/upload/${media.id}`;

        return {
            mediaId: media.id,
            uploadUrl,
            storageKey,
        };
    }

    async completeUpload(mediaId: string, cdnUrl: string, metadata?: Record<string, any>) {
        const media = await this.prisma.media.update({
            where: { id: mediaId },
            data: {
                cdnUrl,
                processingStatus: 'READY',
                metadata: metadata || {},
            },
        });

        return media;
    }

    async getSignedUrl(mediaId: string, userId: string) {
        const media = await this.prisma.media.findUnique({
            where: { id: mediaId },
            include: {
                post: true,
                creator: true,
            },
        });

        if (!media) {
            throw new NotFoundException('Media not found');
        }

        // Check access
        let hasAccess = false;

        // Creator always has access
        if (media.creator.userId === userId) {
            hasAccess = true;
        } else if (media.post) {
            // Check post visibility
            if (media.post.visibility === 'PUBLIC') {
                hasAccess = true;
            } else {
                // Check subscription
                const subscription = await this.prisma.subscription.findUnique({
                    where: {
                        fanId_creatorId: { fanId: userId, creatorId: media.creatorId },
                    },
                });

                if (subscription && ['ACTIVE', 'TRIAL'].includes(subscription.status)) {
                    hasAccess = true;
                }

                // Check PPV unlock
                if (media.post.ppvPrice && media.post.ppvPrice > 0) {
                    const unlock = await this.prisma.postUnlock.findUnique({
                        where: { postId_userId: { postId: media.post.id, userId } },
                    });
                    if (!unlock) {
                        hasAccess = false;
                    }
                }
            }
        }

        if (!hasAccess) {
            throw new NotFoundException('Access denied');
        }

        // In production, generate a signed URL with expiration
        // For now, return the CDN URL
        return {
            url: media.cdnUrl,
            expiresAt: new Date(Date.now() + 60 * 60 * 1000), // 1 hour
        };
    }

    async deleteMedia(mediaId: string, userId: string) {
        const creator = await this.prisma.creatorProfile.findUnique({
            where: { userId },
        });

        if (!creator) {
            throw new NotFoundException('Creator profile not found');
        }

        const media = await this.prisma.media.findFirst({
            where: { id: mediaId, creatorId: creator.id },
        });

        if (!media) {
            throw new NotFoundException('Media not found');
        }

        // In production, also delete from S3
        await this.prisma.media.delete({ where: { id: mediaId } });

        return { deleted: true };
    }
}
