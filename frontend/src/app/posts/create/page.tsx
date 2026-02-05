'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { AppLayout } from '@/components/layout/AppLayout';
import api from '@/lib/api';

export default function CreatePostPage() {
    const router = useRouter();
    const [content, setContent] = useState('');
    const [visibility, setVisibility] = useState<'PUBLIC' | 'SUBSCRIBERS'>('SUBSCRIBERS');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!content.trim()) {
            setError('Please add some content');
            return;
        }

        setIsLoading(true);
        setError('');

        try {
            await api.createPost({
                content,
                visibility,
            });
            router.push('/feed');
        } catch (err: any) {
            setError(err.message || 'Failed to create post');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <AppLayout requireAuth requireCreator>
            <div className="max-w-2xl mx-auto">
                <h1 className="text-2xl font-bold mb-6">Create Post</h1>

                <form onSubmit={handleSubmit} className="glass-card p-6">
                    {error && (
                        <div className="mb-4 p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
                            {error}
                        </div>
                    )}

                    {/* Content */}
                    <div className="mb-6">
                        <textarea
                            value={content}
                            onChange={(e) => setContent(e.target.value)}
                            className="input-field min-h-[200px] resize-none"
                            placeholder="What's on your mind?"
                            rows={6}
                        />
                    </div>

                    {/* Media Upload Placeholder */}
                    <div className="mb-6">
                        <div className="border-2 border-dashed border-[var(--glass-border)] rounded-lg p-8 text-center hover:border-[var(--primary)] transition cursor-pointer">
                            <div className="text-4xl mb-2">📷</div>
                            <p className="font-medium">Add photos or videos</p>
                            <p className="text-sm text-[var(--foreground-muted)]">
                                Drag and drop or click to upload
                            </p>
                        </div>
                    </div>

                    {/* Visibility */}
                    <div className="mb-6">
                        <label className="block text-sm font-medium mb-3">Who can see this post?</label>
                        <div className="grid grid-cols-2 gap-3">
                            <button
                                type="button"
                                onClick={() => setVisibility('SUBSCRIBERS')}
                                className={`p-4 rounded-lg border transition ${visibility === 'SUBSCRIBERS'
                                        ? 'border-[var(--primary)] bg-[var(--primary)]/10'
                                        : 'border-[var(--glass-border)] hover:border-[var(--primary)]'
                                    }`}
                            >
                                <div className="text-2xl mb-1">🔒</div>
                                <p className="font-medium">Subscribers Only</p>
                                <p className="text-xs text-[var(--foreground-muted)]">
                                    Only paying subscribers can view
                                </p>
                            </button>
                            <button
                                type="button"
                                onClick={() => setVisibility('PUBLIC')}
                                className={`p-4 rounded-lg border transition ${visibility === 'PUBLIC'
                                        ? 'border-[var(--primary)] bg-[var(--primary)]/10'
                                        : 'border-[var(--glass-border)] hover:border-[var(--primary)]'
                                    }`}
                            >
                                <div className="text-2xl mb-1">🌍</div>
                                <p className="font-medium">Public</p>
                                <p className="text-xs text-[var(--foreground-muted)]">
                                    Anyone can view this post
                                </p>
                            </button>
                        </div>
                    </div>

                    {/* Submit */}
                    <div className="flex gap-3">
                        <button
                            type="button"
                            onClick={() => router.back()}
                            className="btn-secondary flex-1"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={isLoading}
                            className="btn-primary flex-1 disabled:opacity-50"
                        >
                            {isLoading ? 'Posting...' : 'Post'}
                        </button>
                    </div>
                </form>
            </div>
        </AppLayout>
    );
}
