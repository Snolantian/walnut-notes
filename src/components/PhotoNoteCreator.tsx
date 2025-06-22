'use client';

import { useState, useRef, useEffect, type ChangeEvent } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Camera, Upload, Save, X, RefreshCw } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { useToast } from '@/hooks/use-toast';
import type { Note } from '@/context/NoteContext';

interface PhotoNoteCreatorProps {
  onClose: () => void;
  onSave: (noteData: Omit<Note, 'id' | 'date'>) => void;
}

export default function PhotoNoteCreator({ onClose, onSave }: PhotoNoteCreatorProps) {
  const { toast } = useToast();
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [imageSrc, setImageSrc] = useState<string | null>(null);
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const getCameraPermission = async () => {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setHasCameraPermission(false);
        return;
      }
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true });
        setHasCameraPermission(true);
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } catch (error) {
        console.error('Error accessing camera:', error);
        setHasCameraPermission(false);
      }
    };
    getCameraPermission();

    return () => {
        if (videoRef.current && videoRef.current.srcObject) {
            const stream = videoRef.current.srcObject as MediaStream;
            stream.getTracks().forEach(track => track.stop());
        }
    }
  }, []);

  const handleCapture = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const context = canvas.getContext('2d');
      if (context) {
        context.drawImage(video, 0, 0, video.videoWidth, video.videoHeight);
        const dataUrl = canvas.toDataURL('image/jpeg');
        setImageSrc(dataUrl);
      }
    }
  };
  
  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setImageSrc(event.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSaveNote = () => {
    if (!imageSrc) {
      toast({ variant: 'destructive', title: 'No Image', description: 'Please capture or upload an image first.' });
      return;
    }
    onSave({
      title: title || 'Photo Note',
      content,
      type: 'photo',
      imageSrc,
    });
  };

  const handleDiscardImage = () => {
    setImageSrc(null);
    setTitle('');
    setContent('');
    if (fileInputRef.current) {
        fileInputRef.current.value = '';
    }
  }

  const editorAnimationProps = {
    initial: { opacity: 0, scale: 0.9, y: 0 },
    animate: { opacity: 1, scale: 1, y: 0 },
    exit: { opacity: 0, scale: 0.95, transition: { duration: 0.2, ease: 'easeOut' } },
    transition: { type: 'spring', stiffness: 400, damping: 35 }
  };

  return (
    <>
      <motion.div
        className="fixed inset-0 bg-background/50 z-50 backdrop-blur-sm"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.3, ease: 'circOut' }}
        onClick={onClose}
        aria-hidden="true"
      ></motion.div>

      <div className="fixed inset-0 flex items-center justify-center p-4 z-[60] pointer-events-none">
        <motion.div
          {...editorAnimationProps}
          className="relative flex flex-col h-full max-h-[95vh] w-full max-w-md bg-card rounded-lg shadow-2xl pointer-events-auto overflow-hidden"
        >
          <div className="flex-grow p-6 overflow-y-auto">
            <AnimatePresence mode="wait">
              {imageSrc ? (
                <motion.div
                  key="form"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-4"
                >
                  <div className="relative w-full overflow-hidden rounded-md aspect-video">
                    <img src={imageSrc} alt="Note preview" className="object-cover w-full h-full" />
                  </div>
                   <Input
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Photo Note Title"
                    className="text-xl font-bold font-headline bg-transparent"
                  />
                  <Textarea
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    placeholder="Add a description..."
                    className="text-base bg-transparent min-h-[100px]"
                  />
                </motion.div>
              ) : (
                <motion.div
                  key="capture"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex flex-col items-center justify-center h-full space-y-4"
                >
                  <h2 className="text-2xl font-bold text-center font-headline">Create Photo Note</h2>
                  <div className="relative flex items-center justify-center w-full overflow-hidden rounded-md aspect-video bg-muted">
                    {hasCameraPermission === false && <p className="p-4 text-center text-muted-foreground">Camera access is disabled. Please enable it in your browser settings or upload an image.</p>}
                    <video ref={videoRef} className="w-full h-full object-cover" autoPlay muted playsInline />
                    <canvas ref={canvasRef} className="hidden" />
                  </div>

                  {hasCameraPermission === null && (
                     <Alert>
                        <AlertTitle>Requesting Camera...</AlertTitle>
                        <AlertDescription>Waiting for camera permission.</AlertDescription>
                    </Alert>
                  )}
                 
                  <div className="flex flex-col w-full gap-4 sm:flex-row">
                    <Button size="lg" className="flex-1" onClick={handleCapture} disabled={!hasCameraPermission}>
                        <Camera className="mr-2" />
                        Take Photo
                    </Button>
                     <Button size="lg" variant="secondary" className="flex-1" onClick={() => fileInputRef.current?.click()}>
                        <Upload className="mr-2" />
                        Upload
                    </Button>
                    <input type="file" ref={fileInputRef} onChange={handleFileChange} accept="image/*" className="hidden" />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          
          <footer className="flex items-center justify-end p-4 border-t gap-2 bg-background/50">
            {imageSrc && (
              <>
                <Button variant="ghost" onClick={handleDiscardImage}>
                    <RefreshCw className="mr-2" />
                    Retake
                </Button>
                 <Button onClick={handleSaveNote}>
                    <Save className="mr-2"/>
                    Save Note
                </Button>
              </>
            )}
             <Button variant="ghost" size="icon" onClick={onClose} className="absolute top-3 right-3"><X /></Button>
          </footer>
        </motion.div>
      </div>
    </>
  );
}
