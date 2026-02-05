'use client';

import React, { useEffect, useState } from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { Post } from '@/types';
import api from '@/lib/api';
import Link from 'next/link';

export default function FeedPage() {
    const [posts, setPosts] = useState<Post[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [page, setPage] = useState(1);

    useEffect(() => {
        loadPosts();
    }, [page]);

    const loadPosts = async () => {
        try {
            const response = await api.getFeed(page) as any;
            setPosts(response.posts || []);
        } catch (error) {
            console.error('Failed to load feed:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleLike = async (postId: string) => {
        try {
            await api.likePost(postId);
            setPosts(posts.map(p =>
                p.id === postId ? { ...p, isLiked: !p.isLiked, likesCount: p.isLiked ? p.likesCount - 1 : p.likesCount + 1 } : p
            ));
        } catch (error) {
            console.error('Failed to like post:', error);
        }
    };

    return (
        <AppLayout>
            <div className="max-w-2xl mx-auto">
                <h1 className="text-2xl font-bold mb-6">Your Feed</h1>

                {isLoading ? (
                    <div className="space-y-4">
                        {[1, 2, 3].map(i => (
                            <div key={i} className="post-card p-6">
                                <div className="flex items-center gap-3 mb-4">
                                    <div className="skeleton w-12 h-12 rounded-full" />
                                    <div className="flex-1">
                                        <div className="skeleton h-4 w-32 mb-2" />
                                        <div className="skeleton h-3 w-24" />
                                    </div>
                                </div>
                                <div className="skeleton h-48 mb-4" />
                                <div className="skeleton h-4 w-full mb-2" />
                                <div className="skeleton h-4 w-3/4" />
                            </div>
                        ))}
                    </div>
                ) : posts.length === 0 ? (
                    <div className="text-center py-16">
                        <div className="text-6xl mb-4">📭</div>
                        <h2 className="text-xl font-bold mb-2">Your feed is empty</h2>
                        <p className="text-[var(--foreground-secondary)] mb-6">
                            Subscribe to creators to see their posts here
                        </p>
                        <Link href="/explore" className="btn-primary">
                            Discover Creators
                        </Link>
                    </div>
                ) : (
                    <div className="space-y-6">
                        {posts.map(post => (
                            <div key={post.id} className="post-card animate-fade-in">
                                {/* Post Header */}
                                <div className="p-4 flex items-center gap-3">
                                    <Link href={`/profile/${post.creator.user.username}`}>
                                        <div className="w-12 h-12 rounded-full bg-gradient-to-r from-purple-500 to-pink-500 flex items-center justify-center text-white font-bold">
                                            {post.creator.user.displayName?.[0] || 'C'}
                                        </div>
                                    </Link>
                                    <div>
                                        <Link href={`/profile/${post.creator.user.username}`} className="font-semibold hover:underline">
                                            {post.creator.user.displayName}
                                        </Link>
                                        <p className="text-sm text-[var(--foreground-muted)]">
                                            @{post.creator.user.username} · {new Date(post.publishedAt).toLocaleDateString()}
                                        </p>
                                    </div>
                                </div>

                                {/* Post Content */}
                                {post.content && (
                                    <p className="px-4 pb-3">{post.content}</p>
                                )}

                                {/* Post Media */}
                                {post.media.length > 0 && post.hasAccess ? (
                                    <div className="post-media">
                                        {post.media[0].type === 'IMAGE' ? (
                                            <img
                                                src={post.media[0].cdnUrl || '/placeholder.jpg'}
                                                alt=""
                                                className="w-full h-full object-cover"
                                            />
                                        ) : (
                                            <video
                                                src={post.media[0].cdnUrl}
                                                controls
                                                className="w-full h-full object-cover"
                                            />
                                        )}
                                    </div>
                                ) : post.media.length > 0 && (
                                    <div className="post-media">
                                        <div className="post-locked">
                                            <span className="text-4xl mb-2">🔒</span>
                                            <p className="font-medium">Subscribe to unlock</p>
                                        </div>
                                    </div>
                                )}

                                {/* Post Actions */}
                                <div className="p-4 flex items-center gap-6">
                                    <button
                                        onClick={() => handleLike(post.id)}
                                        className={`flex items-center gap-2 transition ${post.isLiked ? 'text-red-500' : 'text-[var(--foreground-secondary)] hover:text-red-500'}`}
                                    >
                                        <span>{post.isLiked ? '❤️' : '🤍'}</span>
                                        <span>{post.likesCount}</span>
                                    </button>
                                    <button className="flex items-center gap-2 text-[var(--foreground-secondary)] hover:text-[var(--foreground)]">
                                        <span>💬</span>
                                        <span>{post.commentsCount}</span>
                                    </button>
                                    <button className="flex items-center gap-2 text-[var(--foreground-secondary)] hover:text-[var(--primary)]">
                                        <span>💰</span>
                                        <span>Tip</span>
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </AppLayout>
    );
}
