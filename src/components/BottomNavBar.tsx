"use client";

import { Home, Plus, User, FileText, Mic, Camera, Sparkles } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { useState, useEffect } from 'react';

const navItems = [
  { href: '/', icon: Home, label: 'Home' },
  { href: '/create', icon: Plus, label: 'Create' },
  { href: '/profile', icon: User, label: 'Profile' },
];

const creationMenuItems = [
  { href: '/create-ai', icon: Sparkles, label: 'AI Note' },
  { href: '/create-photo', icon: Camera, label: 'Photo Note' },
  { href: '/create-voice', icon: Mic, label: 'Voice Note' },
  { href: '/create', icon: FileText, label: 'Text Note' },
];

const verticalPositions = [
  '-translate-y-[24.5rem]',
  '-translate-y-[18.5rem]',
  '-translate-y-[12.5rem]',
  '-translate-y-[6.5rem]',
];

export default function BottomNavBar() {
  const pathname = usePathname();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const toggleMenu = () => {
    // Haptic feedback for a more physical feel
    if (typeof window !== 'undefined' && navigator.vibrate) {
      navigator.vibrate(50);
    }
    setIsMenuOpen(!isMenuOpen);
  };
  
  // Close menu on route change
  useEffect(() => {
    setIsMenuOpen(false);
  }, [pathname]);


  return (
    <>
      {/* Full-screen backdrop with blur */}
      <div
        aria-hidden="true"
        className={cn(
          'fixed inset-0 z-40 bg-background/30 transition-all duration-300',
          isMenuOpen ? 'opacity-100 backdrop-blur-sm' : 'opacity-0 pointer-events-none'
        )}
        onClick={() => setIsMenuOpen(false)}
      />

      <nav className="fixed bottom-0 left-0 z-50 w-full h-16 bg-background/90 backdrop-blur-sm border-t border-border">
        <div className="grid h-full max-w-lg grid-cols-3 mx-auto">
          {navItems.map((item) => {
            if (item.label === 'Create') {
              return (
                <div key={item.label} className="flex items-center justify-center">
                  <div className="relative -top-6">
                    {/* Radial Menu Items */}
                    {creationMenuItems.map((menuItem, index) => (
                      <div
                        key={menuItem.label}
                        className={cn(
                          'absolute bottom-0 left-1/2 -translate-x-1/2 transition-all duration-300 ease-spring-out',
                          'flex flex-col-reverse items-center gap-2',
                          isMenuOpen
                            ? `${verticalPositions[index]} opacity-100`
                            : 'translate-y-0 opacity-0'
                        )}
                        style={{
                          transitionDelay: isMenuOpen ? `${60 + index * 40}ms` : `${(creationMenuItems.length - index - 1) * 30}ms`,
                        }}
                      >
                        <span className="text-xs font-semibold text-background bg-foreground/70 px-2 py-0.5 rounded-full whitespace-nowrap">
                          {menuItem.label}
                        </span>
                        <Link
                          href={menuItem.href}
                          aria-label={menuItem.label}
                          className="flex items-center justify-center w-14 h-14 rounded-full bg-secondary text-secondary-foreground shadow-md transition-transform duration-200 hover:scale-110 active:scale-95"
                          onClick={() => setIsMenuOpen(false)}
                        >
                          <menuItem.icon className="w-6 h-6" />
                        </Link>
                      </div>
                    ))}

                    {/* Main FAB Button */}
                    <button
                      onClick={toggleMenu}
                      aria-label={isMenuOpen ? "Close menu" : "Create new note"}
                      aria-expanded={isMenuOpen}
                      className={cn(
                        "flex items-center justify-center w-16 h-16 rounded-full bg-primary text-primary-foreground shadow-lg transition-all duration-300 ease-spring-out hover:scale-110 active:scale-95",
                        isMenuOpen && "scale-105"
                      )}
                    >
                      <Plus
                        className={cn(
                          "w-8 h-8 transition-transform duration-500 ease-spring-out",
                          isMenuOpen ? "rotate-[225deg]" : "rotate-0"
                        )}
                      />
                    </button>
                  </div>
                </div>
              );
            }
            const isActive = pathname === item.href;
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
    </>
  );
}
