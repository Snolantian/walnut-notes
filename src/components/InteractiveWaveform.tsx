'use client';

import { useState, useMemo, useRef, useEffect } from 'react';
import { motion, useMotionValue, useSpring, PanInfo } from 'framer-motion';
import { useTheme } from 'next-themes';
import { Skeleton } from './ui/skeleton';

const WAVEFORM_PEAKS = 120;
const WAVEFORM_HEIGHT = 128;

interface InteractiveWaveformProps {
  duration: number;
  currentTime: number;
  onSeek: (time: number) => void;
  isPlaying: boolean;
  isReady: boolean;
}

const generateWaveformPath = (peaks: number, height: number) => {
  const data = Array.from({ length: peaks }, () => Math.random());
  let path = `M 0,${height / 2}`;
  
  for (let i = 0; i < peaks; i++) {
    const x = i * 10;
    const yVal = data[i] * (height * 0.8) + (height * 0.1);
    const y = Math.round(yVal * 100) / 100;

    const prevY = i > 0 ? Math.round((data[i-1] * (height * 0.8) + (height * 0.1)) * 100) / 100 : y;
    const controlX = x - 5;
    
    path += ` C ${controlX},${prevY} ${controlX},${y} ${x},${y}`;
  }
  return path;
};


export default function InteractiveWaveform({ duration, currentTime, onSeek, isPlaying, isReady }: InteractiveWaveformProps) {
  const { resolvedTheme } = useTheme();
  const waveformPath = useMemo(() => generateWaveformPath(WAVEFORM_PEAKS, WAVEFORM_HEIGHT), []);
  
  const containerRef = useRef<HTMLDivElement>(null);
  const isDragging = useRef(false);
  const [containerWidth, setContainerWidth] = useState(0);
  
  const x = useMotionValue(0);
  const springX = useSpring(x, { stiffness: 400, damping: 40 });

  const waveformTotalWidth = (WAVEFORM_PEAKS - 1) * 10;
  const maxScroll = Math.max(0, waveformTotalWidth - containerWidth);
  
  useEffect(() => {
    const handleResize = () => {
      if (containerRef.current) {
        setContainerWidth(containerRef.current.offsetWidth);
      }
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    if (!isDragging.current && duration > 0 && isReady) {
      const progress = currentTime / duration;
      const targetX = -progress * maxScroll;
      if (isFinite(targetX)) {
        x.set(targetX);
      }
    }
  }, [currentTime, duration, maxScroll, x, isReady]);

  const handlePan = (event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (!isReady || maxScroll <= 0) return;
    const newX = x.get() + info.delta.x;
    const constrainedX = Math.max(-maxScroll, Math.min(0, newX));
    x.set(constrainedX);
    
    const progress = -constrainedX / maxScroll;
    onSeek(progress * duration);
  };
  
  const progressWidth = useSpring(0, { stiffness: 400, damping: 40 });
  useEffect(() => {
    const currentX = x.get();
    progressWidth.set(containerWidth / 2 - currentX);
  }, [x, containerWidth, progressWidth]);

  if (!isReady) {
    return <Skeleton className="w-full h-16" />;
  }

  return (
    <div ref={containerRef} className='relative w-full h-full flex items-center justify-center overflow-hidden py-4'>
        <motion.div
            className="absolute left-0 top-0 h-full will-change-transform"
            style={{ x: springX }}
            onPanStart={() => isDragging.current = true}
            onPan={handlePan}
            onPanEnd={() => isDragging.current = false}
        >
            <svg
              viewBox={`0 0 ${waveformTotalWidth} ${WAVEFORM_HEIGHT}`}
              width={waveformTotalWidth}
              height="100%"
              className="h-full"
            >
              <defs>
                <clipPath id="progressClip">
                  <motion.rect x="0" y="0" height={WAVEFORM_HEIGHT} style={{ width: progressWidth }} />
                </clipPath>
                 <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
                    <feGaussianBlur stdDeviation="4" result="coloredBlur" />
                    <feMerge>
                        <feMergeNode in="coloredBlur" />
                        <feMergeNode in="SourceGraphic" />
                    </feMerge>
                </filter>
              </defs>
              
              <path d={waveformPath} className="stroke-muted-foreground/30" strokeWidth="2" fill="none" strokeLinecap='round' />
              <path d={waveformPath} className="stroke-primary" strokeWidth="2" fill="none" clipPath="url(#progressClip)" filter={resolvedTheme === 'dark' ? 'url(#glow)' : 'none'} strokeLinecap='round'/>
            </svg>
        </motion.div>
         <div className="absolute w-0.5 h-full bg-primary/70 rounded-full shadow-lg" style={{ boxShadow: '0 0 8px hsl(var(--primary))' }} />
    </div>
  );
}
