'use client';

import React, { ReactNode } from 'react';
import { useAuth } from '@/context/AuthContext';
import { Sidebar } from '@/components/layout/Sidebar';
import { Header } from '@/components/layout/Header';
import { redirect } from 'next/navigation';

interface AppLayoutProps {
    children: ReactNode;
    requireAuth?: boolean;
    requireCreator?: boolean;
}

export function AppLayout({ children, requireAuth = true, requireCreator = false }: AppLayoutProps) {
    const { user, isLoading, isAuthenticated } = useAuth();

    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[var(--primary)]"></div>
            </div>
        );
    }

    if (requireAuth && !isAuthenticated) {
        redirect('/login');
    }

    if (requireCreator && user?.role !== 'CREATOR') {
        redirect('/become-creator');
    }

    return (
        <div className="min-h-screen">
            {isAuthenticated && <Sidebar />}
            <div className={isAuthenticated ? 'main-with-sidebar' : ''}>
                <Header />
                <main className="p-4 lg:p-6">
                    {children}
                </main>
            </div>
        </div>
    );
}
