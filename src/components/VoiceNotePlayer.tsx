'use client';

import { motion } from 'framer-motion';
import { ArrowLeft, Play, Pause, AlertCircle } from 'lucide-react';
import type { Note } from '@/context/NoteContext';
import { Button } from './ui/button';
import VoiceWaveform from './VoiceWaveform';
import { useEffect, useRef, useState } from 'react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Input } from './ui/input';

interface VoiceNotePlayerProps {
  note: Note;
  layoutId: string;
  onClose: () => void;
  onSave?: (updatedData: { title: string }) => void;
}

export default function VoiceNotePlayer({ note, layoutId, onClose, onSave }: VoiceNotePlayerProps) {
    const [isPlaying, setIsPlaying] = useState(false);
    const [isReady, setIsReady] = useState(false);
    const [title, setTitle] = useState(note.title);
    const audioRef = useRef<HTMLAudioElement>(null);

    useEffect(() => {
        const audio = audioRef.current;
        if (!audio) return;

        const handlePlay = () => setIsPlaying(true);
        const handlePause = () => setIsPlaying(false);
        const handleEnded = () => setIsPlaying(false);

        const handleCanPlay = () => {
            setIsReady(true);
            audio.play().catch(e => console.error("Autoplay was prevented:", e));
        };

        audio.addEventListener('play', handlePlay);
        audio.addEventListener('pause', handlePause);
        audio.addEventListener('ended', handleEnded);
        audio.addEventListener('canplay', handleCanPlay);

        if (audio.readyState >= 2) {
            handleCanPlay();
        }

        return () => {
            audio.removeEventListener('play', handlePlay);
            audio.removeEventListener('pause', handlePause);
            audio.removeEventListener('ended', handleEnded);
            audio.removeEventListener('canplay', handleCanPlay);
        };
    }, []);

    const togglePlayPause = () => {
        const audio = audioRef.current;
        if (!audio || !isReady) return;
        if (isPlaying) {
            audio.pause();
        } else {
            audio.play();
        }
    }

    const handleClose = () => {
        const hasChanges = title.trim() && title.trim() !== note.title;
        if (onSave && hasChanges) {
            onSave({ title: title.trim() });
        }
        onClose();
    };

  return (
    <>
      <motion.div
        className="fixed inset-0 bg-background/50 z-50 backdrop-blur-sm"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.3, ease: 'circOut' }}
        onClick={handleClose}
        aria-hidden="true"
      ></motion.div>

      <div className="fixed inset-0 flex items-center justify-center p-4 z-[60] pointer-events-none">
        <motion.div
          layoutId={layoutId}
          transition={{ type: 'spring', stiffness: 500, damping: 40, mass: 1 }}
          className="relative flex flex-col h-full max-h-[95vh] w-full max-w-md bg-card rounded-lg shadow-2xl pointer-events-auto overflow-hidden"
        >
          <div className="flex flex-col h-full w-full justify-between">
            <header className="flex items-center p-4 border-b">
              <Button variant="ghost" size="icon" onClick={handleClose} aria-label="Go back">
                <ArrowLeft />
              </Button>
              <Input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Voice Note Title"
                className="flex-1 text-xl font-bold text-center sm:text-2xl font-headline bg-transparent border-none shadow-none focus-visible:ring-0 focus-visible:ring-offset-0 h-auto p-0 pr-10"
                aria-label="Voice note title"
              />
            </header>

            <main className="flex-grow flex flex-col items-center justify-center p-6 space-y-8">
              {note.audioSrc ? (
                <>
                  <motion.div
                    animate={{
                        scale: isPlaying ? [1, 1.05, 1] : 1,
                        transition: { duration: 1, repeat: isPlaying ? Infinity : 0, ease: 'easeInOut' }
                    }}
                  >
                    <VoiceWaveform className="w-full max-w-xs h-auto text-primary" />
                  </motion.div>
                  
                  <audio ref={audioRef} src={note.audioSrc} className="hidden" />

                  <div className="flex flex-col items-center gap-4">
                      <Button onClick={togglePlayPause} size="icon" className="w-16 h-16 rounded-full sm:w-20 sm:h-20 bg-primary/20 text-primary hover:bg-primary/30" disabled={!isReady}>
                          {isPlaying ? <Pause size={40} /> : <Play size={40} className="ml-1" />}
                      </Button>
                      <p className="text-muted-foreground">{note.date}</p>
                  </div>
                </>
              ) : (
                 <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertTitle>Audio Error</AlertTitle>
                  <AlertDescription>
                    The audio source for this note is missing or invalid.
                  </AlertDescription>
                </Alert>
              )}
            </main>
            
            <footer className="p-4">
               {/* Maybe add seek bar here later, but for now the simple player is good */}
            </footer>

          </div>
        </motion.div>
      </div>
    </>
  );
}
