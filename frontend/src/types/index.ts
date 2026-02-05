// User Types
export interface User {
    id: string;
    email: string;
    username: string;
    displayName: string;
    avatarUrl?: string;
    role: 'FAN' | 'CREATOR' | 'ADMIN';
    emailVerified?: boolean;
    creatorProfile?: CreatorProfile;
}

export interface CreatorProfile {
    id: string;
    userId: string;
    bio?: string;
    bannerUrl?: string;
    isVerified: boolean;
    subscriberCount: number;
    postCount?: number;
    subscriptionTiers?: SubscriptionTier[];
}

export interface SubscriptionTier {
    id: string;
    creatorId: string;
    name: string;
    description?: string;
    priceMonthly: number;
    isFree: boolean;
    trialDays: number;
    benefits: string[];
    isActive: boolean;
}

// Subscription Types
export interface Subscription {
    id: string;
    fanId: string;
    creatorId: string;
    tierId: string;
    status: 'ACTIVE' | 'CANCELLED' | 'EXPIRED' | 'TRIAL';
    currentPeriodStart: string;
    currentPeriodEnd: string;
    autoRenew: boolean;
    tier?: SubscriptionTier;
    creator?: {
        id: string;
        user: {
            username: string;
            displayName: string;
            avatarUrl?: string;
        };
    };
}

// Post Types
export interface Post {
    id: string;
    creatorId: string;
    content?: string;
    visibility: 'PUBLIC' | 'SUBSCRIBERS' | 'TIER_SPECIFIC';
    ppvPrice?: number;
    isPinned: boolean;
    publishedAt: string;
    media: Media[];
    creator: {
        id: string;
        user: {
            username: string;
            displayName: string;
            avatarUrl?: string;
        };
    };
    hasAccess: boolean;
    isUnlocked?: boolean;
    isLiked?: boolean;
    likesCount: number;
    commentsCount: number;
}

export interface Media {
    id: string;
    type: 'IMAGE' | 'VIDEO';
    cdnUrl?: string;
    thumbnailUrl?: string;
    durationSeconds?: number;
}

// Message Types
export interface Conversation {
    id: string;
    otherUser: {
        id: string;
        username: string;
        displayName: string;
        avatarUrl?: string;
    };
    lastMessage?: string;
    lastMessageAt?: string;
    unreadCount: number;
}

export interface Message {
    id: string;
    conversationId: string;
    senderId: string;
    recipientId: string;
    content: string;
    tipAmount?: number;
    isRead: boolean;
    createdAt: string;
    sender: {
        id: string;
        username: string;
        displayName: string;
        avatarUrl?: string;
    };
}

// Payment Types
export interface Payment {
    id: string;
    type: 'SUBSCRIPTION' | 'TIP' | 'PPV';
    amount: number;
    status: 'PENDING' | 'COMPLETED' | 'FAILED' | 'REFUNDED';
    createdAt: string;
    creator?: {
        user: {
            username: string;
            displayName: string;
        };
    };
}

export interface Payout {
    id: string;
    amount: number;
    status: 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED';
    requestedAt: string;
    completedAt?: string;
}

// Notification Types
export interface Notification {
    id: string;
    type: string;
    title: string;
    body: string;
    isRead: boolean;
    createdAt: string;
}

// API Response Types
export interface PaginatedResponse<T> {
    data: T[];
    pagination: {
        page: number;
        limit: number;
        total: number;
        totalPages: number;
    };
}

export interface AuthResponse {
    user: User;
    accessToken: string;
    refreshToken: string;
    expiresIn: string;
}

// Earnings Types
export interface CreatorEarnings {
    currentMonthEarnings: number;
    lastMonthEarnings: number;
    pendingBalance: number;
    totalEarnings: number;
    subscriberCount: number;
    recentPayments: Payment[];
}
