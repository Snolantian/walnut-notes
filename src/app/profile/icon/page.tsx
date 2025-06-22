'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Check, AppWindow, Circle, Square } from 'lucide-react';
import Link from 'next/link';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useHaptic } from '@/context/HapticContext';
import { cn } from '@/lib/utils';
import Image from 'next/image';

const iconOptions = [
  { id: 'default', name: 'Default', icon: AppWindow, src: '/icon.svg' },
  { id: 'square', name: 'Square', icon: Square, src: '/icon-square.svg' },
  { id: 'circle', name: 'Circle', icon: Circle, src: '/icon-circle.svg' },
];

const manifestPaths: { [key: string]: string } = {
  default: '/manifest-default.webmanifest',
  square: '/manifest-square.webmanifest',
  circle: '/manifest-circle.webmanifest',
};

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      type: 'spring',
      damping: 20,
      stiffness: 200,
    },
  },
};

export default function AppIconPage() {
  const { triggerHaptic } = useHaptic();
  const [selectedIcon, setSelectedIcon] = useState('default');
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const storedIcon = localStorage.getItem('app-icon');
    if (storedIcon && iconOptions.some(i => i.id === storedIcon)) {
      setSelectedIcon(storedIcon);
    }
  }, []);

  const handleIconChange = (iconId: string) => {
    setSelectedIcon(iconId);
    localStorage.setItem('app-icon', iconId);
    triggerHaptic(10);
    
    // Update icons and manifest in the DOM immediately
    const iconPath = iconOptions.find(i => i.id === iconId)?.src || '/icon.svg';
    const manifestPath = manifestPaths[iconId] || manifestPaths['default'];

    let faviconLink: HTMLLinkElement | null = document.querySelector("link[rel='icon']");
    if (faviconLink) {
      faviconLink.href = iconPath;
    }

    let appleTouchIconLink: HTMLLinkElement | null = document.querySelector("link[rel='apple-touch-icon']");
    if (appleTouchIconLink) {
      appleTouchIconLink.href = iconPath;
    }

    let manifestLink: HTMLLinkElement | null = document.querySelector("link[rel='manifest']");
    if (manifestLink) {
      manifestLink.href = manifestPath;
    }
  };

  if (!mounted) {
    return null;
  }
  
  return (
    <motion.div
      initial={{ opacity: 0, x: '100%' }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: '100%' }}
      transition={{ type: 'spring', stiffness: 400, damping: 40 }}
      className="flex flex-col min-h-screen bg-background"
    >
      <motion.header
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 300, damping: 30, delay: 0.1 }}
        className="sticky top-0 z-10 flex items-center p-4 border-b bg-background/80 backdrop-blur-sm"
      >
        <Button asChild variant="ghost" size="icon" className="-ml-2">
          <Link href="/profile">
            <ArrowLeft />
          </Link>
        </Button>
        <h1 className="flex-1 text-lg font-bold text-center sm:text-xl font-headline">App Icon</h1>
        <div className="w-8"></div>
      </motion.header>

      <motion.main
        className="flex-grow p-4 pt-6 space-y-4 sm:p-6"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        <motion.p variants={itemVariants} className="px-4 text-sm text-center text-muted-foreground">
          Choose an icon for your browser tab and home screen.
        </motion.p>
         <motion.div variants={itemVariants}>
            <Card className="overflow-hidden">
                <ul className="divide-y">
                {iconOptions.map((option) => (
                    <motion.li
                    key={option.id}
                    whileTap={{ scale: 0.97, transition: { type: 'spring', stiffness: 500, damping: 20 } }}
                    >
                    <button
                        onClick={() => handleIconChange(option.id)}
                        className="flex items-center w-full p-4 text-left transition-colors duration-200 cursor-pointer hover:bg-accent"
                    >
                        <div className="w-8 h-8 mr-4 flex items-center justify-center">
                            <Image src={option.src} alt={`${option.name} icon preview`} width={32} height={32} />
                        </div>
                        <span className="flex-grow font-semibold">{option.name}</span>
                        {selectedIcon === option.id && (
                        <motion.div
                            layoutId="icon-checkmark"
                            initial={{ opacity: 0, scale: 0.5 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                        >
                            <Check className="w-5 h-5 text-primary" />
                        </motion.div>
                        )}
                    </button>
                    </motion.li>
                ))}
                </ul>
            </Card>
        </motion.div>
        <motion.p variants={itemVariants} className="px-4 text-xs text-center text-muted-foreground">
          Note: For an already installed app, the home screen icon might not update immediately. You may need to re-add the app to your home screen.
        </motion.p>
      </motion.main>
    </motion.div>
  );
}
