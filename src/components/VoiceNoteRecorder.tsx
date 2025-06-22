'use client';

import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mic, Save, Trash2, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import type { Note } from '@/context/NoteContext';
import { Input } from '@/components/ui/input';

interface VoiceNoteRecorderProps {
  onClose: () => void;
  onSave: (noteData: Omit<Note, 'id' | 'date'>) => void;
}

type RecordingStatus = 'idle' | 'permission_denied' | 'recording' | 'stopped';

const VoiceNoteRecorder = ({ onClose, onSave }: VoiceNoteRecorderProps) => {
  const { toast } = useToast();
  const [recordingStatus, setRecordingStatus] = useState<RecordingStatus>('idle');
  const [audioChunks, setAudioChunks] = useState<Blob[]>([]);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  
  useEffect(() => {
    async function getMicPermission() {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setRecordingStatus('permission_denied');
        return;
      }
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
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
    getMicPermission();
    
    // The cleanup function will run when the component unmounts
    return () => {
      if (mediaRecorderRef.current?.stream) {
        mediaRecorderRef.current.stream.getTracks().forEach(track => track.stop());
      }
    };
  }, [toast]);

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
        // This is key: stop the tracks to turn off the mic indicator
        mediaRecorderRef.current.stream.getTracks().forEach(track => track.stop());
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
            className="relative flex flex-col items-center justify-center pointer-events-auto"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95, transition: { duration: 0.2, ease: 'easeOut' } }}
            transition={{ type: 'spring', stiffness: 400, damping: 35 }}
        >
             <motion.div 
                className="bg-card shadow-2xl flex flex-col items-center justify-center gap-4 origin-center"
                animate={{
                  width: audioUrl ? '24rem' : '16rem',
                  height: audioUrl ? 'auto' : '16rem',
                  padding: audioUrl ? '1.5rem' : '1rem',
                  borderRadius: audioUrl ? '0.75rem' : '9999px',
                }}
                transition={{ type: 'spring', stiffness: 400, damping: 30 }}
            >
                <AnimatePresence mode="wait">
                    {recordingStatus === 'recording' && (
                        <motion.div
                            key="recording"
                            initial={{ opacity: 0, scale: 0.7 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.7 }}
                            className="flex flex-col items-center gap-4 text-center"
                        >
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
                        </motion.div>
                    )}

                    {(recordingStatus === 'idle' || recordingStatus === 'permission_denied') && !audioUrl && (
                        <motion.div
                            key="idle"
                            initial={{ opacity: 0, scale: 0.7 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.7 }}
                            className="flex flex-col items-center gap-4 text-center"
                        >
                            <Mic className="w-16 h-16 text-primary" />
                            {recordingStatus === 'permission_denied' ? (
                            <p className="text-sm text-destructive text-center">Mic permission denied. Please check your browser settings.</p>
                            ) : (
                            <p className="font-medium">Ready to Record</p>
                            )}

                            <Button onClick={startRecording} size="lg" className="rounded-full w-24 h-24 text-lg" disabled={recordingStatus === 'permission_denied'}>
                            Start
                            </Button>
                        </motion.div>
                    )}

                    {audioUrl && recordingStatus === 'stopped' && (
                        <motion.div
                            key="stopped"
                            initial={{ opacity: 0, scale: 0.7 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.7 }}
                            className="flex flex-col items-center gap-4 text-center w-full"
                        >
                            <h3 className="text-xl font-bold font-headline">Review Recording</h3>
                            <Input
                            type="text"
                            placeholder="Voice note title"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            className="text-center"
                            />
                            <audio ref={audioRef} src={audioUrl} controls className="w-full h-10" />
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
            <Button variant="ghost" size="icon" onClick={onClose} aria-label="Close" className="absolute -top-2 -right-2 bg-card rounded-full shadow-lg"><X /></Button>
        </motion.div>
      </div>
    </>
  );
};

export default VoiceNoteRecorder;
