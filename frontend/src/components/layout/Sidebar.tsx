'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';

const NAV_ITEMS = [
    { href: '/feed', label: 'Feed', icon: '🏠' },
    { href: '/explore', label: 'Explore', icon: '🔍' },
    { href: '/messages', label: 'Messages', icon: '💬' },
    { href: '/notifications', label: 'Notifications', icon: '🔔' },
];

const CREATOR_NAV_ITEMS = [
    { href: '/dashboard', label: 'Dashboard', icon: '📊' },
    { href: '/posts/create', label: 'New Post', icon: '➕' },
];

export function Sidebar() {
    const { user, logout } = useAuth();
    const pathname = usePathname();

    const isCreator = user?.role === 'CREATOR';

    return (
        <aside className="sidebar">
            {/* Logo */}
            <Link href="/feed" className="flex items-center gap-2 mb-8">
                <span className="text-2xl">✨</span>
                <span className="text-xl font-bold gradient-text">CreatorHub</span>
            </Link>

            {/* Navigation */}
            <nav className="space-y-1">
                {NAV_ITEMS.map((item) => (
                    <Link
                        key={item.href}
                        href={item.href}
                        className={`nav-link ${pathname === item.href ? 'active' : ''}`}
                    >
                        <span className="text-xl">{item.icon}</span>
                        <span>{item.label}</span>
                    </Link>
                ))}

                {isCreator && (
                    <>
                        <div className="my-4 border-t border-white/10" />
                        <p className="text-xs uppercase text-[var(--foreground-muted)] px-3 mb-2">Creator</p>
                        {CREATOR_NAV_ITEMS.map((item) => (
                            <Link
                                key={item.href}
                                href={item.href}
                                className={`nav-link ${pathname === item.href ? 'active' : ''}`}
                            >
                                <span className="text-xl">{item.icon}</span>
                                <span>{item.label}</span>
                            </Link>
                        ))}
                    </>
                )}
            </nav>

            {/* User Section */}
            {user && (
                <div className="absolute bottom-4 left-4 right-4">
                    <Link href={`/profile/${user.username}`} className="flex items-center gap-3 p-3 rounded-lg hover:bg-[var(--background-tertiary)] transition">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-r from-purple-500 to-pink-500 flex items-center justify-center text-white font-bold">
                            {user.displayName?.[0] || user.username[0]}
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="font-medium truncate">{user.displayName || user.username}</p>
                            <p className="text-sm text-[var(--foreground-muted)] truncate">@{user.username}</p>
                        </div>
                    </Link>
                    <button
                        onClick={logout}
                        className="w-full mt-2 p-2 text-sm text-[var(--foreground-secondary)] hover:text-[var(--error)] transition"
                    >
                        Sign Out
                    </button>
                </div>
            )}
        </aside>
    );
}
