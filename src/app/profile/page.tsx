'use client';

import { motion } from 'framer-motion';
import {
  ArrowLeft,
  ChevronRight,
  Palette,
  Waves,
  Info,
  Shield,
  Trash2,
  AppWindow,
} from 'lucide-react';
import Link from 'next/link';
import { Card } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Button } from '@/components/ui/button';
import { useHaptic } from '@/context/HapticContext';
import { useContext } from 'react';
import { NoteContext } from '@/context/NoteContext';
import { useToast } from '@/hooks/use-toast';
import HoldToDeleteButton from '@/components/HoldToDeleteButton';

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

const settingsSections = [
  {
    title: 'Appearance',
    items: [
      {
        icon: Palette,
        title: 'Theme',
        description: 'Light, Dark, or System',
        action: 'navigate' as const,
        href: '/profile/theme',
      },
      {
        icon: AppWindow,
        title: 'App Icon',
        description: 'Change the app icon style',
        action: 'navigate' as const,
        href: '/profile/icon',
      },
    ],
  },
  {
    title: 'Feedback',
    items: [
      {
        icon: Waves,
        title: 'Haptic Feedback',
        description: 'Enable touch vibrations',
        action: 'haptic_switch' as const,
        href: '#',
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
        href: '#',
      },
      {
        icon: Shield,
        title: 'Privacy Policy',
        description: 'View our policy',
        action: 'navigate' as const,
        href: '#',
      },
    ],
  },
];

export default function SettingsPage() {
  const { triggerHaptic, isHapticEnabled, setIsHapticEnabled } = useHaptic();
  const { deleteAllNotes } = useContext(NoteContext);
  const { toast } = useToast();

  const handleClose = () => {
    triggerHaptic(10);
  };
  
  const handleHapticToggle = (enabled: boolean) => {
    setIsHapticEnabled(enabled);
    if (enabled && typeof window !== 'undefined' && navigator.vibrate) {
      navigator.vibrate(50);
    }
  };

  const handleDeleteAll = () => {
    deleteAllNotes();
    toast({
      title: 'Success',
      description: 'All your notes have been deleted.',
    });
    triggerHaptic([50, 0, 50]);
  };

  return (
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
          <h1 className="flex-1 text-lg font-bold text-center sm:text-xl font-headline">Settings</h1>
          <div className="w-8"></div>
        </motion.header>

        <motion.main
          className="flex-grow p-4 pt-6 space-y-6 sm:p-6"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          {settingsSections.map((section) => (
            <motion.section key={section.title} variants={sectionVariants} className="space-y-3">
              <h2 className="px-4 text-sm font-semibold tracking-wider text-muted-foreground">
                {section.title}
              </h2>
              <Card className="overflow-hidden">
                <ul className="divide-y">
                  {section.items.map((item) => (
                     <li
                      key={item.title}
                      className="p-0 transition-colors duration-200 hover:bg-accent"
                    >
                      {item.action === 'navigate' ? (
                        <Link href={item.href || '#'} className="flex items-center w-full p-4">
                          <item.icon className="w-6 h-6 mr-4 text-primary" />
                          <div className="flex-grow">
                            <p className="font-semibold">{item.title}</p>
                            {item.description && (
                              <p className="text-sm text-muted-foreground">{item.description}</p>
                            )}
                          </div>
                          <ChevronRight className="w-5 h-5 text-muted-foreground" />
                        </Link>
                      ) : (
                        <div className="flex items-center w-full p-4 cursor-pointer">
                          <item.icon className="w-6 h-6 mr-4 text-primary" />
                          <div className="flex-grow">
                            <p className="font-semibold">{item.title}</p>
                            {item.description && (
                              <p className="text-sm text-muted-foreground">{item.description}</p>
                            )}
                          </div>
                          {item.action === 'haptic_switch' && (
                            <Switch
                              checked={isHapticEnabled}
                              onCheckedChange={handleHapticToggle}
                            />
                          )}
                        </div>
                      )}
                    </li>
                  ))}
                </ul>
              </Card>
            </motion.section>
          ))}
            <motion.section variants={sectionVariants} className="space-y-3">
               <h2 className="px-4 text-sm font-semibold tracking-wider text-destructive">
                Danger Zone
              </h2>
              <Card className="p-4 flex flex-col sm:flex-row items-center justify-between bg-destructive/10 border-destructive/20 gap-4">
                <div className='flex-grow'>
                  <p className="font-semibold text-destructive">Delete All Notes</p>
                  <p className="text-sm text-destructive/80">This action is permanent. Hold to confirm.</p>
                </div>
                <HoldToDeleteButton onConfirm={handleDeleteAll}>
                  <Trash2 size={24} />
                </HoldToDeleteButton>
              </Card>
            </motion.section>
        </motion.main>
      </div>
    </motion.div>
  );
}
