"use client";

import { Home, Plus, Settings, FileText, Mic, Camera, Sparkles } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useUI } from '@/context/UIContext';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

const navItems = [
  { href: '/', icon: Home, label: 'Home' },
  { href: '/create', icon: Plus, label: 'Create' },
  { href: '/profile', icon: Settings, label: 'Settings' },
];

const creationMenuItems = [
  { href: '/create-ai', icon: Sparkles, label: 'AI Note' },
  { href: '/create-photo', icon: Camera, label: 'Photo Note' },
  { href: '/create-voice', icon: Mic, label: 'Voice Note' },
  { href: '/create', icon: FileText, label: 'Text Note' },
];

const navContainerVariants = {
  visible: {
    y: 0,
    transition: { type: 'spring', stiffness: 400, damping: 40, delay: 0.15 }
  },
  hidden: {
    y: 100,
    transition: { type: 'spring', stiffness: 400, damping: 40 }
  }
};

export default function BottomNavBar() {
  const pathname = usePathname();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { isNoteEditorOpen, setIsNoteEditorOpen } = useUI();
  
  const [shouldAnimate, setShouldAnimate] = useState(false);

  useEffect(() => {
    if (isNoteEditorOpen) {
      setShouldAnimate(true);
    } else {
      const timer = setTimeout(() => setShouldAnimate(false), 150);
      return () => clearTimeout(timer);
    }
  }, [isNoteEditorOpen]);

  const toggleMenu = () => {
    if (typeof window !== 'undefined' && navigator.vibrate) {
      navigator.vibrate(50);
    }
    setIsMenuOpen(!isMenuOpen);
  };
  
  useEffect(() => {
    setIsMenuOpen(false);
  }, [pathname]);

  return (
    <TooltipProvider delayDuration={200}>
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div
            aria-hidden="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, backdropFilter: 'blur(4px)' }}
            exit={{ opacity: 0, backdropFilter: 'blur(0px)' }}
            transition={{ duration: 0.3, ease: 'easeInOut' }}
            className="fixed inset-0 z-40 bg-background/30"
            onClick={() => setIsMenuOpen(false)}
          />
        )}
      </AnimatePresence>

      <motion.nav 
        className="fixed bottom-0 left-0 z-50 w-full h-16 bg-background/90 backdrop-blur-sm border-t border-border"
        variants={navContainerVariants}
        animate={shouldAnimate ? 'hidden' : 'visible'}
        initial="visible"
      >
        <div className="grid h-full max-w-lg grid-cols-3 mx-auto">
          {navItems.map((item) => {
            if (item.label === 'Create') {
              return (
                <div key={item.label} className="flex items-center justify-center">
                  <div className="relative -top-6">
                    <AnimatePresence>
                      {isMenuOpen && creationMenuItems.map((menuItem, index) => (
                        <motion.div
                          key={menuItem.href}
                          className="absolute bottom-0 left-0 right-0 flex justify-center"
                          initial={{ y: 0, opacity: 0, scale: 0.5 }}
                          animate={{
                            y: `-${5 + index * 4.5}rem`,
                            opacity: 1,
                            scale: 1,
                            transition: {
                              type: 'spring',
                              stiffness: 400,
                              damping: 25,
                              delay: index * 0.05,
                            },
                          }}
                          exit={{
                            y: 0,
                            opacity: 0,
                            scale: 0.5,
                            transition: {
                              type: 'spring',
                              stiffness: 400,
                              damping: 25,
                              delay: (creationMenuItems.length - 1 - index) * 0.05,
                            },
                          }}
                        >
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Link
                                href={menuItem.href}
                                aria-label={menuItem.label}
                                className="flex items-center justify-center w-14 h-14 rounded-lg bg-secondary text-secondary-foreground shadow-md transition-transform duration-200 hover:scale-110 active:scale-95"
                                onClick={() => setIsMenuOpen(false)}
                              >
                                <menuItem.icon className="w-7 h-7" />
                              </Link>
                            </TooltipTrigger>
                            <TooltipContent side="right" sideOffset={10}>
                              <p>{menuItem.label}</p>
                            </TooltipContent>
                          </Tooltip>
                        </motion.div>
                      ))}
                    </AnimatePresence>
                    
                    <motion.button
                      onClick={toggleMenu}
                      aria-label={isMenuOpen ? "Close menu" : "Create new note"}
                      aria-expanded={isMenuOpen}
                      className="relative z-10 flex items-center justify-center w-16 h-16 rounded-full bg-primary text-primary-foreground shadow-lg hover:scale-110 active:scale-95"
                      animate={{ scale: isMenuOpen ? 1.05 : 1, rotate: isMenuOpen ? 225 : 0 }}
                      transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                    >
                      <Plus className="w-8 h-8" />
                    </motion.button>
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
      </motion.nav>
    </TooltipProvider>
  );
}
