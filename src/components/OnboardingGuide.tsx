'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from './ui/button';
import { ArrowRight, Camera, FileText, Mic, MousePointerClick, X, Check, Plus } from 'lucide-react';
import { cn } from '@/lib/utils';

const slideContent = [
  {
    illustration: <WelcomeIllustration />,
    title: 'Welcome to Walnut!',
    description: 'A simple, elegant space for your thoughts. Let\'s take a quick tour of the features.',
  },
  {
    illustration: <CreateIllustration />,
    title: 'Create Any Note',
    description: 'Tap the centered plus button to create a new text, voice, or photo note.',
  },
  {
    illustration: <EditIllustration />,
    title: 'Tap to View & Edit',
    description: 'Simply tap on any note card to open the editor, view its contents, and make changes.',
  },
  {
    illustration: <DeleteIllustration />,
    title: 'Long-Press to Delete',
    description: 'To remove a note, just press and hold on the card to bring up the delete option.',
  },
  {
    illustration: <DoneIllustration />,
    title: 'You\'re All Set!',
    description: 'Enjoy your new, clean space for ideas. Tap below to get started.',
  },
];

const variants = {
  enter: (direction: number) => ({
    x: direction > 0 ? '100%' : '-100%',
    opacity: 0,
  }),
  center: {
    zIndex: 1,
    x: 0,
    opacity: 1,
  },
  exit: (direction: number) => ({
    zIndex: 0,
    x: direction < 0 ? '100%' : '-100%',
    opacity: 0,
  }),
};

const transition = {
  x: { type: 'spring', stiffness: 300, damping: 30 },
  opacity: { duration: 0.2 },
};

export default function OnboardingGuide({ onFinish }: { onFinish: () => void }) {
  const [[page, direction], setPage] = useState([0, 0]);

  const paginate = (newDirection: number) => {
    if (page + newDirection < slideContent.length && page + newDirection >= 0) {
      setPage([page + newDirection, newDirection]);
    }
  };
  
  const isLastStep = page === slideContent.length - 1;

  return (
    <>
      <motion.div
        className="fixed inset-0 bg-background/50 z-50 backdrop-blur-sm"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.3, ease: 'circOut' }}
        aria-hidden="true"
      />

      <div className="fixed inset-0 flex items-center justify-center p-4 z-[60] pointer-events-none">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          transition={{ type: 'spring', stiffness: 400, damping: 35, delay: 0.1 }}
          className="relative flex flex-col h-full max-h-[560px] w-full max-w-sm bg-card rounded-2xl shadow-2xl pointer-events-auto overflow-hidden"
        >
          <div className="flex-grow p-6 flex flex-col justify-center items-center text-center relative">
             <AnimatePresence initial={false} custom={direction}>
              <motion.div
                key={page}
                custom={direction}
                variants={variants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={transition}
                className="absolute inset-0 p-6 flex flex-col justify-center items-center text-center gap-6"
              >
                  <div className="w-48 h-48 flex items-center justify-center">
                    {slideContent[page].illustration}
                  </div>
                  <div className="space-y-2">
                    <h2 className="text-2xl font-bold font-headline text-primary">{slideContent[page].title}</h2>
                    <p className="text-muted-foreground">{slideContent[page].description}</p>
                  </div>
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="p-6 border-t flex flex-col items-center gap-4">
            <div className="flex justify-center gap-2">
              {slideContent.map((_, i) => (
                <div
                  key={i}
                  className={cn(
                    'h-2 w-2 rounded-full bg-border transition-all duration-300',
                    i === page && 'w-4 bg-primary'
                  )}
                  onClick={() => setPage([i, i > page ? 1 : -1])}
                />
              ))}
            </div>

            <Button
              size="lg"
              className="w-full"
              onClick={() => (isLastStep ? onFinish() : paginate(1))}
            >
              {isLastStep ? 'Get Started' : 'Next'}
              {isLastStep ? <Check className="ml-2" /> : <ArrowRight className="ml-2" />}
            </Button>
          </div>
        </motion.div>
      </div>
    </>
  );
}


// Illustrations
const illustrationVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.1
    },
  },
};

const pathVariants = {
  hidden: { opacity: 0, y: 10 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      type: 'spring',
      stiffness: 200,
      damping: 15,
    },
  },
};

