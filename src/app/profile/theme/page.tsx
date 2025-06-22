'use client';

import { useTheme } from 'next-themes';
import { motion } from 'framer-motion';
import { ArrowLeft, Check, Sun, Moon, Laptop, Paintbrush } from 'lucide-react';
import Link from 'next/link';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useEffect, useState } from 'react';
import { useHaptic } from '@/context/HapticContext';

const baseThemeOptions = [
  { name: 'Light', theme: 'light', icon: Sun },
  { name: 'Dark', theme: 'dark', icon: Moon },
  { name: 'System', theme: 'system', icon: Laptop },
];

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

export default function ThemePage() {
  const { theme, setTheme } = useTheme();
  const { triggerHaptic } = useHaptic();
  const [mounted, setMounted] = useState(false);
  const [isMaterialYouSupported, setIsMaterialYouSupported] = useState(false);

  useEffect(() => {
    setMounted(true);
    // Material You support is indicated by the presence of specific CSS variables provided by the browser
    if (typeof window !== 'undefined' && window.getComputedStyle(document.documentElement).getPropertyValue('--sys-color-primary')) {
      setIsMaterialYouSupported(true);
    }
  }, []);

  const themeOptions = isMaterialYouSupported
    ? [...baseThemeOptions, { name: 'Material You', theme: 'material', icon: Paintbrush }]
    : baseThemeOptions;

  const handleThemeChange = (newTheme: string) => {
    setTheme(newTheme);
    triggerHaptic(10);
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
        <h1 className="flex-1 text-lg font-bold text-center sm:text-xl font-headline">Theme</h1>
        <div className="w-8"></div>
      </motion.header>

      <motion.main
        className="flex-grow p-4 pt-6 space-y-4 sm:p-6"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        <motion.div variants={itemVariants}>
          <Card className="overflow-hidden">
            <ul className="divide-y">
              {themeOptions.map((option) => (
                <motion.li
                  key={option.theme}
                  whileTap={{ scale: 0.97, transition: { type: 'spring', stiffness: 500, damping: 20 } }}
                >
                  <button
                    onClick={() => handleThemeChange(option.theme)}
                    className="flex items-center w-full p-4 text-left transition-colors duration-200 cursor-pointer hover:bg-accent"
                  >
                    <option.icon className="w-6 h-6 mr-4 text-primary" />
                    <span className="flex-grow font-semibold">{option.name}</span>
                    {theme === option.theme && (
                      <motion.div
                        layoutId="theme-checkmark"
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
      </motion.main>
    </motion.div>
  );
}
