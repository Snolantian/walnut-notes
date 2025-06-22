'use client';

import { motion } from 'framer-motion';
import {
  ArrowLeft,
  ChevronRight,
  Palette,
  Moon,
  Bell,
  Info,
  Shield,
} from 'lucide-react';
import Link from 'next/link';
import { Card } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Button } from '@/components/ui/button';

// Animation Variants
const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.08,
    },
  },
};

const sectionVariants = {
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


// Data Structure for Settings
const settingsSections = [
  {
    title: 'Appearance',
    items: [
      {
        icon: Palette,
        title: 'Theme',
        description: 'Customize the look and feel',
        action: 'navigate' as const,
      },
      {
        icon: Moon,
        title: 'Dark Mode',
        description: 'Toggle between light and dark themes',
        action: 'switch' as const,
      },
    ],
  },
  {
    title: 'Notifications',
    items: [
      {
        icon: Bell,
        title: 'Push Notifications',
        description: 'Enable or disable alerts',
        action: 'switch' as const,
      },
    ],
  },
  {
    title: 'About',
    items: [
      {
        icon: Info,
        title: 'Version',
        description: '1.0.0',
        action: 'none' as const,
      },
      {
        icon: Shield,
        title: 'Privacy Policy',
        description: 'View our policy',
        action: 'navigate' as const,
      },
    ],
  },
];

export default function SettingsPage() {
  const handleClose = () => {
    if (typeof window !== 'undefined' && navigator.vibrate) {
      navigator.vibrate(10); // Light haptic tick on close
    }
  };

  return (
    // This wrapper handles the new page exit animation,
    // and a simple fade-in for entry, letting the children handle their detailed entry animations.
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{
        x: '100%',
        opacity: 0,
        transition: {
          type: 'spring',
          stiffness: 400,
          damping: 40,
        },
      }}
      transition={{ ease: 'easeInOut', duration: 0.3 }}
    >
      <div className="flex flex-col min-h-screen bg-background">
        {/* Animated Header */}
        <motion.header
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 300, damping: 30, delay: 0.1 }}
          className="sticky top-0 z-10 flex items-center p-4 border-b bg-background/80 backdrop-blur-sm"
        >
          <Button asChild variant="ghost" size="icon" className="-ml-2" onClick={handleClose}>
            <Link href="/">
              <ArrowLeft />
            </Link>
          </Button>
          <h1 className="flex-1 text-xl font-bold text-center font-headline">Settings</h1>
          <div className="w-8"></div> {/* Spacer to keep title centered */}
        </motion.header>

        {/* Animated list of settings sections */}
        <motion.main
          className="flex-grow p-4 pt-6 space-y-6 sm:p-6"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          {settingsSections.map((section) => (
            <motion.section key={section.title} variants={sectionVariants} className="space-y-3">
              {/* Pill-style Header */}
              <h2 className="px-4 text-sm font-semibold tracking-wider text-muted-foreground">
                {section.title}
              </h2>

              {/* Card containing the setting items */}
              <Card className="overflow-hidden">
                <ul className="divide-y">
                  {section.items.map((item) => (
                    <li
                      key={item.title}
                      className="flex items-center p-4 transition-colors duration-200 cursor-pointer hover:bg-accent"
                    >
                      <item.icon className="w-6 h-6 mr-4 text-primary" />
                      <div className="flex-grow">
                        <p className="font-semibold">{item.title}</p>
                        {item.description && (
                          <p className="text-sm text-muted-foreground">
                            {item.description}
                          </p>
                        )}
                      </div>
                      {item.action === 'navigate' && (
                        <ChevronRight className="w-5 h-5 text-muted-foreground" />
                      )}
                      {item.action === 'switch' && <Switch />}
                    </li>
                  ))}
                </ul>
              </Card>
            </motion.section>
          ))}
        </motion.main>
      </div>
    </motion.div>
  );
}
