
'use client';

import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from './ui/button';
import { ArrowRight, Camera, FileText, Mic, MousePointerClick, X, Check, Plus, ArrowLeft, Download } from 'lucide-react';
import { cn } from '@/lib/utils';
import { usePWA } from '@/context/PWAContext';

const slideContentData = [
  {
    id: 'welcome',
    illustration: <WelcomeIllustration />,
    title: 'Welcome to Walnut!',
    description: 'A simple, elegant space for your thoughts. Let\'s take a quick tour of the features.',
  },
  {
    id: 'create',
    illustration: <CreateIllustration />,
    title: 'Create Any Note',
    description: 'Tap the centered plus button to create a new text, voice, or photo note.',
  },
  {
    id: 'edit',
    illustration: <EditIllustration />,
    title: 'Tap to View & Edit',
    description: 'Simply tap on any note card to open the editor, view its contents, and make changes.',
  },
  {
    id: 'delete',
    illustration: <DeleteIllustration />,
    title: 'Long-Press to Delete',
    description: 'To remove a note, just press and hold on the card to bring up the delete option.',
  },
  {
    id: 'install',
    illustration: <InstallIllustration />,
    title: 'Install the App',
    description: 'For the best experience, add Walnut to your home screen for quick access.',
    isInstall: true,
  },
  {
    id: 'done',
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
  const { canInstall, promptInstall } = usePWA();

  const slideContent = useMemo(() => {
    return slideContentData.filter(slide => {
      if (slide.id === 'install' && !canInstall) {
        return false;
      }
      return true;
    });
  }, [canInstall]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onFinish();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [onFinish]);


  const paginate = (newDirection: number) => {
    if (page + newDirection < slideContent.length && page + newDirection >= 0) {
      setPage([page + newDirection, newDirection]);
    }
  };
  
  const currentSlide = slideContent[page];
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
          className="relative flex flex-col h-full max-h-[580px] sm:max-h-[560px] w-full max-w-sm bg-card rounded-2xl shadow-2xl pointer-events-auto overflow-hidden"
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
                    {currentSlide.illustration}
                  </div>
                  <div className="space-y-2">
                    <h2 className="text-2xl font-bold font-headline text-primary">{currentSlide.title}</h2>
                    <p className="text-muted-foreground">{currentSlide.description}</p>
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
                    'h-2 w-2 rounded-full bg-border transition-all duration-300 cursor-pointer',
                    i === page && 'w-4 bg-primary'
                  )}
                  onClick={() => setPage([i, i > page ? 1 : -1])}
                />
              ))}
            </div>

            <Button
              size="lg"
              className="w-full"
              onClick={() => {
                if (currentSlide.isInstall) {
                  promptInstall();
                  paginate(1);
                } else if (isLastStep) {
                  onFinish();
                } else {
                  paginate(1);
                }
              }}
            >
              {currentSlide.isInstall ? 'Install & Continue' : isLastStep ? 'Get Started' : 'Next'}
              {currentSlide.isInstall ? <Download className="ml-2" /> : isLastStep ? <Check className="ml-2" /> : <ArrowRight className="ml-2" />}
            </Button>
            {currentSlide.isInstall && (
              <Button variant="ghost" size="sm" onClick={() => paginate(1)}>
                Maybe later
              </Button>
            )}
          </div>
        </motion.div>
      </div>
    </>
  );
}

// Illustrations
const illustrationContainerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      delayChildren: 0.2,
      staggerChildren: 0.1,
      type: 'spring',
    },
  },
};

const pathVariants = {
  hidden: { opacity: 0, y: 10, scale: 0.95 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { type: 'spring', stiffness: 300, damping: 20 },
  },
};

function WelcomeIllustration() {
  return (
    <motion.div 
      className="w-full h-full flex items-center justify-center"
      variants={illustrationContainerVariants}
      initial="hidden"
      animate="visible"
    >
      <motion.svg width="150" height="150" viewBox="0 0 150 150" fill="none" xmlns="http://www.w3.org/2000/svg">
        <motion.g variants={pathVariants}>
          <path d="M35 15C35 11.6863 37.6863 9 41 9H95L115 29V135C115 138.314 112.314 141 109 141H41C37.6863 141 35 138.314 35 135V15Z" className="fill-card-foreground/5 stroke-border" strokeWidth="2"/>
          <path d="M95 9L115 29H100C97.2386 29 95 26.7614 95 24V9Z" className="fill-card-foreground/10"/>
        </motion.g>
        <motion.path d="M55 60H95" className="stroke-muted-foreground/30" strokeWidth="2" strokeLinecap="round" variants={pathVariants}/>
        <motion.path d="M55 80H95" className="stroke-muted-foreground/30" strokeWidth="2" strokeLinecap="round" variants={pathVariants}/>
        <motion.path d="M55 100H80" className="stroke-muted-foreground/30" strokeWidth="2" strokeLinecap="round" variants={pathVariants}/>
      </motion.svg>
    </motion.div>
  );
}

