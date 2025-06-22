'use client';

import { useState, useMemo, useRef, useEffect } from 'react';
import { motion, useMotionValue, useTransform, useSpring, animate, PanInfo } from 'framer-motion';
import { cn } from '@/lib/utils';
import { useTheme } from 'next-themes';

const WAVEFORM_PEAKS = 120;
const WAVEFORM_HEIGHT = 128;

interface InteractiveWaveformProps {
  duration: number;
  currentTime: number;
  onSeek: (time: number) => void;
  isPlaying: boolean;
  isExpanded?: boolean;
}

const generateWaveform = (peaks: number, height: number) => {
  const data = Array.from({ length: peaks }, () => Math.random());
  let path = `M 0,${height / 2}`;
  
  for (let i = 0; i < peaks; i++) {
    const x = i * 10;
    const y = data[i] * (height * 0.8) + (height * 0.1);
    const controlX = x - 5;
    const controlY = i > 0 ? data[i-1] * (height * 0.8) + (height * 0.1) : y;
    path += ` Q ${controlX},${controlY} ${x},${y}`;
  }
  path += ` L ${peaks * 10 - 10},${height/2} Z`;

  return path;
};

export default function InteractiveWaveform({ duration, currentTime, onSeek, isPlaying, isExpanded = false }: InteractiveWaveformProps) {
  const { resolvedTheme } = useTheme();
  const waveformPath = useMemo(() => generateWaveform(WAVEFORM_PEAKS, WAVEFORM_HEIGHT), []);
  
  const containerRef = useRef<HTMLDivElement>(null);
  const [containerWidth, setContainerWidth] = useState(0);
  
  const progress = duration > 0 ? currentTime / duration : 0;
  const waveformTotalWidth = (WAVEFORM_PEAKS - 1) * 10;
  
  const x = useMotionValue(0);
  const springX = useSpring(x, { stiffness: 400, damping: 50 });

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
    const pixelsPerSecond = (waveformTotalWidth - containerWidth) / duration;
    const targetX = isPlaying ? -currentTime * pixelsPerSecond : x.get();
    
    if (isPlaying) {
      const remainingTime = duration - currentTime;
      animate(x, - (waveformTotalWidth - containerWidth), {
        duration: remainingTime > 0 ? remainingTime : 0,
        ease: 'linear',
      });
    } else {
      x.stop();
      x.set(targetX);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isPlaying, duration, containerWidth]);

  const handleDrag = (event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    x.stop();
    const newX = x.get() + info.delta.x;
    const constrainedX = Math.max(-(waveformTotalWidth - containerWidth), Math.min(0, newX));
    x.set(constrainedX);

    const pixelsPerSecond = (waveformTotalWidth - containerWidth) / duration;
    if (pixelsPerSecond > 0) {
      const newTime = -x.get() / pixelsPerSecond;
      onSeek(newTime);
    }
  };
  
  const progressWidth = useTransform(x, (v) => Math.max(0, containerWidth / 2 - v));

  return (
    <div ref={containerRef} className={cn('relative w-full h-full flex items-center justify-center overflow-hidden', isExpanded ? 'py-4' : 'py-2')}>
        <motion.div
            className="absolute left-0 top-0 h-full will-change-transform"
            style={{ x: springX }}
            drag="x"
            dragConstraints={{
                left: -(waveformTotalWidth - containerWidth),
                right: 0,
            }}
            dragElastic={0.1}
            dragTransition={{ power: 0.1, timeConstant: 200 }}
            onDrag={handleDrag}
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
              
              <path d={waveformPath} className="fill-muted-foreground/30" />
              <path d={waveformPath} className="fill-primary" clipPath="url(#progressClip)" filter={resolvedTheme === 'dark' ? 'url(#glow)' : 'none'}/>
            </svg>
        </motion.div>
         <div className="absolute w-0.5 h-full bg-primary/70 rounded-full shadow-lg" style={{ boxShadow: '0 0 8px hsl(var(--primary))' }} />
    </div>
  );
}