function WelcomeIllustration() {
  return (
    <motion.div
      variants={illustrationVariants}
      initial="hidden"
      animate="visible"
    >
      <motion.svg
        width="150"
        height="150"
        viewBox="0 0 150 150"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <motion.g variants={pathVariants}>
          <path
            d="M35 15C35 11.6863 37.6863 9 41 9H95L115 29V135C115 138.314 112.314 141 109 141H41C37.6863 141 35 138.314 35 135V15Z"
            className="fill-card-foreground/5 stroke-border"
            strokeWidth="2"
          />
          <path
            d="M95 9L115 29H100C97.2386 29 95 26.7614 95 24V9Z"
            className="fill-card-foreground/10"
          />
        </motion.g>
        <motion.path
          d="M55 60H95"
          className="stroke-muted-foreground/30"
          strokeWidth="2"
          strokeLinecap="round"
          variants={pathVariants}
        />
        <motion.path
          d="M55 80H95"
          className="stroke-muted-foreground/30"
          strokeWidth="2"
          strokeLinecap="round"
          variants={pathVariants}
        />
        <motion.path
          d="M55 100H80"
          className="stroke-muted-foreground/30"
          strokeWidth="2"
          strokeLinecap="round"
          variants={pathVariants}
        />
      </motion.svg>
    </motion.div>
  );
}

function CreateIllustration() {
  const icons = [
    { component: Camera,   key: 'camera', pos: { y: -75, x: 0 } },
    { component: Mic,      key: 'mic',    pos: { y: -10, x: -70 } },
    { component: FileText, key: 'text',   pos: { y: -10, x: 70 } },
  ];
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    let openTimeout: NodeJS.Timeout;
    let mainInterval: NodeJS.Timeout;

    const sequence = () => {
      setIsOpen(true);
      openTimeout = setTimeout(() => setIsOpen(false), 1800);
    };

    const initialTimeout = setTimeout(() => {
      sequence(); // First run
      mainInterval = setInterval(sequence, 3000); // Subsequent runs
    }, 500);

    return () => {
      clearTimeout(initialTimeout);
      clearInterval(mainInterval);
      clearTimeout(openTimeout);
    };
  }, []);

  return (
    <div className="relative w-48 h-48 flex items-center justify-center">
        {icons.map((item, i) => (
          <motion.div
            key={item.key}
            className="absolute w-14 h-14 bg-secondary text-secondary-foreground rounded-lg flex items-center justify-center shadow-md"
            initial={{ opacity: 0, scale: 0.5 }}
            animate={isOpen ? {
              opacity: 1, scale: 1, y: item.pos.y, x: item.pos.x,
              transition: { type: 'spring', stiffness: 400, damping: 18, delay: i * 0.05 }
            } : {
              opacity: 0, scale: 0.5, y: 0, x: 0,
              transition: { type: 'spring', stiffness: 400, damping: 20, delay: (icons.length - 1 - i) * 0.05 }
            }}
          >
            <item.component size={32} />
          </motion.div>
        ))}
      <motion.button
        className="relative z-10 w-20 h-20 rounded-full bg-primary text-primary-foreground flex items-center justify-center shadow-lg"
        aria-hidden="true"
        animate={{ rotate: isOpen ? 225 : 0 }}
        transition={{ type: 'spring', stiffness: 300, damping: 20 }}
      >
        <Plus size={40} />
      </motion.button>
    </div>
  );
}

