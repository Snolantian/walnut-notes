"use client";

import { Home, Plus, User, FileText, Mic, Camera, Sparkles } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useUI } from '@/context/UIContext';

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

const navContainerVariants = {
  visible: {
    y: 0,
    transition: { type: 'spring', stiffness: 400, damping: 40 }
  },
  hidden: {
    y: 100,
    transition: { type: 'spring', stiffness: 400, damping: 40, delay: 0.05 }
  }
};

const fabVariants = {
  visible: {
    scale: 1,
    opacity: 1,
    transition: { type: 'spring', stiffness: 500, damping: 30 }
  },
  hidden: {
    scale: 0.5,
    opacity: 0,
    transition: { type: 'spring', stiffness: 500, damping: 30, delay: 0.05 }
  }
};

export default function BottomNavBar() {
  const pathname = usePathname();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { isNoteEditorOpen } = useUI();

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
    <>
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
        animate={isNoteEditorOpen ? 'hidden' : 'visible'}
        initial="visible"
      >
        <div className="grid h-full max-w-lg grid-cols-3 mx-auto">
          {navItems.map((item) => {
            if (item.label === 'Create') {
              return (
                <div key={item.label} className="flex items-center justify-center">
                  <motion.div
                    className="relative -top-6"
                    variants={fabVariants}
                    style={{ pointerEvents: isNoteEditorOpen ? 'none' : 'auto' }}
                  >
                    <AnimatePresence>
                      {isMenuOpen && creationMenuItems.map((menuItem, index) => (
                        <motion.div
                          key={menuItem.href}
                          className="absolute bottom-0 left-1/2 -translate-x-1/2 flex flex-col-reverse items-center gap-2"
                          custom={index}
                          initial={{ y: 20, opacity: 0 }}
                          animate={{
                            y: `-${6.5 + (creationMenuItems.length - 1 - index) * 6}rem`,
                            opacity: 1,
                            transition: {
                              type: 'spring',
                              stiffness: 400,
                              damping: 25,
                              delay: index * 0.05,
                            },
                          }}
                          exit={{
                            y: 20,
                            opacity: 0,
                            transition: {
                              type: 'spring',
                              stiffness: 400,
                              damping: 25,
                              delay: (creationMenuItems.length - 1 - index) * 0.05,
                            },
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
                        </motion.div>
                      ))}
                    </AnimatePresence>
                    
                    <motion.button
                      onClick={toggleMenu}
                      aria-label={isMenuOpen ? "Close menu" : "Create new note"}
                      aria-expanded={isMenuOpen}
                      className="relative z-10 flex items-center justify-center w-16 h-16 rounded-full bg-primary text-primary-foreground shadow-lg hover:scale-110 active:scale-95"
                      animate={{ scale: isMenuOpen ? 1.05 : 1 }}
                      transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                    >
                      <motion.div
                        animate={{ rotate: isMenuOpen ? 225 : 0 }}
                        transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                      >
                        <Plus className="w-8 h-8" />
                      </motion.div>
                    </motion.button>
                  </motion.div>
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
    </>
  );
}
