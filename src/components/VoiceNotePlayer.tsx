'use client';

import { motion } from 'framer-motion';
import { ArrowLeft, AlertCircle, Download } from 'lucide-react';
import type { Note } from '@/context/NoteContext';
import { Button } from './ui/button';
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
    const [title, setTitle] = useState(note.title);
    const audioRef = useRef<HTMLAudioElement>(null);

    // Auto-play on open
    useEffect(() => {
        const audio = audioRef.current;
        if (audio) {
            // A short delay can help ensure the element is ready.
            const playTimer = setTimeout(() => {
              audio.play().catch(e => console.error("Autoplay was prevented:", e))
            }, 300);
            return () => clearTimeout(playTimer);
        }
    }, []);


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
          transition={{ type: 'spring', stiffness: 400, damping: 35, mass: 1 }}
          className="relative flex flex-col h-auto w-full max-w-md bg-card rounded-lg shadow-2xl pointer-events-auto overflow-hidden"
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

            <main className="flex-grow flex flex-col items-center justify-center p-6 space-y-6">
              {note.audioSrc ? (
                <>
                  <audio ref={audioRef} src={note.audioSrc} controls className="w-full" />
                  <div className="flex flex-col items-center gap-4 w-full">
                    <p className="text-sm text-muted-foreground">{note.date}</p>
                    <Button asChild variant="outline" className="w-full">
                       <a href={note.audioSrc} download={getFileName()}>
                           <Download className="mr-2" />
                           Download
                       </a>
                    </Button>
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
          </div>
        </motion.div>
      </div>
    </>
  );
}
