'use client';

import React, { useEffect, useState } from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { Conversation, Message } from '@/types';
import { useAuth } from '@/context/AuthContext';
import api from '@/lib/api';

export default function MessagesPage() {
    const { user } = useAuth();
    const [conversations, setConversations] = useState<Conversation[]>([]);
    const [selectedConversation, setSelectedConversation] = useState<Conversation | null>(null);
    const [messages, setMessages] = useState<Message[]>([]);
    const [newMessage, setNewMessage] = useState('');
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        loadConversations();
    }, []);

    const loadConversations = async () => {
        try {
            const data = await api.getConversations() as Conversation[];
            setConversations(data);
        } catch (error) {
            console.error('Failed to load conversations:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const selectConversation = async (conversation: Conversation) => {
        setSelectedConversation(conversation);
        try {
            const data = await api.getMessages(conversation.id) as any;
            setMessages(data.messages || []);
        } catch (error) {
            console.error('Failed to load messages:', error);
        }
    };

    const sendMessage = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newMessage.trim() || !selectedConversation) return;

        try {
            const message = await api.sendMessage(
                selectedConversation.otherUser.id,
                newMessage
            ) as Message;
            setMessages([...messages, message]);
            setNewMessage('');
        } catch (error) {
            console.error('Failed to send message:', error);
        }
    };

    return (
        <AppLayout>
            <div className="max-w-6xl mx-auto">
                <h1 className="text-2xl font-bold mb-6">Messages</h1>

                <div className="glass-card overflow-hidden">
                    <div className="grid grid-cols-1 lg:grid-cols-3 h-[600px]">
                        {/* Conversations List */}
                        <div className="border-r border-[var(--glass-border)] overflow-y-auto">
                            {isLoading ? (
                                <div className="p-4 space-y-4">
                                    {[1, 2, 3].map(i => (
                                        <div key={i} className="flex items-center gap-3">
                                            <div className="skeleton w-12 h-12 rounded-full" />
                                            <div className="flex-1">
                                                <div className="skeleton h-4 w-24 mb-2" />
                                                <div className="skeleton h-3 w-full" />
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : conversations.length === 0 ? (
                                <div className="p-8 text-center text-[var(--foreground-secondary)]">
                                    <div className="text-4xl mb-2">💬</div>
                                    <p>No conversations yet</p>
                                </div>
                            ) : (
                                conversations.map(conv => (
                                    <button
                                        key={conv.id}
                                        onClick={() => selectConversation(conv)}
                                        className={`w-full p-4 flex items-center gap-3 hover:bg-[var(--background-tertiary)] transition ${selectedConversation?.id === conv.id ? 'bg-[var(--background-tertiary)]' : ''
                                            }`}
                                    >
                                        <div className="w-12 h-12 rounded-full bg-gradient-to-r from-purple-500 to-pink-500 flex items-center justify-center text-white font-bold">
                                            {conv.otherUser.displayName?.[0] || conv.otherUser.username[0]}
                                        </div>
                                        <div className="flex-1 text-left min-w-0">
                                            <p className="font-medium truncate">{conv.otherUser.displayName || conv.otherUser.username}</p>
                                            <p className="text-sm text-[var(--foreground-muted)] truncate">
                                                {conv.lastMessage || 'No messages yet'}
                                            </p>
                                        </div>
                                        {conv.unreadCount > 0 && (
                                            <span className="w-5 h-5 rounded-full bg-[var(--primary)] text-white text-xs flex items-center justify-center">
                                                {conv.unreadCount}
                                            </span>
                                        )}
                                    </button>
                                ))
                            )}
                        </div>

                        {/* Messages */}
                        <div className="col-span-2 flex flex-col">
                            {selectedConversation ? (
                                <>
                                    {/* Header */}
                                    <div className="p-4 border-b border-[var(--glass-border)] flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-full bg-gradient-to-r from-purple-500 to-pink-500 flex items-center justify-center text-white font-bold">
                                            {selectedConversation.otherUser.displayName?.[0] || selectedConversation.otherUser.username[0]}
                                        </div>
                                        <div>
                                            <p className="font-medium">{selectedConversation.otherUser.displayName || selectedConversation.otherUser.username}</p>
                                            <p className="text-xs text-[var(--foreground-muted)]">@{selectedConversation.otherUser.username}</p>
                                        </div>
                                    </div>

                                    {/* Messages List */}
                                    <div className="flex-1 overflow-y-auto p-4 space-y-4">
                                        {messages.map(msg => (
                                            <div
                                                key={msg.id}
                                                className={`flex ${msg.senderId === user?.id ? 'justify-end' : 'justify-start'}`}
                                            >
                                                <div className={`message-bubble ${msg.senderId === user?.id ? 'sent' : 'received'}`}>
                                                    <p>{msg.content}</p>
                                                    {msg.tipAmount && msg.tipAmount > 0 && (
                                                        <p className="text-xs mt-1 opacity-80">
                                                            💰 Tip: ${Number(msg.tipAmount).toFixed(2)}
                                                        </p>
                                                    )}
                                                </div>
                                            </div>
                                        ))}
                                    </div>

                                    {/* Input */}
                                    <form onSubmit={sendMessage} className="p-4 border-t border-[var(--glass-border)]">
                                        <div className="flex gap-2">
                                            <input
                                                type="text"
                                                value={newMessage}
                                                onChange={(e) => setNewMessage(e.target.value)}
                                                placeholder="Type a message..."
                                                className="input-field flex-1"
                                            />
                                            <button type="submit" className="btn-primary px-6">
                                                Send
                                            </button>
                                        </div>
                                    </form>
                                </>
                            ) : (
                                <div className="flex-1 flex items-center justify-center text-[var(--foreground-secondary)]">
                                    <div className="text-center">
                                        <div className="text-6xl mb-4">💬</div>
                                        <p>Select a conversation to start chatting</p>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
