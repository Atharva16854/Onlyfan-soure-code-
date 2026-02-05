'use client';

import React, { useEffect, useState } from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { useAuth } from '@/context/AuthContext';
import { CreatorEarnings } from '@/types';
import api from '@/lib/api';
import Link from 'next/link';

export default function DashboardPage() {
    const { user } = useAuth();
    const [earnings, setEarnings] = useState<CreatorEarnings | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        loadEarnings();
    }, []);

    const loadEarnings = async () => {
        try {
            const data = await api.getCreatorEarnings() as CreatorEarnings;
            setEarnings(data);
        } catch (error) {
            console.error('Failed to load earnings:', error);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <AppLayout requireAuth requireCreator>
            <div className="max-w-6xl mx-auto">
                <div className="flex items-center justify-between mb-8">
                    <div>
                        <h1 className="text-2xl font-bold">Creator Dashboard</h1>
                        <p className="text-[var(--foreground-secondary)]">
                            Welcome back, {user?.displayName || user?.username}!
                        </p>
                    </div>
                    <Link href="/posts/create" className="btn-primary">
                        + New Post
                    </Link>
                </div>

                {isLoading ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                        {[1, 2, 3, 4].map(i => (
                            <div key={i} className="stats-card">
                                <div className="skeleton h-4 w-24 mb-2" />
                                <div className="skeleton h-8 w-32" />
                            </div>
                        ))}
                    </div>
                ) : earnings && (
                    <>
                        {/* Stats Cards */}
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                            <div className="stats-card">
                                <p className="text-sm text-[var(--foreground-secondary)] mb-1">This Month</p>
                                <p className="stats-value">${Number(earnings.currentMonthEarnings).toFixed(2)}</p>
                            </div>
                            <div className="stats-card">
                                <p className="text-sm text-[var(--foreground-secondary)] mb-1">Last Month</p>
                                <p className="stats-value">${Number(earnings.lastMonthEarnings).toFixed(2)}</p>
                            </div>
                            <div className="stats-card">
                                <p className="text-sm text-[var(--foreground-secondary)] mb-1">Available Balance</p>
                                <p className="stats-value">${Number(earnings.pendingBalance).toFixed(2)}</p>
                            </div>
                            <div className="stats-card">
                                <p className="text-sm text-[var(--foreground-secondary)] mb-1">Subscribers</p>
                                <p className="stats-value">{earnings.subscriberCount}</p>
                            </div>
                        </div>

                        {/* Quick Actions */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                            <Link href="/posts/create" className="glass-card p-6 card-hover flex items-center gap-4">
                                <div className="text-3xl">📝</div>
                                <div>
                                    <p className="font-semibold">Create Post</p>
                                    <p className="text-sm text-[var(--foreground-secondary)]">Share new content</p>
                                </div>
                            </Link>
                            <Link href="/messages" className="glass-card p-6 card-hover flex items-center gap-4">
                                <div className="text-3xl">💬</div>
                                <div>
                                    <p className="font-semibold">Messages</p>
                                    <p className="text-sm text-[var(--foreground-secondary)]">Chat with fans</p>
                                </div>
                            </Link>
                            <Link href="/dashboard/payouts" className="glass-card p-6 card-hover flex items-center gap-4">
                                <div className="text-3xl">💰</div>
                                <div>
                                    <p className="font-semibold">Request Payout</p>
                                    <p className="text-sm text-[var(--foreground-secondary)]">Withdraw earnings</p>
                                </div>
                            </Link>
                        </div>

                        {/* Recent Earnings */}
                        <div className="glass-card p-6">
                            <h2 className="text-lg font-bold mb-4">Recent Earnings</h2>
                            {earnings.recentPayments.length === 0 ? (
                                <p className="text-center text-[var(--foreground-secondary)] py-8">
                                    No earnings yet. Share content to start earning!
                                </p>
                            ) : (
                                <div className="space-y-4">
                                    {earnings.recentPayments.map((payment, i) => (
                                        <div key={i} className="flex items-center justify-between py-3 border-b border-[var(--glass-border)] last:border-0">
                                            <div className="flex items-center gap-3">
                                                <div className={`px-2 py-1 rounded text-xs ${payment.type === 'SUBSCRIPTION' ? 'bg-blue-500/20 text-blue-400' :
                                                        payment.type === 'TIP' ? 'bg-green-500/20 text-green-400' :
                                                            'bg-purple-500/20 text-purple-400'
                                                    }`}>
                                                    {payment.type}
                                                </div>
                                                <span className="text-[var(--foreground-secondary)]">
                                                    from @{payment.creator?.user.username || 'user'}
                                                </span>
                                            </div>
                                            <span className="font-semibold text-[var(--success)]">
                                                +${Number(payment.amount).toFixed(2)}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </>
                )}
            </div>
        </AppLayout>
    );
}
