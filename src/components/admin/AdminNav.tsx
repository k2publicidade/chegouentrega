'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface AdminNavProps {
  user: {
    name: string;
    email: string;
  };
}

export function AdminNav({ user }: AdminNavProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const navigation = [
    {
      name: 'Dashboard',
      href: '/admin',
      icon: '📊',
      active: pathname === '/admin',
    },
    {
      name: 'Entregas',
      href: '/admin/deliveries',
      icon: '📦',
      active: pathname.startsWith('/admin/deliveries'),
    },
    {
      name: 'Apartamentos',
      href: '/admin/apartments',
      icon: '🏢',
      active: pathname.startsWith('/admin/apartments'),
    },
  ];

  const handleLogout = async () => {
    setIsLoggingOut(true);

    try {
      await fetch('/admin/api/auth/logout', {
        method: 'POST',
      });

      router.push('/admin/login');
      router.refresh();
    } catch (error) {
      console.error('Logout error:', error);
      setIsLoggingOut(false);
    }
  };

  return (
    <div className="flex h-screen w-64 flex-col border-r border-border bg-card">
      {/* Logo */}
      <div className="flex h-16 items-center border-b border-border px-6">
        <h1 className="text-xl font-bold text-primary">CondomTrack</h1>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1 px-3 py-4">
        {navigation.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              'flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors',
              item.active
                ? 'bg-primary text-primary-foreground'
                : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
            )}
          >
            <span className="text-lg">{item.icon}</span>
            {item.name}
          </Link>
        ))}
      </nav>

      {/* User info and logout */}
      <div className="border-t border-border p-4">
        <div className="mb-3">
          <p className="text-sm font-medium">{user.name}</p>
          <p className="text-xs text-muted-foreground truncate">{user.email}</p>
        </div>
        <Button
          variant="outline"
          size="sm"
          className="w-full"
          onClick={handleLogout}
          disabled={isLoggingOut}
        >
          {isLoggingOut ? 'Saindo...' : 'Sair'}
        </Button>
      </div>
    </div>
  );
}
