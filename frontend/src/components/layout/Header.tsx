'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';

export function Header() {
    const { user, isAuthenticated } = useAuth();
    const [showMobileMenu, setShowMobileMenu] = useState(false);

    return (
        <header className="sticky top-0 z-40 glass-card border-b border-[var(--glass-border)]">
            <div className="flex items-center justify-between h-16 px-4 lg:px-6">
                {/* Mobile Menu Button */}
                <button
                    className="lg:hidden p-2 hover:bg-[var(--background-tertiary)] rounded-lg"
                    onClick={() => setShowMobileMenu(!showMobileMenu)}
                >
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                    </svg>
                </button>

                {/* Logo (mobile only) */}
                <Link href="/feed" className="lg:hidden flex items-center gap-2">
                    <span className="text-xl">✨</span>
                    <span className="font-bold gradient-text">CreatorHub</span>
                </Link>

                {/* Search Bar */}
                <div className="hidden md:flex flex-1 max-w-xl mx-4">
                    <div className="relative w-full">
                        <input
                            type="text"
                            placeholder="Search creators..."
                            className="input-field pl-10"
                        />
                        <svg className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-[var(--foreground-muted)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                        </svg>
                    </div>
                </div>

                {/* Right Actions */}
                <div className="flex items-center gap-4">
                    {isAuthenticated ? (
                        <>
                            <Link href="/notifications" className="relative p-2 hover:bg-[var(--background-tertiary)] rounded-full">
                                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                                </svg>
                                <span className="absolute top-0 right-0 w-2 h-2 bg-[var(--secondary)] rounded-full"></span>
                            </Link>

                            {user?.role !== 'CREATOR' && (
                                <Link href="/become-creator" className="btn-primary text-sm hidden sm:flex">
                                    Become a Creator
                                </Link>
                            )}
                        </>
                    ) : (
                        <div className="flex items-center gap-2">
                            <Link href="/login" className="btn-secondary text-sm">
                                Log In
                            </Link>
                            <Link href="/register" className="btn-primary text-sm">
                                Sign Up
                            </Link>
                        </div>
                    )}
                </div>
            </div>
        </header>
    );
}
