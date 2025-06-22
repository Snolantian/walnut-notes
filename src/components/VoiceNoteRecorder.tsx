'use client';

import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mic, Save, Trash2, X, Play, Pause, Rewind, FastForward } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import type { Note } from '@/context/NoteContext';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { useAudioPlayer } from '@/hooks/useAudioPlayer';
import InteractiveWaveform from './InteractiveWaveform';

interface VoiceNoteRecorderProps {
  onClose: () => void;
  onSave: (noteData: Omit<Note, 'id' | 'date'>) => void;
  layoutId?: string;
}

type RecordingStatus = 'idle' | 'permission_denied' | 'recording' | 'stopped';

const recorderContentVariants = {
    initial: { opacity: 0, scale: 0.8 },
    animate: { opacity: 1, scale: 1, transition: { type: 'spring', stiffness: 400, damping: 25, delay: 0.1 } },
    exit: { opacity: 0, scale: 0.8, transition: { duration: 0.2 } },
};

const formatTime = (seconds: number) => {
  if (isNaN(seconds) || !isFinite(seconds)) return '0:00';
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = Math.floor(seconds % 60);
  return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
};

const VoiceNoteRecorder = ({ onClose, onSave, layoutId }: VoiceNoteRecorderProps) => {
  const { toast } = useToast();
  const [recordingStatus, setRecordingStatus] = useState<RecordingStatus>('idle');
  const [audioChunks, setAudioChunks] = useState<Blob[]>([]);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const isReviewing = !!audioUrl;

  const { 
    isPlaying, 
    currentTime, 
    duration, 
    isReady, 
    togglePlayPause, 
    seekTo, 
    seekRelative 
  } = useAudioPlayer(audioUrl || '', isReviewing);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  useEffect(() => {
    if (recordingStatus !== 'idle' && !isReviewing) return;

    async function setupRecorder() {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setRecordingStatus('permission_denied');
        return;
      }
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        streamRef.current = stream;
        const mediaRecorder = new MediaRecorder(stream);
        mediaRecorderRef.current = mediaRecorder;

        mediaRecorder.onstart = () => {
            setAudioChunks([]);
            setRecordingStatus('recording');
        };

        mediaRecorder.ondataavailable = (event) => {
            setAudioChunks((prev) => [...prev, event.data]);
        };
        
        mediaRecorder.onstop = () => {
            setRecordingStatus('stopped');
            streamRef.current?.getTracks().forEach(track => track.stop());
            streamRef.current = null;
        };

      } catch (err) {
        console.error("Error accessing microphone:", err);
        setRecordingStatus('permission_denied');
        toast({
            variant: 'destructive',
            title: 'Microphone Access Denied',
            description: 'Please enable microphone permissions in your browser settings.',
        });
      }
    }
    
    setupRecorder();
  }, [toast, recordingStatus, isReviewing]);
  
  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
    }
  }, []);

  useEffect(() => {
    if (recordingStatus === 'stopped' && audioChunks.length > 0) {
      const audioBlob = new Blob(audioChunks, { type: 'audio/webm' });
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
            setAudioUrl(event.target.result as string);
        }
      };
      reader.readAsDataURL(audioBlob);
    }
  }, [recordingStatus, audioChunks]);

  const startRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'inactive') {
        setTitle(`Voice Note ${new Date().toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
          })}`);
        mediaRecorderRef.current.start();
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
        mediaRecorderRef.current.stop();
    }
  };
  
  const handleSave = () => {
    if (!audioUrl) return;
    const noteData = {
        title: title || 'Voice Note',
        content: 'Audio Recording',
        type: 'voice' as const,
        audioSrc: audioUrl,
    };
    onSave(noteData);
  };

  const handleDiscard = () => {
    setAudioUrl(null);
    setAudioChunks([]);
    setRecordingStatus('idle');
    setTitle('');
  };

  const animationProps = layoutId
  ? {
      layoutId: layoutId,
      transition: { type: 'spring', stiffness: 500, damping: 40, mass: 1 },
    }
  : {
      initial: { opacity: 0, scale: 0.3, y: '60%' },
      animate: { opacity: 1, scale: 1, y: 0 },
      exit: { opacity: 0, scale: 0.3, y: '60%', transition: { duration: 0.2, ease: 'easeOut' } },
      transition: { type: 'spring', stiffness: 400, damping: 35 },
    };
    
  const springTransition = { type: 'spring', stiffness: 400, damping: 30 };

  return (
    <>
      <motion.div
        className="fixed inset-0 bg-background/50 z-50 backdrop-blur-sm"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.4, ease: 'circOut' }}
        onClick={onClose}
        aria-hidden="true"
      ></motion.div>
      
      <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 pointer-events-none">
         <motion.div
            {...animationProps}
            className="relative flex flex-col items-center justify-center pointer-events-auto"
        >
          <motion.div
            layout
            transition={springTransition}
            className={cn(
              "relative bg-card shadow-2xl flex flex-col items-center justify-center",
              isReviewing 
                ? "w-[24rem] max-w-[90vw] rounded-lg p-6 pt-12" 
                : "w-64 h-64 sm:w-72 sm:h-72 rounded-full p-4"
            )}
          >
            <motion.div
              layout
              transition={springTransition}
              className="absolute top-2 right-2 z-10"
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1, transition: { type: 'spring', stiffness: 500, damping: 30, delay: 0.2 } }}
              exit={{ scale: 0, opacity: 0, transition: { duration: 0.15 } }}
            >
              <Button variant="ghost" size="icon" onClick={onClose} aria-label="Close" className="bg-card/50 rounded-full shadow-lg">
                  <X />
              </Button>
            </motion.div>

            <motion.div
              className="w-full h-full flex items-center justify-center overflow-hidden"
              animate={{ opacity: 1 }}
              initial={{ opacity: 0 }}
              transition={{ delay: 0.1, duration: 0.2 }}
            >
              <AnimatePresence mode="wait">
                  {!isReviewing ? (
                      <motion.div
                          key="recorder"
                          variants={recorderContentVariants}
                          initial="initial"
                          animate="animate"
                          exit="exit"
                          className="flex flex-col items-center justify-center gap-4 origin-center"
                      >
                          {recordingStatus === 'recording' ? (
                              <div className="flex flex-col items-center gap-4 text-center">
                                  <motion.div
                                      animate={{ scale: [1, 1.1, 1] }}
                                      transition={{ duration: 1, repeat: Infinity, ease: 'easeInOut' }}
                                  >
                                      <Mic className="w-16 h-16 text-destructive" />
                                  </motion.div>
                                  <p className="font-medium text-destructive">Recording...</p>
                                  <Button onClick={stopRecording} size="lg" variant="destructive" className="rounded-full w-24 h-24 text-lg">
                                      Stop
                                  </Button>
                              </div>
                          ) : (
                                <div className="flex flex-col items-center gap-4 text-center">
                                  <Mic className="w-16 h-16 text-primary" />
                                  {recordingStatus === 'permission_denied' ? (
                                  <p className="text-sm text-destructive text-center">Mic permission denied. Please check your browser settings.</p>
                                  ) : (
                                  <p className="font-medium">Ready to Record</p>
                                  )}

                                  <Button onClick={startRecording} size="lg" className="rounded-full w-24 h-24 text-lg" disabled={recordingStatus !== 'idle'}>
                                  Start
                                  </Button>
                              </div>
                          )}
                      </motion.div>
                  ) : (
                      <motion.div
                          key="reviewer"
                          variants={recorderContentVariants}
                          initial="initial"
                          animate="animate"
                          exit="exit"
                          className="w-full flex flex-col items-center gap-4 origin-center"
                      >
                          <h3 className="text-xl font-bold font-headline">Review Recording</h3>
                          <Input
                            type="text"
                            placeholder="Voice note title"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            className="text-center"
                          />
                          
                          <div className="w-full flex flex-col gap-2">
                            <div className="w-full h-16 flex-grow">
                              <InteractiveWaveform 
                                duration={duration} 
                                currentTime={currentTime} 
                                onSeek={seekTo}
                                isPlaying={isPlaying}
                                isReady={isReady}
                              />
                            </div>
                            <div className="w-full flex justify-between items-center text-xs text-muted-foreground font-mono px-1">
                                <span>{formatTime(currentTime)}</span>
                                <span>{formatTime(duration)}</span>
                            </div>
                          </div>

                          <div className="flex items-center justify-center gap-2">
                              <Button size="icon" variant="ghost" className="w-12 h-12 rounded-full" onClick={() => seekRelative(-15)} disabled={!isReady}>
                                  <Rewind className="w-6 h-6" />
                              </Button>
                              <motion.button
                                  onClick={togglePlayPause}
                                  className="w-16 h-16 bg-primary text-primary-foreground rounded-full flex items-center justify-center shadow-lg disabled:opacity-50 disabled:bg-muted"
                                  disabled={!isReady}
                                  whileTap={{ scale: 0.9 }}
                                  transition={{ type: 'spring', stiffness: 400, damping: 20 }}
                              >
                                  <AnimatePresence mode="wait" initial={false}>
                                      <motion.div
                                          key={isPlaying ? 'pause' : 'play'}
                                          initial={{ opacity: 0, scale: 0.5 }}
                                          animate={{ opacity: 1, scale: 1 }}
                                          exit={{ opacity: 0, scale: 0.5 }}
                                          transition={{duration: 0.2}}
                                      >
                                          {isPlaying ? <Pause className="w-8 h-8" /> : <Play className="w-8 h-8 fill-current" />}
                                      </motion.div>
                                  </AnimatePresence>
                              </motion.button>
                              <Button size="icon" variant="ghost" className="w-12 h-12 rounded-full" onClick={() => seekRelative(15)} disabled={!isReady}>
                                  <FastForward className="w-6 h-6" />
                              </Button>
                          </div>

                          <div className="flex w-full gap-4 mt-2">
                              <Button onClick={handleDiscard} variant="outline" className="flex-1 gap-2">
                                  <Trash2 />
                                  Discard
                              </Button>
                              <Button onClick={handleSave} className="flex-1 gap-2">
                                  <Save />
                                  Save
                              </Button>
                          </div>
                      </motion.div>
                  )}
              </AnimatePresence>
            </motion.div>
          </motion.div>
        </motion.div>
      </div>
    </>
  );
};

export default VoiceNoteRecorder;