function CreateIllustration() {
  const icons = [
    { component: Camera, key: 'camera', pos: { y: -70, x: 0 } },
    { component: Mic, key: 'mic', pos: { y: -5, x: -65 } },
    { component: FileText, key: 'text', pos: { y: -5, x: 65 } },
  ];
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const sequence = () => {
      setIsOpen(true);
      setTimeout(() => setIsOpen(false), 2000);
    };
    const intervalId = setInterval(sequence, 3500);
    setTimeout(sequence, 500);
    return () => clearInterval(intervalId);
  }, []);

  return (
    <div className="relative w-48 h-48 flex items-center justify-center scale-90">
      <AnimatePresence>
        {isOpen && icons.map((item, i) => (
          <motion.div
            key={item.key}
            className="absolute w-14 h-14 bg-secondary text-secondary-foreground rounded-lg flex items-center justify-center shadow-md"
            initial={{ opacity: 0, scale: 0.5, y: 0, x: 0 }}
            animate={{
              opacity: 1, scale: 1, y: item.pos.y, x: item.pos.x,
              transition: { type: 'spring', stiffness: 400, damping: 20, delay: i * 0.05 }
            }}
            exit={{
              opacity: 0, scale: 0.5, y: 0, x: 0,
              transition: { type: 'spring', stiffness: 400, damping: 20, delay: (icons.length - 1 - i) * 0.05 }
            }}
          >
            <item.component size={28} />
          </motion.div>
        ))}
      </AnimatePresence>
      <motion.button
        className="relative z-10 w-16 h-16 rounded-full bg-primary text-primary-foreground flex items-center justify-center shadow-lg"
        aria-hidden="true"
        animate={{ rotate: isOpen ? 225 : 0 }}
        transition={{ type: 'spring', stiffness: 300, damping: 20 }}
      >
        <Plus size={32} />
      </motion.button>
    </div>
  );
}

function EditIllustration() {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isTapping, setIsTapping] = useState(false);

  useEffect(() => {
    const sequence = () => {
      setIsExpanded(false);
      setIsTapping(false);
      setTimeout(() => setIsTapping(true), 800);
      setTimeout(() => {
        setIsTapping(false);
        setIsExpanded(true);
      }, 1500);
    };
    const interval = setInterval(sequence, 4000);
    sequence();
    return () => clearInterval(interval);
  }, []);

  const spring = { type: 'spring', stiffness: 400, damping: 30, mass: 1 };

  return (
    <div className="relative flex h-64 w-48 items-center justify-center scale-90">
      <motion.div
        layout
        transition={spring}
        className={cn(
          'absolute flex flex-col rounded-lg border bg-card p-4 shadow-md overflow-hidden',
          isExpanded ? 'h-64 w-48' : 'h-auto w-32'
        )}
      >
        <motion.div layout="position" className="flex-shrink-0 flex items-center gap-2">
          <motion.div
            animate={{ opacity: isExpanded ? 1 : 0, width: isExpanded ? '1rem' : 0 }}
            transition={{ ...spring, delay: isExpanded ? 0.1 : 0 }}
          >
            <ArrowLeft size={16} className="text-muted-foreground" />
          </motion.div>
          <motion.div
            layout
            transition={spring}
            className="h-4 rounded bg-muted-foreground/30"
            style={{ width: isExpanded ? '50%' : '100%' }}
          ></motion.div>
        </motion.div>
        
        <motion.div 
            layout="position"
            className="border-b mt-2"
            animate={{ opacity: isExpanded ? 1 : 0, y: isExpanded ? 0 : -8 }}
            transition={{ ...spring, delay: isExpanded ? 0.1 : 0 }}
        ></motion.div>

        <motion.div layout="position" className="flex-grow space-y-2 pt-2">
          <motion.div
            layout="position"
            transition={spring}
            className="h-2 rounded bg-muted-foreground/20"
            style={{ width: isExpanded ? '100%' : '75%' }}
          ></motion.div>
          
          <motion.div
            animate={{ opacity: isExpanded ? 1 : 0 }}
            transition={{ ...spring, delay: isExpanded ? 0.2 : 0 }}
            className="h-2 w-full rounded bg-muted-foreground/20"
          ></motion.div>
          <motion.div
            animate={{ opacity: isExpanded ? 1 : 0 }}
            transition={{ ...spring, delay: isExpanded ? 0.25 : 0 }}
            className="h-2 w-3/4 rounded bg-muted-foreground/20"
          ></motion.div>
        </motion.div>
      </motion.div>

      <motion.div
        className="absolute"
        style={{ top: '55%', left: '45%' }}
        animate={{
          opacity: isTapping ? 1 : 0,
          scale: isTapping ? [1, 0.9, 1] : 1,
        }}
        transition={{
          opacity: { duration: 0.2 },
          scale: { duration: 0.3, times: [0, 0.5, 1] },
        }}
      >
        <MousePointerClick size={32} className="text-primary" />
      </motion.div>
    </div>
  );
}


