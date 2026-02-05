'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { AppLayout } from '@/components/layout/AppLayout';
import { useAuth } from '@/context/AuthContext';
import api from '@/lib/api';

export default function BecomeCreatorPage() {
    const router = useRouter();
    const { refreshUser } = useAuth();
    const [bio, setBio] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setIsLoading(true);

        try {
            await api.applyForCreator({ bio });
            await refreshUser();
            router.push('/dashboard');
        } catch (err: any) {
            setError(err.message || 'Failed to become a creator');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <AppLayout>
            <div className="max-w-2xl mx-auto">
                <div className="text-center mb-10">
                    <h1 className="text-3xl font-bold mb-4">Become a Creator</h1>
                    <p className="text-[var(--foreground-secondary)]">
                        Start monetizing your content and connect with your fans
                    </p>
                </div>

                {/* Benefits */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-10">
                    <div className="glass-card p-4 text-center">
                        <div className="text-2xl mb-2">💰</div>
                        <p className="font-medium">Earn Money</p>
                        <p className="text-sm text-[var(--foreground-muted)]">From subscriptions & tips</p>
                    </div>
                    <div className="glass-card p-4 text-center">
                        <div className="text-2xl mb-2">👥</div>
                        <p className="font-medium">Build Community</p>
                        <p className="text-sm text-[var(--foreground-muted)]">Connect with fans</p>
                    </div>
                    <div className="glass-card p-4 text-center">
                        <div className="text-2xl mb-2">🎨</div>
                        <p className="font-medium">Share Content</p>
                        <p className="text-sm text-[var(--foreground-muted)]">Photos, videos & more</p>
                    </div>
                </div>

                {/* Application Form */}
                <div className="glass-card p-8">
                    <form onSubmit={handleSubmit} className="space-y-6">
                        {error && (
                            <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
                                {error}
                            </div>
                        )}

                        <div>
                            <label className="block text-sm font-medium mb-2">Tell fans about yourself</label>
                            <textarea
                                value={bio}
                                onChange={(e) => setBio(e.target.value)}
                                className="input-field min-h-[120px] resize-none"
                                placeholder="Describe what content you'll create and what makes you unique..."
                                rows={5}
                            />
                        </div>

                        <div className="p-4 rounded-lg bg-[var(--background-tertiary)] border border-[var(--glass-border)]">
                            <h3 className="font-medium mb-2">What you get:</h3>
                            <ul className="space-y-2 text-sm text-[var(--foreground-secondary)]">
                                <li className="flex items-center gap-2">
                                    <span className="text-[var(--success)]">✓</span>
                                    Creator dashboard with analytics
                                </li>
                                <li className="flex items-center gap-2">
                                    <span className="text-[var(--success)]">✓</span>
                                    Custom subscription tiers
                                </li>
                                <li className="flex items-center gap-2">
                                    <span className="text-[var(--success)]">✓</span>
                                    Direct messaging with fans
                                </li>
                                <li className="flex items-center gap-2">
                                    <span className="text-[var(--success)]">✓</span>
                                    80% of all earnings (20% platform fee)
                                </li>
                            </ul>
                        </div>

                        <button
                            type="submit"
                            disabled={isLoading}
                            className="btn-primary w-full py-4 text-lg disabled:opacity-50"
                        >
                            {isLoading ? 'Setting up your profile...' : 'Start Creating'}
                        </button>

                        <p className="text-center text-xs text-[var(--foreground-muted)]">
                            By becoming a creator, you agree to our Creator Terms of Service
                        </p>
                    </form>
                </div>
            </div>
        </AppLayout>
    );
}
