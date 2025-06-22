'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Download, Play, Pause, Rewind, FastForward, Maximize2, X } from 'lucide-react';
import type { Note } from '@/context/NoteContext';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Slider } from './ui/slider';
import { useAudioPlayer } from '@/hooks/useAudioPlayer';
import VoiceWaveform from './VoiceWaveform';

interface VoiceNotePlayerProps {
  note: Note;
  layoutId: string;
  onClose: () => void;
  onSave?: (updatedData: { title: string }) => void;
}

const formatTime = (seconds: number) => {
  if (isNaN(seconds) || !isFinite(seconds)) return '0:00';
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = Math.floor(seconds % 60);
  return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
};

const springTransition = {
  type: 'spring',
  stiffness: 400,
  damping: 40,
  mass: 1,
};

export default function VoiceNotePlayer({ note, layoutId, onClose, onSave }: VoiceNotePlayerProps) {
    const [title, setTitle] = useState(note.title);
    const [isExpanded, setIsExpanded] = useState(false);
    
    const { isPlaying, currentTime, duration, isReady, togglePlayPause, seekTo, seekRelative } = useAudioPlayer(note.audioSrc!, true);
    
    const handleClose = () => {
        const hasChanges = title.trim() && title.trim() !== note.title;
        if (onSave && hasChanges) {
            onSave({ title: title.trim() });
        }
        onClose();
    };

    const getFileName = () => {
        const safeTitle = title.replace(/[^a-z0-9]/gi, '_').toLowerCase();
        return `${safeTitle || 'voice_note'}.webm`;
    }

    const containerVariants = {
        collapsed: {
            position: 'relative',
            height: 'auto',
            width: '100%',
            maxWidth: '28rem',
            borderRadius: '0.5rem',
            overflow: 'hidden',
        },
        expanded: {
            position: 'fixed',
            top: 0,
            left: 0,
            height: '100dvh',
            width: '100vw',
            maxWidth: '100vw',
            borderRadius: '0px',
            overflow: 'hidden',
        },
    };
    
  return (
    <>
      <motion.div
        className="fixed inset-0 bg-background/50 z-50"
        initial={{ opacity: 0 }}
        animate={{ 
            opacity: 1, 
            backdropFilter: isExpanded ? 'blur(8px)' : 'blur(4px)' 
        }}
        exit={{ opacity: 0 }}
        transition={springTransition}
        onClick={handleClose}
        aria-hidden="true"
      ></motion.div>

      <div className="fixed inset-0 flex items-center justify-center p-0 sm:p-4 z-[60] pointer-events-none">
        <motion.div
          layoutId={layoutId}
          variants={containerVariants}
          initial="collapsed"
          animate={isExpanded ? 'expanded' : 'collapsed'}
          transition={springTransition}
          className="bg-card shadow-2xl pointer-events-auto flex flex-col"
        >
          <motion.header 
            layout="position"
            transition={springTransition}
            className="flex items-center p-2 sm:p-4 border-b shrink-0"
          >
            <Button variant="ghost" size="icon" onClick={handleClose} aria-label="Go back">
              <ArrowLeft />
            </Button>
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Voice Note Title"
              className="flex-1 text-lg font-bold text-center sm:text-xl font-headline bg-transparent border-none shadow-none focus-visible:ring-0 focus-visible:ring-offset-0 h-auto p-0"
              aria-label="Voice note title"
            />
             <Button variant="ghost" size="icon" onClick={() => setIsExpanded(!isExpanded)} aria-label={isExpanded ? "Collapse Player" : "Expand Player"}>
              {isExpanded ? <X /> : <Maximize2 />}
            </Button>
          </motion.header>

          <motion.main className="flex-grow flex flex-col justify-center p-4 sm:p-6 overflow-hidden">
             <AnimatePresence mode="wait">
               <motion.div
                 key={isExpanded ? 'expanded-view' : 'collapsed-view'}
                 initial={{ opacity: 0, y: 20 }}
                 animate={{ opacity: 1, y: 0, transition: { ...springTransition, delay: 0.15 } }}
                 exit={{ opacity: 0, y: -20, transition: { duration: 0.2 } }}
                 className="flex flex-col items-center justify-around h-full gap-4"
               >
                  { isExpanded ? (
                    <>
                        <VoiceWaveform isPlaying={isPlaying} barCount={80} className="w-full h-48 max-w-2xl" />
                        <div className="w-full max-w-md space-y-4">
                            <div className="flex justify-between items-center text-sm text-muted-foreground">
                                <span>{formatTime(currentTime)}</span>
                                <span>{formatTime(duration)}</span>
                            </div>
                            <Slider
                                value={[currentTime]}
                                max={duration || 100}
                                step={0.1}
                                onValueChange={(value) => seekTo(value[0])}
                                disabled={!isReady}
                            />
                        </div>
                        <div className="flex items-center justify-center gap-4 sm:gap-8">
                            <Button size="icon" variant="ghost" className="w-16 h-16 rounded-full transition-shadow hover:shadow-glow-sm" onClick={() => seekRelative(-15)}>
                                <Rewind className="w-8 h-8" />
                            </Button>
                            <motion.button
                                onClick={togglePlayPause}
                                whileTap={{ scale: 0.9 }}
                                transition={springTransition}
                                className="w-20 h-20 bg-primary text-primary-foreground rounded-full flex items-center justify-center shadow-lg transition-shadow hover:shadow-glow-md"
                                aria-label={isPlaying ? 'Pause' : 'Play'}
                            >
                                <AnimatePresence mode="wait" initial={false}>
                                    <motion.div
                                        key={isPlaying ? 'pause' : 'play'}
                                        initial={{ opacity: 0, scale: 0.5 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        exit={{ opacity: 0, scale: 0.5 }}
                                        transition={{duration: 0.2}}
                                    >
                                        {isPlaying ? <Pause className="w-10 h-10" /> : <Play className="w-10 h-10 fill-current" />}
                                    </motion.div>
                                </AnimatePresence>
                            </motion.button>
                            <Button size="icon" variant="ghost" className="w-16 h-16 rounded-full transition-shadow hover:shadow-glow-sm" onClick={() => seekRelative(15)}>
                                <FastForward className="w-8 h-8" />
                            </Button>
                        </div>
                    </>
                  ) : (
                    <>
                        <motion.div 
                            className="w-full h-20 cursor-pointer"
                            onClick={() => setIsExpanded(true)}
                        >
                            <VoiceWaveform isPlaying={isPlaying} barCount={60} />
                        </motion.div>
                        <div className="w-full max-w-md space-y-2">
                             <div className="flex justify-between items-center text-sm text-muted-foreground">
                                <span>{formatTime(currentTime)}</span>
                                <span>{formatTime(duration)}</span>
                            </div>
                            <Slider
                                value={[currentTime]}
                                max={duration || 100}
                                step={0.1}
                                onValueChange={(value) => seekTo(value[0])}
                                disabled={!isReady}
                            />
                        </div>
                        <div className="flex items-center justify-center gap-4">
                             <motion.button
                                onClick={togglePlayPause}
                                whileTap={{ scale: 0.9 }}
                                transition={springTransition}
                                className="w-16 h-16 bg-primary text-primary-foreground rounded-full flex items-center justify-center shadow-md transition-shadow hover:shadow-glow-sm"
                                aria-label={isPlaying ? 'Pause' : 'Play'}
                            >
                                {isPlaying ? <Pause className="w-8 h-8" /> : <Play className="w-8 h-8 fill-current" />}
                            </motion.button>
                             <Button asChild variant="outline">
                                <a href={note.audioSrc} download={getFileName()}>
                                    <Download className="mr-2" />
                                    Download
                                </a>
                            </Button>
                        </div>
                    </>
                  )}
               </motion.div>
             </AnimatePresence>
          </motion.main>
        </motion.div>
      </div>
    </>
  );
}
