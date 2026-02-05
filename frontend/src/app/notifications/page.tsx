'use client';

import React, { useEffect, useState } from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { Notification } from '@/types';
import api from '@/lib/api';

export default function NotificationsPage() {
    const [notifications, setNotifications] = useState<Notification[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        loadNotifications();
    }, []);

    const loadNotifications = async () => {
        try {
            const data = await api.getNotifications() as any;
            setNotifications(data.notifications || []);
        } catch (error) {
            console.error('Failed to load notifications:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const markAllRead = async () => {
        try {
            await api.markNotificationsRead();
            setNotifications(notifications.map(n => ({ ...n, isRead: true })));
        } catch (error) {
            console.error('Failed to mark as read:', error);
        }
    };

    const getIcon = (type: string) => {
        switch (type) {
            case 'NEW_SUBSCRIBER': return '🎉';
            case 'NEW_TIP': return '💰';
            case 'NEW_MESSAGE': return '💬';
            case 'NEW_POST': return '📝';
            default: return '🔔';
        }
    };

    return (
        <AppLayout>
            <div className="max-w-2xl mx-auto">
                <div className="flex items-center justify-between mb-6">
                    <h1 className="text-2xl font-bold">Notifications</h1>
                    {notifications.some(n => !n.isRead) && (
                        <button onClick={markAllRead} className="text-sm text-[var(--primary)]">
                            Mark all as read
                        </button>
                    )}
                </div>

                <div className="glass-card overflow-hidden">
                    {isLoading ? (
                        <div className="p-4 space-y-4">
                            {[1, 2, 3].map(i => (
                                <div key={i} className="flex items-start gap-4">
                                    <div className="skeleton w-10 h-10 rounded-full" />
                                    <div className="flex-1">
                                        <div className="skeleton h-4 w-48 mb-2" />
                                        <div className="skeleton h-3 w-24" />
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : notifications.length === 0 ? (
                        <div className="p-12 text-center text-[var(--foreground-secondary)]">
                            <div className="text-4xl mb-4">🔔</div>
                            <p>No notifications yet</p>
                        </div>
                    ) : (
                        notifications.map(notification => (
                            <div
                                key={notification.id}
                                className={`p-4 flex items-start gap-4 border-b border-[var(--glass-border)] last:border-0 ${!notification.isRead ? 'bg-[var(--primary)]/5' : ''
                                    }`}
                            >
                                <div className="text-2xl">{getIcon(notification.type)}</div>
                                <div className="flex-1">
                                    <p className="font-medium">{notification.title}</p>
                                    <p className="text-sm text-[var(--foreground-secondary)]">{notification.body}</p>
                                    <p className="text-xs text-[var(--foreground-muted)] mt-1">
                                        {new Date(notification.createdAt).toLocaleDateString()}
                                    </p>
                                </div>
                                {!notification.isRead && (
                                    <div className="w-2 h-2 rounded-full bg-[var(--primary)]" />
                                )}
                            </div>
                        ))
                    )}
                </div>
            </div>
        </AppLayout>
    );
}
