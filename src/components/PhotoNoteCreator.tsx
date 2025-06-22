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
  layoutId?: string;
}

const IrisShutter = ({ onAnimationComplete }: { onAnimationComplete: () => void }) => (
    <motion.div
        className="absolute inset-0 z-20 bg-black pointer-events-none"
        initial={{ clipPath: 'circle(150% at 50% 50%)' }}
        animate={{ clipPath: ['circle(150% at 50% 50%)', 'circle(0% at 50% 50%)'] }}
        transition={{ duration: 0.5, times: [0, 1], ease: 'circIn' }}
        onAnimationComplete={onAnimationComplete}
    />
);


export default function PhotoNoteCreator({ onClose, onSave, layoutId }: PhotoNoteCreatorProps) {
  const { toast } = useToast();
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [imageSrc, setImageSrc] = useState<string | null>(null);
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);
  const [isTakingPhoto, setIsTakingPhoto] = useState(false);
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const imageDataUrl = useRef<string | null>(null);

  // Effect 1: Manage the camera stream lifecycle based on imageSrc
  useEffect(() => {
    let isCancelled = false;

    const getCameraPermission = async () => {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setHasCameraPermission(false);
        return;
      }
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true });
        if (isCancelled) {
          stream.getTracks().forEach(track => track.stop());
          return;
        }
        streamRef.current = stream;
        setHasCameraPermission(true); // This triggers the second effect
      } catch (error) {
        console.error('Error accessing camera:', error);
        setHasCameraPermission(false);
      }
    };

    if (!imageSrc) {
        setHasCameraPermission(null); // Show "requesting" state
        getCameraPermission();
    }

    return () => {
      isCancelled = true;
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
        streamRef.current = null;
      }
    }
  }, [imageSrc]);

  // Effect 2: Attach the stream to the video element when both are ready
  useEffect(() => {
    if (videoRef.current && streamRef.current && hasCameraPermission) {
        videoRef.current.srcObject = streamRef.current;
    }
  }, [hasCameraPermission, videoRef.current]); // Re-run when permission is granted/videoRef is available


  const handleCapture = () => {
    if (videoRef.current && canvasRef.current && !isTakingPhoto) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const context = canvas.getContext('2d');
      if (context) {
        context.drawImage(video, 0, 0, video.videoWidth, video.videoHeight);
        imageDataUrl.current = canvas.toDataURL('image/jpeg');
        setIsTakingPhoto(true);
      }
    }
  };
  
  const handleShutterComplete = () => {
    if (imageDataUrl.current) {
        setImageSrc(imageDataUrl.current);
    }
    setIsTakingPhoto(false);
  }
  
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

  const animationProps = layoutId
  ? {
      layoutId: layoutId,
      initial: { opacity: 0, scale: 0.3, y: '60%' },
      animate: { opacity: 1, scale: 1, y: 0 },
      exit: { opacity: 0, scale: 0.3, y: '60%', transition: { duration: 0.2, ease: 'easeOut' } },
      transition: { type: 'spring', stiffness: 400, damping: 35 },
    }
  : {
      initial: { opacity: 0, scale: 0.9 },
      animate: { opacity: 1, scale: 1 },
      exit: { opacity: 0, scale: 0.9 },
      transition: { type: 'spring', stiffness: 400, damping: 35 },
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
          {...animationProps}
          className="relative flex flex-col h-full max-h-[95vh] w-full max-w-sm sm:max-w-md bg-card rounded-lg shadow-2xl pointer-events-auto"
        >
          <div className="flex flex-col h-full w-full">
             <motion.div
              className="flex flex-col h-full w-full"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ delay: 0.1, duration: 0.2 }}
             >
              <header className="flex items-center justify-between p-4 border-b shrink-0">
                <div className="w-10">
                    {imageSrc && (
                        <Button variant="ghost" size="icon" onClick={handleDiscardImage} aria-label="Retake Photo">
                            <RefreshCw className="w-5 h-5" />
                        </Button>
                    )}
                </div>
                <h2 className="text-lg font-bold text-center font-headline">
                  {imageSrc ? 'Edit Details' : 'Create Photo Note'}
                </h2>
                <Button variant="ghost" size="icon" onClick={onClose} aria-label="Close">
                  <X className="w-5 h-5" />
                </Button>
              </header>

              <main className="flex-grow overflow-y-auto">
                <AnimatePresence mode="wait">
                  {imageSrc ? (
                    <motion.div
                      key="form"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="p-6 space-y-4 h-full flex flex-col"
                    >
                      <motion.div 
                        layoutId="photo-container"
                        className="relative w-full overflow-hidden rounded-md aspect-video shadow-md"
                      >
                        <img 
                            src={imageSrc} 
                            alt="Note preview" 
                            className="object-cover w-full h-full"
                         />
                      </motion.div>
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0, transition: { delay: 0.2, duration: 0.3 } }}
                        className="space-y-4 flex-grow flex flex-col"
                      >
                          <Input
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            placeholder="Photo Note Title"
                            className="text-xl sm:text-2xl font-bold font-headline bg-transparent border-0 shadow-none focus-visible:ring-0 focus-visible:ring-offset-0 h-auto p-0"
                            aria-label="Photo note title"
                          />
                          <Textarea
                            value={content}
                            onChange={(e) => setContent(e.target.value)}
                            placeholder="Add a description..."
                            className="text-base bg-transparent border-0 shadow-none focus-visible:ring-0 focus-visible:ring-offset-0 p-0 flex-grow resize-none"
                            aria-label="Photo note description"
                          />
                      </motion.div>
                    </motion.div>
                  ) : (
                    <motion.div
                      key="capture"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="flex flex-col items-center justify-center h-full p-6 space-y-4"
                    >
                      <motion.div 
                        layoutId="photo-container"
                        className="relative flex items-center justify-center w-full overflow-hidden rounded-md aspect-video bg-muted shadow-inner"
                      >
                        {hasCameraPermission === false && <p className="p-4 text-center text-muted-foreground">Camera access is disabled. Please enable it or upload an image.</p>}
                        <video 
                            ref={videoRef} 
                            className="w-full h-full object-cover" 
                            autoPlay 
                            muted 
                            playsInline
                        />
                        <canvas ref={canvasRef} className="hidden" />
                        {isTakingPhoto && <IrisShutter onAnimationComplete={handleShutterComplete} />}
                      </motion.div>
                      {hasCameraPermission === null && (
                        <Alert>
                            <AlertTitle>Requesting Camera...</AlertTitle>
                            <AlertDescription>Waiting for camera permission.</AlertDescription>
                        </Alert>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </main>
              
              <footer className="flex items-center justify-center p-4 border-t gap-4 shrink-0">
                {imageSrc ? (
                    <Button size="lg" className="w-full" onClick={handleSaveNote}>
                        <Save className="mr-2"/>
                        Save Note
                    </Button>
                ) : (
                    <>
                        <Button size="lg" className="flex-1" onClick={handleCapture} disabled={!hasCameraPermission || isTakingPhoto}>
                            <Camera className="mr-2" />
                            {isTakingPhoto ? '...' : 'Taking...'}
                        </Button>
                        <Button size="lg" variant="secondary" className="flex-1" onClick={() => fileInputRef.current?.click()} disabled={isTakingPhoto}>
                            <Upload className="mr-2" />
                            Upload
                        </Button>
                        <input type="file" ref={fileInputRef} onChange={handleFileChange} accept="image/*" className="hidden" />
                    </>
                )}
              </footer>
             </motion.div>
          </div>
        </motion.div>
      </div>
    </>
  );
}
