
'use client';

import { motion } from 'framer-motion';
import {
  ArrowLeft,
  ChevronRight,
  Palette,
  Info,
  Shield,
  Trash2,
  AppWindow,
  Vibrate,
} from 'lucide-react';
import Link from 'next/link';
import { Card } from '@/components/ui/card';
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

export default function SettingsPage() {
  const { triggerHaptic } = useHaptic();
  const { deleteAllNotes } = useContext(NoteContext);
  const { toast } = useToast();

  const handleClose = () => {
    triggerHaptic({ pattern: 'light' });
  };
  
  const handleDeleteAll = () => {
    deleteAllNotes();
    toast({
      title: 'Success',
      description: 'All your notes have been deleted.',
    });
    triggerHaptic({ pattern: 'heavy' });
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
          {/* Appearance Section */}
          <motion.section variants={sectionVariants} className="space-y-3">
            <h2 className="px-4 text-sm font-semibold tracking-wider text-muted-foreground">
              Appearance
            </h2>
            <Card className="overflow-hidden">
              <ul className="divide-y">
                <li className="p-0 transition-colors duration-200 hover:bg-accent">
                  <Link href="/profile/theme" className="flex items-center w-full p-4">
                    <Palette className="w-6 h-6 mr-4 text-primary" />
                    <div className="flex-grow">
                      <p className="font-semibold">Theme</p>
                      <p className="text-sm text-muted-foreground">Light, Dark, or System</p>
                    </div>
                    <ChevronRight className="w-5 h-5 text-muted-foreground" />
                  </Link>
                </li>
                <li className="p-0 transition-colors duration-200 hover:bg-accent">
                  <Link href="/profile/icon" className="flex items-center w-full p-4">
                    <AppWindow className="w-6 h-6 mr-4 text-primary" />
                    <div className="flex-grow">
                      <p className="font-semibold">App Icon</p>
                      <p className="text-sm text-muted-foreground">Change the app icon style</p>
                    </div>
                    <ChevronRight className="w-5 h-5 text-muted-foreground" />
                  </Link>
                </li>
              </ul>
            </Card>
          </motion.section>
          
          {/* Feedback Section */}
          <motion.section variants={sectionVariants} className="space-y-3">
            <h2 className="px-4 text-sm font-semibold tracking-wider text-muted-foreground">
              Feedback
            </h2>
            <Card className="overflow-hidden">
              <ul className="divide-y">
                <li className="p-0 transition-colors duration-200 hover:bg-accent">
                  <Link href="/profile/haptics" className="flex items-center w-full p-4">
                    <Vibrate className="w-6 h-6 mr-4 text-primary" />
                    <div className="flex-grow">
                      <p className="font-semibold">Haptics</p>
                      <p className="text-sm text-muted-foreground">Configure touch vibrations</p>
                    </div>
                    <ChevronRight className="w-5 h-5 text-muted-foreground" />
                  </Link>
                </li>
              </ul>
            </Card>
          </motion.section>

          {/* About Section */}
          <motion.section variants={sectionVariants} className="space-y-3">
            <h2 className="px-4 text-sm font-semibold tracking-wider text-muted-foreground">
              About
            </h2>
            <Card className="overflow-hidden">
              <ul className="divide-y">
                <li className="p-0">
                  <div className="flex items-center w-full p-4 cursor-default">
                    <Info className="w-6 h-6 mr-4 text-primary" />
                    <div className="flex-grow">
                      <p className="font-semibold">Version</p>
                      <p className="text-sm text-muted-foreground">1.0.0</p>
                    </div>
                  </div>
                </li>
                <li className="p-0 transition-colors duration-200 hover:bg-accent">
                  <Link href="#" className="flex items-center w-full p-4">
                    <Shield className="w-6 h-6 mr-4 text-primary" />
                    <div className="flex-grow">
                      <p className="font-semibold">Privacy Policy</p>
                      <p className="text-sm text-muted-foreground">View our policy</p>
                    </div>
                    <ChevronRight className="w-5 h-5 text-muted-foreground" />
                  </Link>
                </li>
              </ul>
            </Card>
          </motion.section>
          
          {/* Danger Zone Section */}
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
