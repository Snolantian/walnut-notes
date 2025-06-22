'use client'

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { useMemo } from "react";

const barVariants = {
  initial: {
    scaleY: 0.2,
  },
  animate: {
    scaleY: [0.2, 1, 0.2],
  },
};

const VoiceWaveform = ({ 
  className, 
  isPlaying = false,
  barClassName,
  barCount = 40,
}: { 
  className?: string, 
  isPlaying?: boolean,
  barClassName?: string,
  barCount?: number,
}) => {

  const bars = useMemo(() => Array.from({ length: barCount }), [barCount]);

  return (
    <div
      className={cn("flex items-center justify-between w-full h-full gap-[2px]", className)}
      aria-hidden="true"
    >
      {bars.map((_, i) => (
        <motion.div
          key={i}
          className={cn("w-full h-full bg-primary/70 dark:bg-primary/90 rounded-full", barClassName)}
          variants={barVariants}
          initial="initial"
          animate={isPlaying ? "animate" : "initial"}
          transition={{
            duration: 1.5,
            repeat: Infinity,
            delay: i * 0.05,
            ease: "easeInOut",
          }}
        />
      ))}
    </div>
  );
}

export default VoiceWaveform;
