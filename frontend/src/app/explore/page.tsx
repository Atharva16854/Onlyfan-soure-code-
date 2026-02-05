'use client';

import React, { useEffect, useState } from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import api from '@/lib/api';
import Link from 'next/link';

interface Creator {
    id: string;
    userId: string;
    username: string;
    displayName: string;
    avatarUrl?: string;
    bio?: string;
    isVerified: boolean;
    subscriberCount: number;
}

export default function ExplorePage() {
    const [creators, setCreators] = useState<Creator[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');

    useEffect(() => {
        loadCreators();
    }, []);

    const loadCreators = async (query?: string) => {
        setIsLoading(true);
        try {
            const response = await api.searchCreators(query) as any;
            setCreators(response.creators || []);
        } catch (error) {
            console.error('Failed to load creators:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        loadCreators(searchQuery);
    };

    return (
        <AppLayout requireAuth={false}>
            <div className="max-w-6xl mx-auto">
                <div className="text-center mb-10">
                    <h1 className="text-3xl font-bold mb-4">Explore Creators</h1>
                    <p className="text-[var(--foreground-secondary)] max-w-xl mx-auto">
                        Discover amazing creators and support their work
                    </p>
                </div>

                {/* Search */}
                <form onSubmit={handleSearch} className="max-w-xl mx-auto mb-10">
                    <div className="relative">
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Search creators..."
                            className="input-field pl-12"
                        />
                        <svg className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-[var(--foreground-muted)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                        </svg>
                    </div>
                </form>

                {/* Categories */}
                <div className="flex gap-3 overflow-x-auto pb-4 mb-8">
                    {['All', 'Art', 'Music', 'Fitness', 'Gaming', 'Education', 'Photography', 'Fashion'].map(cat => (
                        <button
                            key={cat}
                            className={`px-4 py-2 rounded-full whitespace-nowrap transition ${cat === 'All'
                                    ? 'bg-[var(--primary)] text-white'
                                    : 'bg-[var(--background-tertiary)] hover:bg-[var(--background-secondary)]'
                                }`}
                        >
                            {cat}
                        </button>
                    ))}
                </div>

                {/* Creators Grid */}
                {isLoading ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {[1, 2, 3, 4, 5, 6].map(i => (
                            <div key={i} className="glass-card p-6">
                                <div className="flex flex-col items-center">
                                    <div className="skeleton w-24 h-24 rounded-full mb-4" />
                                    <div className="skeleton h-5 w-32 mb-2" />
                                    <div className="skeleton h-4 w-24 mb-4" />
                                    <div className="skeleton h-12 w-full" />
                                </div>
                            </div>
                        ))}
                    </div>
                ) : creators.length === 0 ? (
                    <div className="text-center py-16">
                        <div className="text-6xl mb-4">🔍</div>
                        <h2 className="text-xl font-bold mb-2">No creators found</h2>
                        <p className="text-[var(--foreground-secondary)]">
                            Try a different search term
                        </p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {creators.map(creator => (
                            <Link
                                key={creator.id}
                                href={`/profile/${creator.username}`}
                                className="glass-card p-6 card-hover"
                            >
                                <div className="flex flex-col items-center text-center">
                                    <div className="relative mb-4">
                                        <div className="w-24 h-24 rounded-full bg-gradient-to-r from-purple-500 to-pink-500 flex items-center justify-center text-3xl text-white font-bold">
                                            {creator.displayName?.[0] || creator.username[0]}
                                        </div>
                                        {creator.isVerified && (
                                            <div className="absolute bottom-0 right-0 verified-badge">
                                                ✓
                                            </div>
                                        )}
                                    </div>
                                    <h3 className="font-bold text-lg mb-1">
                                        {creator.displayName || creator.username}
                                    </h3>
                                    <p className="text-[var(--foreground-muted)] text-sm mb-2">
                                        @{creator.username}
                                    </p>
                                    <p className="text-[var(--foreground-secondary)] text-sm mb-4 line-clamp-2">
                                        {creator.bio || 'No bio yet'}
                                    </p>
                                    <div className="text-sm text-[var(--foreground-muted)]">
                                        {creator.subscriberCount} subscribers
                                    </div>
                                </div>
                            </Link>
                        ))}
                    </div>
                )}
            </div>
        </AppLayout>
    );
}
