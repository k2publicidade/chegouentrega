'use client';

import { useState, useEffect } from 'react';

type ToastVariant = 'default' | 'destructive' | 'success';

interface Toast {
    id: string;
    title?: string;
    description?: string;
    variant?: ToastVariant;
}

let subscribers: ((toasts: Toast[]) => void)[] = [];
let toasts: Toast[] = [];

function notifySubscribers() {
    subscribers.forEach((callback) => callback([...toasts]));
}

export function useToast() {
    const [currentToasts, setCurrentToasts] = useState<Toast[]>(toasts);

    useEffect(() => {
        const callback = (updatedToasts: Toast[]) => setCurrentToasts(updatedToasts);
        subscribers.push(callback);
        return () => {
            subscribers = subscribers.filter((sub) => sub !== callback);
        };
    }, []);

    const toast = ({ title, description, variant = 'default' }: Omit<Toast, 'id'>) => {
        const id = Math.random().toString(36).substr(2, 9);
        toasts = [...toasts, { id, title, description, variant }];
        notifySubscribers();

        setTimeout(() => {
            toasts = toasts.filter((t) => t.id !== id);
            notifySubscribers();
        }, 5000);
    };

    return { toast, toasts: currentToasts };
}
