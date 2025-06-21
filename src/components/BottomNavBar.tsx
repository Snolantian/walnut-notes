"use client";

import { Home, Plus, User } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';

const navItems = [
  { href: '/', icon: Home, label: 'Home' },
  { href: '/create', icon: Plus, label: 'Create' },
  { href: '/profile', icon: User, label: 'Profile' },
];

export default function BottomNavBar() {
  const pathname = usePathname();

  return (
    <nav className="fixed bottom-0 left-0 z-50 w-full h-16 bg-background/90 backdrop-blur-sm border-t border-border">
      <div className="grid h-full max-w-lg grid-cols-3 mx-auto">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          if (item.label === 'Create') {
            return (
              <div key={item.label} className="flex items-center justify-center">
                <Link href={item.href} aria-label="Create new note" className="relative -top-6">
                  <div className="flex items-center justify-center w-16 h-16 rounded-full bg-primary text-primary-foreground shadow-lg hover:bg-primary/90 transition-all duration-300 ease-in-out hover:scale-105 active:scale-95 animate-subtle-bounce">
                    <item.icon className="w-8 h-8" />
                  </div>
                </Link>
              </div>
            );
          }
          return (
            <Link
              key={item.label}
              href={item.href}
              aria-label={item.label}
              className={cn(
                "inline-flex flex-col items-center justify-center px-5 hover:text-primary group transition-colors duration-200",
                isActive ? "text-primary" : "text-muted-foreground"
              )}
            >
              <item.icon className="w-6 h-6 mb-1" />
              <span className="text-xs font-body">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
