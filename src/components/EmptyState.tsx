'use client';

import { motion } from 'framer-motion';
import { FilePlus2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useUI } from '@/context/UIContext';
import { memo } from 'react';

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.15,
      delayChildren: 0.2,
    },
  },
};

const itemVariants = {
  hidden: { y: 20, opacity: 0 },
  visible: {
    y: 0,
    opacity: 1,
    transition: {
      type: 'spring',
      damping: 15,
      stiffness: 100,
    },
  },
};

const illustrationVariants = {
    initial: { y: 0 },
    animate: {
        y: [-5, 5, -5],
        transition: {
            duration: 3,
            ease: "easeInOut",
            repeat: Infinity,
        }
    }
}

const EmptyStateIllustration = () => (
    <motion.div variants={illustrationVariants} initial="initial" animate="animate">
        <svg width="120" height="120" viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M25 10C25 7.23858 27.2386 5 30 5H80L95 20V110C95 112.761 92.7614 115 90 115H30C27.2386 115 25 112.761 25 110V10Z" className="fill-card stroke-border" strokeWidth="2"/>
            <path d="M80 5L95 20H85C82.2386 20 80 17.7614 80 15V5Z" className="fill-card-foreground/10" />
            <motion.path 
                d="M40 50H80" 
                className="stroke-muted-foreground/50" 
                strokeWidth="2" 
                strokeLinecap="round" 
                variants={itemVariants} 
            />
            <motion.path 
                d="M40 65H80" 
                className="stroke-muted-foreground/50" 
                strokeWidth="2" 
                strokeLinecap="round"
                variants={itemVariants} 
            />
            <motion.path 
                d="M40 80H65" 
                className="stroke-muted-foreground/50" 
                strokeWidth="2" 
                strokeLinecap="round" 
                variants={itemVariants}
            />
        </svg>
    </motion.div>
);

function EmptyState() {
  const { startCreatingNote } = useUI();
  
  const handleCreateNote = () => {
    startCreatingNote('text');
  }

  return (
    <motion.div
      className="flex flex-col items-center justify-center text-center h-full min-h-[60vh]"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      exit="hidden"
    >
      <motion.div variants={itemVariants}>
        <EmptyStateIllustration />
      </motion.div>
      <motion.h2
        className="mt-6 text-2xl font-bold font-headline text-primary"
        variants={itemVariants}
      >
        Your notebook is empty
      </motion.h2>
      <motion.p
        className="mt-2 text-muted-foreground"
        variants={itemVariants}
      >
        Tap the button below to create your first note.
      </motion.p>
      <motion.div variants={itemVariants} className="mt-8">
        <Button size="lg" onClick={handleCreateNote}>
          <FilePlus2 className="mr-2" />
          Create Note
        </Button>
      </motion.div>
    </motion.div>
  );
}

export default memo(EmptyState);
