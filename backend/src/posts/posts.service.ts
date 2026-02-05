import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreatePostDto, UpdatePostDto } from './dto/post.dto';

@Injectable()
export class PostsService {
    constructor(private prisma: PrismaService) { }

    async createPost(userId: string, dto: CreatePostDto) {
        const creator = await this.prisma.creatorProfile.findUnique({
            where: { userId },
        });

        if (!creator) {
            throw new ForbiddenException('You must be a creator to create posts');
        }

        const post = await this.prisma.post.create({
            data: {
                creatorId: creator.id,
                content: dto.content,
                visibility: dto.visibility || 'SUBSCRIBERS',
                requiredTierId: dto.requiredTierId,
                ppvPrice: dto.ppvPrice,
                isPinned: dto.isPinned || false,
                scheduledAt: dto.scheduledAt ? new Date(dto.scheduledAt) : null,
                publishedAt: dto.scheduledAt ? null : new Date(),
            },
            include: {
                media: true,
                creator: {
                    include: {
                        user: {
                            select: { username: true, displayName: true, avatarUrl: true },
                        },
                    },
                },
            },
        });

        // Link media files if provided
        if (dto.mediaIds?.length) {
            await this.prisma.media.updateMany({
                where: { id: { in: dto.mediaIds }, creatorId: creator.id },
                data: { postId: post.id },
            });
        }

        return this.getPost(post.id, userId);
    }

    async getPost(postId: string, viewerId?: string) {
        const post = await this.prisma.post.findUnique({
            where: { id: postId },
            include: {
                media: true,
                creator: {
                    include: {
                        user: {
                            select: { id: true, username: true, displayName: true, avatarUrl: true },
                        },
                    },
                },
                requiredTier: true,
                _count: {
                    select: { likes: true, comments: true },
                },
            },
        });

        if (!post) {
            throw new NotFoundException('Post not found');
        }

        // Check access
        let hasAccess = post.visibility === 'PUBLIC';
        let isUnlocked = false;
        let isLiked = false;

        if (viewerId) {
            // Check if viewer is the creator
            if (post.creator.user.id === viewerId) {
                hasAccess = true;
            } else if (!hasAccess) {
                // Check subscription
                const subscription = await this.prisma.subscription.findUnique({
                    where: {
                        fanId_creatorId: { fanId: viewerId, creatorId: post.creatorId },
                    },
                });

                if (subscription && ['ACTIVE', 'TRIAL'].includes(subscription.status)) {
                    if (post.visibility === 'SUBSCRIBERS') {
                        hasAccess = true;
                    } else if (post.visibility === 'TIER_SPECIFIC' && post.requiredTierId) {
                        // Check tier level
                        hasAccess = subscription.tierId === post.requiredTierId;
                    }
                }
            }

            // Check PPV unlock
            if (post.ppvPrice && post.ppvPrice > 0) {
                const unlock = await this.prisma.postUnlock.findUnique({
                    where: { postId_userId: { postId, userId: viewerId } },
                });
                isUnlocked = !!unlock;
            }

            // Check if liked
            const like = await this.prisma.postLike.findUnique({
                where: { postId_userId: { postId, userId: viewerId } },
            });
            isLiked = !!like;
        }

        // Hide media if no access and PPV not unlocked
        const shouldHideMedia = !hasAccess || (post.ppvPrice && !isUnlocked);

        return {
            ...post,
            media: shouldHideMedia ? [] : post.media,
            hasAccess,
            isUnlocked,
            isLiked,
            likesCount: post._count.likes,
            commentsCount: post._count.comments,
        };
    }

