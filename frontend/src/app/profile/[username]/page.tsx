'use client';

import React, { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { AppLayout } from '@/components/layout/AppLayout';
import { useAuth } from '@/context/AuthContext';
import api from '@/lib/api';
import Link from 'next/link';

interface CreatorData {
    id: string;
    userId: string;
    username: string;
    displayName: string;
    avatarUrl?: string;
    bio?: string;
    bannerUrl?: string;
    isVerified: boolean;
    subscriberCount: number;
    postCount: number;
    subscriptionTiers: {
        id: string;
        name: string;
        priceMonthly: number;
        isFree: boolean;
        trialDays: number;
        benefits: string[];
    }[];
}

export default function ProfilePage() {
    const params = useParams();
    const username = params.username as string;
    const { user } = useAuth();
    const [creator, setCreator] = useState<CreatorData | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isSubscribed, setIsSubscribed] = useState(false);
    const [activeTab, setActiveTab] = useState<'posts' | 'about'>('posts');

    const isOwnProfile = user?.username === username;

    useEffect(() => {
        loadCreator();
    }, [username]);

    const loadCreator = async () => {
        try {
            const data = await api.getCreatorByUsername(username) as CreatorData;
            setCreator(data);

            // Check subscription status
            if (user && !isOwnProfile) {
                try {
                    const sub = await api.checkSubscription(data.id);
                    setIsSubscribed(!!sub);
                } catch {
                    setIsSubscribed(false);
                }
            }
        } catch (error) {
            console.error('Failed to load creator:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleSubscribe = async (tierId: string) => {
        if (!creator) return;
        try {
            await api.subscribe(creator.id, tierId);
            setIsSubscribed(true);
            loadCreator();
        } catch (error) {
            console.error('Failed to subscribe:', error);
        }
    };

    if (isLoading) {
        return (
            <AppLayout requireAuth={false}>
                <div className="max-w-4xl mx-auto">
                    <div className="skeleton h-48 mb-20" />
                    <div className="flex flex-col items-center -mt-16">
                        <div className="skeleton w-32 h-32 rounded-full mb-4" />
                        <div className="skeleton h-6 w-48 mb-2" />
                        <div className="skeleton h-4 w-32" />
                    </div>
                </div>
            </AppLayout>
        );
    }

    if (!creator) {
        return (
            <AppLayout requireAuth={false}>
                <div className="text-center py-20">
                    <div className="text-6xl mb-4">😕</div>
                    <h1 className="text-2xl font-bold mb-2">Creator not found</h1>
                    <p className="text-[var(--foreground-secondary)]">
                        The creator you're looking for doesn't exist
                    </p>
                </div>
            </AppLayout>
        );
    }

    return (
        <AppLayout requireAuth={false}>
            <div className="max-w-4xl mx-auto">
                {/* Banner */}
                <div
                    className="creator-banner rounded-lg"
                    style={{
                        background: creator.bannerUrl
                            ? `url(${creator.bannerUrl}) center/cover`
                            : 'var(--gradient-primary)'
                    }}
                >
                    <div className="creator-avatar-wrapper">
                        <div className="w-32 h-32 rounded-full border-4 border-[var(--background)] bg-gradient-to-r from-purple-500 to-pink-500 flex items-center justify-center text-4xl text-white font-bold">
                            {creator.displayName?.[0] || creator.username[0]}
                        </div>
                    </div>
                </div>

                {/* Profile Info */}
                <div className="pt-20 px-4">
                    <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                        <div>
                            <div className="flex items-center gap-2 mb-1">
                                <h1 className="text-2xl font-bold">{creator.displayName || creator.username}</h1>
                                {creator.isVerified && (
                                    <span className="verified-badge">✓</span>
                                )}
                            </div>
                            <p className="text-[var(--foreground-muted)] mb-4">@{creator.username}</p>
                            <p className="text-[var(--foreground-secondary)] max-w-xl mb-4">
                                {creator.bio || 'No bio yet'}
                            </p>
                            <div className="flex gap-6 text-sm">
                                <div>
                                    <span className="font-bold">{creator.postCount}</span>
                                    <span className="text-[var(--foreground-muted)] ml-1">posts</span>
                                </div>
                                <div>
                                    <span className="font-bold">{creator.subscriberCount}</span>
                                    <span className="text-[var(--foreground-muted)] ml-1">subscribers</span>
                                </div>
                            </div>
                        </div>

                        <div className="flex gap-2">
                            {isOwnProfile ? (
                                <Link href="/settings" className="btn-secondary">
                                    Edit Profile
                                </Link>
                            ) : isSubscribed ? (
                                <button className="btn-secondary">
                                    Subscribed ✓
                                </button>
                            ) : (
                                <button
                                    onClick={() => creator.subscriptionTiers[0] && handleSubscribe(creator.subscriptionTiers[0].id)}
                                    className="btn-primary"
                                >
                                    Subscribe
                                </button>
                            )}
                            <button className="btn-secondary">
                                💬 Message
                            </button>
                        </div>
                    </div>
                </div>

                {/* Tabs */}
                <div className="flex gap-8 border-b border-[var(--glass-border)] mt-8 px-4">
                    <button
                        onClick={() => setActiveTab('posts')}
                        className={`pb-4 font-medium transition ${activeTab === 'posts'
                                ? 'text-[var(--primary)] border-b-2 border-[var(--primary)]'
                                : 'text-[var(--foreground-secondary)] hover:text-[var(--foreground)]'
                            }`}
                    >
                        Posts
                    </button>
                    <button
                        onClick={() => setActiveTab('about')}
                        className={`pb-4 font-medium transition ${activeTab === 'about'
                                ? 'text-[var(--primary)] border-b-2 border-[var(--primary)]'
                                : 'text-[var(--foreground-secondary)] hover:text-[var(--foreground)]'
                            }`}
                    >
                        Subscription Tiers
                    </button>
                </div>

                {/* Content */}
                <div className="py-6 px-4">
                    {activeTab === 'posts' ? (
                        <div className="text-center py-12 text-[var(--foreground-secondary)]">
                            {isSubscribed || isOwnProfile ? (
                                <p>No posts yet</p>
                            ) : (
                                <div>
                                    <span className="text-4xl block mb-4">🔒</span>
                                    <p>Subscribe to see posts from this creator</p>
                                </div>
                            )}
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {creator.subscriptionTiers.map(tier => (
                                <div key={tier.id} className="tier-card">
                                    <div className="flex items-center justify-between mb-4">
                                        <h3 className="font-bold text-lg">{tier.name}</h3>
                                        <span className="text-xl font-bold gradient-text">
                                            {tier.isFree ? 'Free' : `$${tier.priceMonthly}/mo`}
                                        </span>
                                    </div>
                                    {tier.trialDays > 0 && (
                                        <p className="text-sm text-[var(--primary)] mb-3">
                                            {tier.trialDays} day free trial
                                        </p>
                                    )}
                                    <ul className="space-y-2 mb-4">
                                        {(tier.benefits as string[]).map((benefit, i) => (
                                            <li key={i} className="flex items-center gap-2 text-sm text-[var(--foreground-secondary)]">
                                                <span className="text-[var(--success)]">✓</span>
                                                {benefit}
                                            </li>
                                        ))}
                                    </ul>
                                    <button
                                        onClick={() => handleSubscribe(tier.id)}
                                        disabled={isSubscribed || isOwnProfile}
                                        className={isSubscribed ? 'btn-secondary w-full' : 'btn-primary w-full'}
                                    >
                                        {isSubscribed ? 'Current Plan' : tier.isFree ? 'Subscribe Free' : 'Subscribe'}
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </AppLayout>
    );
}
