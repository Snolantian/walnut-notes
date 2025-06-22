'use client';

import { useMemo, useEffect, memo } from 'react';
import { motion, useAnimate, PanInfo, TapInfo } from 'framer-motion';

const NUM_BARS = 60;

interface InteractiveWaveformProps {
  duration: number;
  currentTime: number;
  onSeek: (time: number) => void;
  isPlaying: boolean;
  isReady: boolean;
}

function InteractiveWaveform({
  duration,
  currentTime,
  onSeek,
  isPlaying,
  isReady,
}: InteractiveWaveformProps) {
  const [scope, animate] = useAnimate();

  // Generate a consistent set of heights for the waveform bars to look like a wave
  const barHeights = useMemo(() => {
    return Array.from({ length: NUM_BARS }, (_, i) => {
      const sine = Math.sin(i / (NUM_BARS / (Math.PI * 2)) + Math.random() * 0.5) * 0.4 + 0.6;
      const randomFactor = Math.random() * 0.5 + 0.75;
      return 16 + (sine * randomFactor) * 48; // Final height between ~23px and 76px
    });
  }, []);

  // Animate bars to "dance" when playing
  useEffect(() => {
    if (scope.current && isReady) {
      animate(
        '.waveform-bar',
        {
          scaleY: isPlaying ? [0.9, 1.2, 0.9] : 1,
        },
        {
          duration: isPlaying ? 1.2 : 0.3,
          repeat: isPlaying ? Infinity : 0,
          ease: 'circInOut',
          delay: (i) => i * 0.02,
        }
      );
    }
  }, [isPlaying, isReady, animate, scope]);

  const progress = duration > 0 ? currentTime / duration : 0;
  const activeBarIndex = Math.floor(progress * NUM_BARS);

  const handleSeek = (
    event: MouseEvent | TouchEvent | PointerEvent,
    info: PanInfo | TapInfo
  ) => {
    if (!isReady || !scope.current) return;

    const container = scope.current;
    const rect = container.getBoundingClientRect();
    const position = info.point.x - rect.left;
    const clickProgress = Math.max(0, Math.min(1, position / rect.width));

    onSeek(clickProgress * duration);
  };

  return (
    <motion.div
      ref={scope}
      className="flex items-center justify-center w-full h-24 gap-1 cursor-grab active:cursor-grabbing"
      onPan={handleSeek}
      onPanStart={handleSeek}
      onTap={handleSeek}
    >
      {barHeights.map((height, i) => (
        <motion.div
          key={i}
          className="w-1 origin-bottom rounded-full waveform-bar"
          style={{
            height: `${height}px`,
          }}
          animate={{
            backgroundColor:
              i < activeBarIndex ? 'hsl(var(--primary))' : 'hsl(var(--muted))',
          }}
          transition={{ type: 'spring', stiffness: 400, damping: 40 }}
        />
      ))}
    </motion.div>
  );
}

export default memo(InteractiveWaveform);
