'use client';

import { useState, useRef, useEffect } from 'react';
import { motion, useAnimation } from 'framer-motion';
import { useHaptic } from '@/context/HapticContext';
import { Button } from '@/components/ui/button';

interface HoldToDeleteButtonProps {
  onConfirm: () => void;
  children: React.ReactNode;
}

const HOLD_DURATION = 1500; // 1.5 seconds

export default function HoldToDeleteButton({ onConfirm, children }: HoldToDeleteButtonProps) {
  const { triggerHaptic } = useHaptic();
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const controls = useAnimation();

  const startHold = () => {
    triggerHaptic(50); // Haptic on hold start
    controls.start({
      pathLength: 1,
      transition: { duration: HOLD_DURATION / 1000, ease: 'linear' },
    });
    timerRef.current = setTimeout(() => {
      onConfirm();
      resetHold();
    }, HOLD_DURATION);
  };

  const resetHold = () => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    controls.stop();
    controls.set({ pathLength: 0 });
  };

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, []);

  return (
    <div className="relative flex items-center justify-center w-20 h-20">
      <svg className="absolute w-full h-full -rotate-90" viewBox="0 0 100 100" aria-hidden="true">
        <motion.circle
          cx="50"
          cy="50"
          r="45"
          stroke="hsl(var(--destructive))"
          strokeWidth="5"
          fill="transparent"
          initial={{ pathLength: 0 }}
          animate={controls}
        />
      </svg>
      <Button
        variant="destructive"
        size="icon"
        className="relative w-16 h-16 rounded-full"
        onPointerDown={startHold}
        onPointerUp={resetHold}
        onPointerLeave={resetHold}
        aria-label="Hold to delete all notes"
      >
        {children}
      </Button>
    </div>
  );
}
