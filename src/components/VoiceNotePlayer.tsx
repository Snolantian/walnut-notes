
'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Download, Play, Pause, Rewind, FastForward } from 'lucide-react';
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
  damping: 50,
  mass: 1,
};

export default function VoiceNotePlayer({ note, layoutId, onClose, onSave }: VoiceNotePlayerProps) {
    const [title, setTitle] = useState(note.title);
    
    const { isPlaying, currentTime, duration, isReady, togglePlayPause, seekTo, seekRelative } = useAudioPlayer(note.audioSrc!, true);
    
    const handleClose = useCallback(() => {
        const hasChanges = title.trim() && title.trim() !== note.title;
        if (onSave && hasChanges) {
            onSave({ title: title.trim() });
        }
        onClose();
    }, [onClose, onSave, title, note.title]);

    useEffect(() => {
      const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === 'Escape') {
          handleClose();
        }
      };
      document.addEventListener('keydown', handleKeyDown);
      return () => document.removeEventListener('keydown', handleKeyDown);
    }, [handleClose]);

    const getFileName = () => {
        const safeTitle = title.replace(/[^a-z0-9]/gi, '_').toLowerCase();
        return `${safeTitle || 'voice_note'}.webm`;
    }

  return (
    <>
      <motion.div
        className="fixed inset-0 bg-background/50 z-50 backdrop-blur-sm"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0, transition: { duration: 0.4, ease: 'circOut' } }}
        transition={{ duration: 0.4, ease: 'circOut' }}
        onClick={handleClose}
        aria-hidden="true"
      ></motion.div>

      <div className="fixed inset-0 flex items-center justify-center p-4 z-[60] pointer-events-none">
        <motion.div
          layoutId={layoutId}
          transition={springTransition}
          className="relative flex flex-col h-full max-h-[95vh] w-full max-w-2xl bg-card rounded-lg shadow-2xl pointer-events-auto overflow-hidden"
        >
          <header className="flex items-center p-4 border-b flex-shrink-0">
            <Button variant="ghost" size="icon" onClick={handleClose} aria-label="Go back">
              <ArrowLeft />
            </Button>
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Voice Note Title"
              className="text-3xl sm:text-4xl lg:text-5xl font-bold border-none shadow-none focus-visible:ring-0 focus-visible:ring-offset-0 h-auto p-0 ml-4 flex-1 font-headline bg-transparent"
              aria-label="Note title"
            />
          </header>

          <main className="flex-grow flex flex-col justify-center items-center p-4 sm:p-8 overflow-hidden">
               <motion.div
                 initial={{ opacity: 0, y: 20 }}
                 animate={{ opacity: 1, y: 0, transition: { ...springTransition, delay: 0.1 } }}
                 exit={{ opacity: 0, y: -20, transition: { duration: 0.2 } }}
                 className="flex flex-col items-center justify-around w-full h-full gap-8"
               >
                  <div className="w-full flex flex-col gap-2">
                    <div className="w-full h-24 flex-grow">
                      <InteractiveWaveform 
                        duration={duration} 
                        currentTime={currentTime} 
                        onSeek={seekTo}
                        isPlaying={isPlaying}
                        isReady={isReady}
                      />
                    </div>
                    <div className="w-full flex justify-between items-center text-sm text-muted-foreground font-mono px-1">
                        <span>{formatTime(currentTime)}</span>
                        <span>{formatTime(duration)}</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-center gap-4 sm:gap-8">
                      <Button size="icon" variant="ghost" className="w-16 h-16 rounded-full transition-transform hover:scale-105 active:scale-95" onClick={() => seekRelative(-15)} aria-label="Rewind 15 seconds">
                          <Rewind className="w-8 h-8" />
                      </Button>
                      <motion.button
                          onClick={togglePlayPause}
                          whileTap={{ scale: 0.9 }}
                          transition={springTransition}
                          className="w-20 h-20 bg-primary text-primary-foreground rounded-full flex items-center justify-center shadow-lg transition-shadow hover:shadow-glow-md"
                          aria-label={isPlaying ? 'Pause' : 'Play'}
                          disabled={!isReady}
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
                      <Button size="icon" variant="ghost" className="w-16 h-16 rounded-full transition-transform hover:scale-105 active:scale-95" onClick={() => seekRelative(15)} aria-label="Fast-forward 15 seconds">
                          <FastForward className="w-8 h-8" />
                      </Button>
                  </div>
                  <Button asChild variant="outline" className="mt-4">
                    <a href={note.audioSrc} download={getFileName()}>
                        <Download className="mr-2" />
                        Download
                    </a>
                  </Button>
               </motion.div>
          </main>
        </motion.div>
      </div>
    </>
  );
}
