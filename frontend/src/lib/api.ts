const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';

interface RequestOptions extends RequestInit {
    token?: string;
}

class ApiClient {
    private baseUrl: string;

    constructor(baseUrl: string) {
        this.baseUrl = baseUrl;
    }

    private getToken(): string | null {
        if (typeof window !== 'undefined') {
            return localStorage.getItem('accessToken');
        }
        return null;
    }

    private async request<T>(
        endpoint: string,
        options: RequestOptions = {}
    ): Promise<T> {
        const { token, ...fetchOptions } = options;
        const accessToken = token || this.getToken();

        const headers: HeadersInit = {
            'Content-Type': 'application/json',
            ...options.headers,
        };

        if (accessToken) {
            (headers as Record<string, string>)['Authorization'] = `Bearer ${accessToken}`;
        }

        const response = await fetch(`${this.baseUrl}${endpoint}`, {
            ...fetchOptions,
            headers,
        });

        if (!response.ok) {
            const error = await response.json().catch(() => ({ message: 'Request failed' }));
            throw new Error(error.message || `HTTP ${response.status}`);
        }

        return response.json();
    }

    // Auth
    async register(data: {
        email: string;
        password: string;
        username: string;
        displayName?: string;
        dateOfBirth: string;
    }) {
        return this.request('/auth/register', {
            method: 'POST',
            body: JSON.stringify(data),
        });
    }

    async login(email: string, password: string) {
        return this.request('/auth/login', {
            method: 'POST',
            body: JSON.stringify({ email, password }),
        });
    }

    async refreshToken(refreshToken: string) {
        return this.request('/auth/refresh', {
            method: 'POST',
            body: JSON.stringify({ refreshToken }),
        });
    }

    async logout(refreshToken?: string) {
        return this.request('/auth/logout', {
            method: 'POST',
            body: JSON.stringify({ refreshToken }),
        });
    }

    // Users
    async getMe() {
        return this.request('/users/me');
    }

    async updateMe(data: { displayName?: string; avatarUrl?: string }) {
        return this.request('/users/me', {
            method: 'PATCH',
            body: JSON.stringify(data),
        });
    }

    async getMySubscriptions() {
        return this.request('/users/me/subscriptions');
    }

    async getUserByUsername(username: string) {
        return this.request(`/users/${username}`);
    }

    // Creators
    async searchCreators(query?: string, page = 1, limit = 20) {
        const params = new URLSearchParams();
        if (query) params.set('q', query);
        params.set('page', String(page));
        params.set('limit', String(limit));
        return this.request(`/creators/search?${params}`);
    }

    async getCreatorByUsername(username: string) {
        return this.request(`/creators/${username}`);
    }

    async applyForCreator(data: { bio?: string }) {
        return this.request('/creators/apply', {
            method: 'POST',
            body: JSON.stringify(data),
        });
    }

    async updateCreatorProfile(data: { bio?: string; bannerUrl?: string }) {
        return this.request('/creators/profile', {
            method: 'PATCH',
            body: JSON.stringify(data),
        });
    }

    async getCreatorEarnings() {
        return this.request('/creators/earnings');
    }

    async createSubscriptionTier(data: {
        name: string;
        description?: string;
        priceMonthly: number;
        trialDays?: number;
        benefits?: string[];
    }) {
        return this.request('/creators/tiers', {
            method: 'POST',
            body: JSON.stringify(data),
        });
    }

    // Posts
    async createPost(data: {
        content?: string;
        visibility?: string;
        ppvPrice?: number;
        mediaIds?: string[];
    }) {
        return this.request('/posts', {
            method: 'POST',
            body: JSON.stringify(data),
        });
    }

    async getFeed(page = 1, limit = 20) {
        return this.request(`/posts/feed?page=${page}&limit=${limit}`);
    }

    async getCreatorPosts(creatorId: string, page = 1, limit = 20) {
        return this.request(`/posts/creator/${creatorId}?page=${page}&limit=${limit}`);
    }

    async getPost(id: string) {
        return this.request(`/posts/${id}`);
    }

    async likePost(id: string) {
        return this.request(`/posts/${id}/like`, { method: 'POST' });
    }

    async deletePost(id: string) {
        return this.request(`/posts/${id}`, { method: 'DELETE' });
    }

    // Subscriptions
    async subscribe(creatorId: string, tierId: string) {
        return this.request('/subscriptions', {
            method: 'POST',
            body: JSON.stringify({ creatorId, tierId }),
        });
    }

    async cancelSubscription(id: string) {
        return this.request(`/subscriptions/${id}`, { method: 'DELETE' });
    }

    async checkSubscription(creatorId: string) {
        return this.request(`/subscriptions/check/${creatorId}`);
    }

    async getMyCreatorSubscribers(page = 1, limit = 20) {
        return this.request(`/subscriptions/subscribers?page=${page}&limit=${limit}`);
    }

    // Payments
    async sendTip(creatorId: string, amount: number, message?: string) {
        return this.request('/payments/tip', {
            method: 'POST',
            body: JSON.stringify({ creatorId, amount, message }),
        });
    }

    async unlockPost(postId: string) {
        return this.request('/payments/unlock', {
            method: 'POST',
            body: JSON.stringify({ postId }),
        });
    }

    async requestPayout(amount: number) {
        return this.request('/payments/payout', {
            method: 'POST',
            body: JSON.stringify({ amount }),
        });
    }

    async getPayoutHistory(page = 1, limit = 20) {
        return this.request(`/payments/payouts?page=${page}&limit=${limit}`);
    }

    // Messages
    async getConversations() {
        return this.request('/messages/conversations');
    }

    async getMessages(conversationId: string, page = 1, limit = 50) {
        return this.request(`/messages/conversations/${conversationId}?page=${page}&limit=${limit}`);
    }

    async sendMessage(recipientId: string, content: string, tipAmount?: number) {
        return this.request('/messages', {
            method: 'POST',
            body: JSON.stringify({ recipientId, content, tipAmount }),
        });
    }

    // Notifications
    async getNotifications(page = 1, limit = 20) {
        return this.request(`/notifications?page=${page}&limit=${limit}`);
    }

    async markNotificationsRead(id?: string) {
        const endpoint = id ? `/notifications/${id}/read` : '/notifications/read';
        return this.request(endpoint, { method: 'POST' });
    }

    // Media
    async initiateUpload(type: 'IMAGE' | 'VIDEO', filename: string) {
        return this.request('/media/initiate-upload', {
            method: 'POST',
            body: JSON.stringify({ type, filename }),
        });
    }

    async completeUpload(mediaId: string, cdnUrl: string, metadata?: any) {
        return this.request(`/media/${mediaId}/complete`, {
            method: 'POST',
            body: JSON.stringify({ cdnUrl, metadata }),
        });
    }

    async getSignedUrl(mediaId: string) {
        return this.request(`/media/${mediaId}/signed-url`);
    }
}

export const api = new ApiClient(API_URL);
export default api;
