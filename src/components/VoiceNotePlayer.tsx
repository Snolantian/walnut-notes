'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Download, Play, Pause, Rewind, FastForward, Maximize2, X } from 'lucide-react';
import type { Note } from '@/context/NoteContext';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { useAudioPlayer } from '@/hooks/useAudioPlayer';
import InteractiveWaveform from './InteractiveWaveform';

interface VoiceNotePlayerProps {
  note: Note;
  layoutId: string;
  onClose: () => void;
  onSave?: (updatedData: { title:string }) => void;
}

const formatTime = (seconds: number) => {
  if (isNaN(seconds) || !isFinite(seconds)) return '0:00';
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = Math.floor(seconds % 60);
  return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
};

const springTransition = {
  type: 'spring',
  stiffness: 500,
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
            height: isExpanded ? '100%' : 'auto',
            width: '100%',
            maxHeight: '95vh',
            maxWidth: '28rem',
            borderRadius: '0.75rem',
            overflow: 'hidden',
        },
        expanded: {
            position: 'relative',
            height: '100%',
            width: '100%',
            maxHeight: '95vh',
            maxWidth: '100vw',
            borderRadius: '0.75rem',
            overflow: 'hidden',
        },
    };
    
    const playerWrapperVariants = {
      collapsed: {
        position: 'fixed',
        top: '50%',
        left: '50%',
        x: '-50%',
        y: '-50%',
        width: 'calc(100% - 2rem)',
        height: 'auto',
        maxHeight: '95vh',
        maxWidth: '28rem',
      },
      expanded: {
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100vw',
        height: '100dvh',
        maxHeight: '100dvh',
        maxWidth: '100vw',
      },
    }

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

      <motion.div
        variants={playerWrapperVariants}
        initial="collapsed"
        animate={isExpanded ? 'expanded' : 'collapsed'}
        transition={springTransition}
        className="z-[60] pointer-events-none flex items-center justify-center"
      >
        <motion.div
          layoutId={layoutId}
          transition={springTransition}
          className="bg-card shadow-2xl pointer-events-auto flex flex-col w-full h-full"
          style={{ borderRadius: '0.75rem' }}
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

          <motion.main className="flex-grow flex flex-col justify-center items-center p-4 sm:p-6 overflow-hidden">
             <AnimatePresence mode="wait">
               <motion.div
                 key={isExpanded ? 'expanded-view' : 'collapsed-view'}
                 initial={{ opacity: 0, y: 20 }}
                 animate={{ opacity: 1, y: 0, transition: { ...springTransition, delay: 0.15 } }}
                 exit={{ opacity: 0, y: -20, transition: { duration: 0.2 } }}
                 className="flex flex-col items-center justify-around w-full h-full gap-4"
               >
                  <div className="w-full flex-grow flex items-center justify-center">
                    <InteractiveWaveform 
                      duration={duration} 
                      currentTime={currentTime} 
                      onSeek={seekTo}
                      isPlaying={isPlaying}
                      isExpanded={isExpanded}
                    />
                  </div>

                  <div className="w-full max-w-md flex justify-between items-center text-sm text-muted-foreground font-mono">
                      <span>{formatTime(currentTime)}</span>
                      <span>{formatTime(duration)}</span>
                  </div>

                  <div className="flex items-center justify-center gap-4 sm:gap-8">
                      <Button size="icon" variant="ghost" className="w-16 h-16 rounded-full transition-transform hover:scale-105 active:scale-95" onClick={() => seekRelative(-15)}>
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
                      <Button size="icon" variant="ghost" className="w-16 h-16 rounded-full transition-transform hover:scale-105 active:scale-95" onClick={() => seekRelative(15)}>
                          <FastForward className="w-8 h-8" />
                      </Button>
                  </div>
                  {!isExpanded && (
                      <Button asChild variant="outline" className="mt-4">
                        <a href={note.audioSrc} download={getFileName()}>
                            <Download className="mr-2" />
                            Download
                        </a>
                      </Button>
                  )}
               </motion.div>
             </AnimatePresence>
          </motion.main>
        </motion.div>
      </motion.div>
    </>
  );
}