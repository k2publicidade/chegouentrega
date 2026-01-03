'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import {
  LayoutDashboard,
  Package,
  Building2,
  LogOut,
  User,
} from 'lucide-react';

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
      icon: LayoutDashboard,
      active: pathname === '/admin',
    },
    {
      name: 'Entregas',
      href: '/admin/deliveries',
      icon: Package,
      active: pathname.startsWith('/admin/deliveries'),
    },
    {
      name: 'Apartamentos',
      href: '/admin/apartments',
      icon: Building2,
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
    <div className="flex h-screen w-64 flex-col border-r border-border/50 bg-card shadow-sm">
      {/* Logo */}
      <div className="flex h-16 items-center border-b border-border/50 px-6">
        <div className="flex items-center gap-2">
          <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center">
            <Building2 className="h-5 w-5 text-primary-foreground" />
          </div>
          <h1 className="text-xl font-bold bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent">
            Chegou Entrega
          </h1>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1 px-3 py-6">
        {navigation.map((item, index) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-200 group',
                'animate-slide-right',
                item.active
                  ? 'bg-primary text-primary-foreground shadow-sm'
                  : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground hover:translate-x-1'
              )}
              style={{ animationDelay: `${index * 50}ms` }}
            >
              <Icon className={cn(
                'h-5 w-5 transition-transform duration-200',
                !item.active && 'group-hover:scale-110'
              )} />
              {item.name}
            </Link>
          );
        })}
      </nav>

      {/* User info and logout */}
      <div className="border-t border-border/50 p-4 space-y-3 bg-muted/20">
        <div className="flex items-center gap-3 px-2">
          <div className="h-9 w-9 rounded-full bg-primary/10 flex items-center justify-center">
            <User className="h-5 w-5 text-primary" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium truncate">{user.name}</p>
            <p className="text-xs text-muted-foreground truncate">{user.email}</p>
          </div>
        </div>
        <Button
          variant="outline"
          size="sm"
          className="w-full gap-2 hover:bg-destructive hover:text-destructive-foreground hover:border-destructive transition-all"
          onClick={handleLogout}
          disabled={isLoggingOut}
        >
          <LogOut className="h-4 w-4" />
          {isLoggingOut ? 'Saindo...' : 'Sair'}
        </Button>
      </div>
    </div>
  );
}