function EditIllustration() {
  const [isExpanded, setIsExpanded] = useState(false);

  useEffect(() => {
    const sequence = () => {
      setIsExpanded(false);
      setTimeout(() => setIsExpanded(true), 1500);
    };
    const interval = setInterval(sequence, 3000);
    sequence();
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="relative w-48 h-48 flex items-center justify-center">
      <AnimatePresence>
        {!isExpanded && (
          <motion.div
            layoutId="edit-card"
            className="w-32 absolute bg-card rounded-lg border p-4 shadow-md"
            style={{ top: '30%' }}
            exit={{ opacity: 0, transition: { duration: 0.1 } }}
          >
            <motion.div layout="position" className="w-full h-2 rounded bg-muted-foreground/30 mb-2"></motion.div>
            <motion.div layout="position" className="w-3/4 h-2 rounded bg-muted-foreground/20"></motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            layoutId="edit-card"
            className="w-48 h-64 bg-card rounded-lg border p-4 shadow-md flex flex-col"
            transition={{ type: 'spring', stiffness: 400, damping: 30 }}
          >
            <motion.div className="flex-shrink-0 border-b pb-2 mb-2 flex items-center">
              <div className="w-6 h-6 rounded-full bg-muted mr-2"></div>
              <div className="w-1/2 h-2 rounded bg-muted-foreground/30"></div>
            </motion.div>
            <motion.div className="space-y-2 flex-grow" initial={{opacity: 0}} animate={{opacity: 1, transition: {delay: 0.2}}}>
              <div className="w-full h-2 rounded bg-muted-foreground/20"></div>
              <div className="w-full h-2 rounded bg-muted-foreground/20"></div>
              <div className="w-3/4 h-2 rounded bg-muted-foreground/20"></div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      
      <motion.div
        className="absolute"
        style={{ top: '60%', left: '45%' }}
        initial={{ opacity: 0, scale: 0 }}
        animate={{ 
          opacity: [0, 1, 1, 1, 0], 
          scale: [0, 1, 0.9, 0.9, 0],
        }}
        transition={{ duration: 1.5, times: [0, 0.1, 0.2, 0.9, 1], delay: 0.8 }}
      >
          <MousePointerClick size={32} className="text-primary" />
      </motion.div>
    </div>
  )
}

function DeleteIllustration() {
  const [status, setStatus] = useState('idle'); // 'idle', 'pressing', 'showingDelete'

  useEffect(() => {
    let timeout1: NodeJS.Timeout, timeout2: NodeJS.Timeout, mainInterval: NodeJS.Timeout;

    const sequence = () => {
      setStatus('idle');
      timeout1 = setTimeout(() => setStatus('pressing'), 800);
      timeout2 = setTimeout(() => setStatus('showingDelete'), 800 + 700);
    };

    mainInterval = setInterval(sequence, 3000);
    sequence(); // Initial call

    return () => {
      clearInterval(mainInterval);
      clearTimeout(timeout1);
      clearTimeout(timeout2);
    };
  }, []);

  return (
    <div className="relative w-40 h-40 flex items-center justify-center">
      <motion.div
        className="absolute"
        animate={{ scale: status !== 'idle' ? 0.95 : 1 }}
        transition={{ type: 'spring', stiffness: 300, damping: 15 }}
      >
        <div className="p-4 bg-card rounded-lg border w-32 shadow-md relative">
          <div className="w-full h-2 rounded bg-muted-foreground/30 mb-2"></div>
          <div className="w-3/4 h-2 rounded bg-muted-foreground/20"></div>

          <AnimatePresence>
            {status === 'showingDelete' && (
              <motion.div 
                className="absolute -top-2 -right-2 z-10 w-8 h-8 rounded-full bg-destructive flex items-center justify-center shadow-lg"
                initial={{ scale: 0.5, opacity: 0 }}
                animate={{ scale: 1, opacity: 1, transition: { type: 'spring', stiffness: 500, damping: 20 } }}
              >
                <X size={20} className="text-destructive-foreground" />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
      
      <motion.div 
        className="absolute top-[60%] left-[45%]"
        initial={false}
        animate={status === 'pressing' ? { opacity: 1, scale: [1, 0.9, 0.9] } : { opacity: 0, scale: 1 }}
        transition={{ duration: 0.7, times: [0, 0.3, 1] }}
      >
        <MousePointerClick size={32} className="text-primary" />
      </motion.div>
    </div>
  );
}

function DoneIllustration() {
  return (
    <motion.div
      className="w-32 h-32"
      initial="hidden"
      animate="visible"
      variants={{
        hidden: { opacity: 0 },
        visible: { 
          opacity: 1,
          transition: { type: 'spring', stiffness: 200, damping: 20 }
        },
      }}
    >
      <svg viewBox="0 0 100 100" className="w-full h-full">
        <motion.circle 
          cx="50" 
          cy="50" 
          r="48" 
          className="stroke-primary/30 fill-primary/20" 
          strokeWidth="4" 
          variants={{
            hidden: { scale: 0 },
            visible: { scale: 1, transition: { type: 'spring', duration: 0.5, bounce: 0.4 } }
          }}
        />
        <motion.path
          d="M25 50 L45 70 L75 30"
          fill="transparent"
          strokeWidth="8"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="stroke-primary"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.4, ease: 'easeInOut', delay: 0.3 }}
        />
      </svg>
    </motion.div>
  );
}