    async getCreatorPosts(creatorId: string, viewerId?: string, page = 1, limit = 20) {
        const skip = (page - 1) * limit;

        const posts = await this.prisma.post.findMany({
            where: {
                creatorId,
                publishedAt: { not: null, lte: new Date() },
            },
            orderBy: [{ isPinned: 'desc' }, { publishedAt: 'desc' }],
            skip,
            take: limit,
            include: {
                media: true,
                creator: {
                    include: {
                        user: {
                            select: { id: true, username: true, displayName: true, avatarUrl: true },
                        },
                    },
                },
                _count: { select: { likes: true, comments: true } },
            },
        });

        // Check access for each post
        const postsWithAccess = await Promise.all(
            posts.map(async (post) => {
                let hasAccess = post.visibility === 'PUBLIC';

                if (viewerId && post.creator.user.id === viewerId) {
                    hasAccess = true;
                } else if (viewerId && !hasAccess) {
                    const subscription = await this.prisma.subscription.findUnique({
                        where: { fanId_creatorId: { fanId: viewerId, creatorId: post.creatorId } },
                    });

                    if (subscription && ['ACTIVE', 'TRIAL'].includes(subscription.status)) {
                        hasAccess = post.visibility === 'SUBSCRIBERS';
                    }
                }

                return {
                    ...post,
                    media: hasAccess ? post.media : [],
                    hasAccess,
                    likesCount: post._count.likes,
                    commentsCount: post._count.comments,
                };
            }),
        );

        const total = await this.prisma.post.count({
            where: { creatorId, publishedAt: { not: null, lte: new Date() } },
        });

        return {
            posts: postsWithAccess,
            pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
        };
    }

    async getFeed(userId: string, page = 1, limit = 20) {
        const skip = (page - 1) * limit;

        // Get user's active subscriptions
        const subscriptions = await this.prisma.subscription.findMany({
            where: { fanId: userId, status: { in: ['ACTIVE', 'TRIAL'] } },
            select: { creatorId: true, tierId: true },
        });

        const creatorIds = subscriptions.map((s) => s.creatorId);

        if (creatorIds.length === 0) {
            return { posts: [], pagination: { page, limit, total: 0, totalPages: 0 } };
        }

        const posts = await this.prisma.post.findMany({
            where: {
                creatorId: { in: creatorIds },
                publishedAt: { not: null, lte: new Date() },
                visibility: { in: ['PUBLIC', 'SUBSCRIBERS'] },
            },
            orderBy: { publishedAt: 'desc' },
            skip,
            take: limit,
            include: {
                media: true,
                creator: {
                    include: {
                        user: {
                            select: { username: true, displayName: true, avatarUrl: true },
                        },
                    },
                },
                _count: { select: { likes: true, comments: true } },
            },
        });

        const total = await this.prisma.post.count({
            where: {
                creatorId: { in: creatorIds },
                publishedAt: { not: null, lte: new Date() },
                visibility: { in: ['PUBLIC', 'SUBSCRIBERS'] },
            },
        });

        return {
            posts: posts.map((p) => ({
                ...p,
                hasAccess: true,
                likesCount: p._count.likes,
                commentsCount: p._count.comments,
            })),
            pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
        };
    }

    async likePost(postId: string, userId: string) {
        const existing = await this.prisma.postLike.findUnique({
            where: { postId_userId: { postId, userId } },
        });

        if (existing) {
            await this.prisma.postLike.delete({ where: { id: existing.id } });
            await this.prisma.post.update({
                where: { id: postId },
                data: { likesCount: { decrement: 1 } },
            });
            return { liked: false };
        }

        await this.prisma.postLike.create({ data: { postId, userId } });
        await this.prisma.post.update({
            where: { id: postId },
            data: { likesCount: { increment: 1 } },
        });
        return { liked: true };
    }

    async deletePost(postId: string, userId: string) {
        const creator = await this.prisma.creatorProfile.findUnique({
            where: { userId },
        });

        if (!creator) {
            throw new ForbiddenException('You must be a creator');
        }

        const post = await this.prisma.post.findFirst({
            where: { id: postId, creatorId: creator.id },
        });

        if (!post) {
            throw new NotFoundException('Post not found');
        }

        await this.prisma.post.delete({ where: { id: postId } });
        return { deleted: true };
    }
}