function DeleteIllustration() {
  const [status, setStatus] = useState('idle');

  useEffect(() => {
    const sequence = () => {
      setStatus('idle');
      setTimeout(() => setStatus('pressing'), 800);
      setTimeout(() => setStatus('showingDelete'), 1800);
    };
    const interval = setInterval(sequence, 3500);
    sequence();
    return () => clearInterval(interval);
  }, []);

  const isPressing = status === 'pressing' || status === 'showingDelete';

  return (
    <div className="relative w-40 h-40 flex items-center justify-center">
      <motion.div
        className="absolute"
        animate={{ scale: isPressing ? 0.95 : 1 }}
        transition={{ type: 'spring', stiffness: 300, damping: 15 }}
      >
        <div className="p-4 bg-card rounded-lg border w-32 shadow-md relative">
          <div className="w-full h-4 rounded bg-muted-foreground/30 mb-2"></div>
          <div className="w-3/4 h-2 rounded bg-muted-foreground/20"></div>

          <AnimatePresence>
            {status === 'showingDelete' && (
              <motion.div 
                className="absolute top-1.5 right-1.5 z-10 w-8 h-8 rounded-full bg-destructive flex items-center justify-center shadow-lg"
                initial={{ scale: 0.5, opacity: 0 }}
                animate={{ scale: 1, opacity: 1, transition: { type: 'spring', stiffness: 500, damping: 20 } }}
                exit={{ scale: 0.5, opacity: 0 }}
              >
                <X size={20} className="text-destructive-foreground" />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
      
      <motion.div 
        className="absolute top-[55%] left-[40%]"
        initial={{ opacity: 0 }}
        animate={{ 
          opacity: status === 'idle' ? 0 : 1,
          scale: isPressing ? 0.9 : 1
        }}
        transition={{
          opacity: { duration: 0.2 },
          scale: { type: 'spring', stiffness: 400, damping: 10 }
        }}
      >
        <MousePointerClick size={32} className="text-primary" />
      </motion.div>
    </div>
  );
}

function InstallIllustration() {
  return (
    <motion.div 
      className="w-full h-full flex items-center justify-center"
      variants={illustrationContainerVariants}
      initial="hidden"
      animate="visible"
    >
      <motion.svg width="150" height="150" viewBox="0 0 150 150" fill="none" xmlns="http://www.w3.org/2000/svg">
        <motion.g variants={pathVariants}>
          <rect x="35" y="15" width="80" height="120" rx="10" className="fill-card-foreground/5 stroke-border" strokeWidth="2" />
          <rect x="40" y="20" width="70" height="110" rx="5" className="fill-background" />
          <path d="M65 70L75 60L85 70L75 80L65 70Z" className="fill-primary" />
        </motion.g>
        <motion.g 
          initial={{ y: 0 }}
          animate={{ y: [-3, 3, -3] }}
          transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
          variants={pathVariants}
        >
            <path d="M75 90V115" stroke="hsl(var(--primary))" strokeWidth="4" strokeLinecap="round" />
            <path d="M65 105L75 115L85 105" stroke="hsl(var(--primary))" strokeWidth="4" strokeLinecap="round" />
        </motion.g>
      </motion.svg>
    </motion.div>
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
            hidden: { scale: 0, opacity: 0 },
            visible: { scale: 1, opacity: 1, transition: { type: 'spring', duration: 0.5, bounce: 0.5 } }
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
