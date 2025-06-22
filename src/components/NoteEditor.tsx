'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { ArrowLeft } from 'lucide-react';
import Image from 'next/image';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import type { Note } from '@/context/NoteContext';

type NoteForSaving = {
  title: string;
  content: string;
}

interface NoteEditorProps {
  note: Note;
  layoutId?: string;
  onClose?: () => void;
  onSave?: (note: NoteForSaving) => void;
  isCreating?: boolean;
}

export default function NoteEditor({ note, layoutId, onClose, onSave, isCreating }: NoteEditorProps) {
  const router = useRouter();
  
  const [title, setTitle] = useState(note.title);
  const [content, setContent] = useState(note.content);
  const [showCaret, setShowCaret] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleBack = useCallback(() => {
    const hasChanges = title !== note.title || content !== note.content;
    const isNewNoteWithContent = isCreating && (title.trim() || (content && content.trim()));

    if (onSave && (isNewNoteWithContent || (!isCreating && hasChanges))) {
      onSave({ title, content });
    }
    
    if (onClose) {
      onClose();
    } else {
      router.back();
    }
  }, [title, content, note.title, note.content, isCreating, onSave, onClose, router]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        handleBack();
      }
      // Save with Ctrl/Cmd + S
      if ((event.metaKey || event.ctrlKey) && event.key === 's') {
        event.preventDefault();
        handleBack();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [handleBack]);

  useEffect(() => {
    const focusTimer = setTimeout(() => {
      if (isCreating || note.type === 'text' || note.type === 'photo') {
        if (textareaRef.current) {
            textareaRef.current.focus();
            const textLength = textareaRef.current.value.length;
            textareaRef.current.setSelectionRange(textLength, textLength);
            setShowCaret(true);
        }
      }
    }, 300);

    return () => {
      clearTimeout(focusTimer);
    };
  }, [isCreating, note.type]);


  const transition = { type: "spring", stiffness: 500, damping: 50, mass: 1 };

  const editorAnimationProps = isCreating
    ? {
        initial: { opacity: 0, scale: 0.3, y: '60%' },
        animate: { opacity: 1, scale: 1, y: 0 },
        exit: { opacity: 0, scale: 0.3, y: '60%', transition: { duration: 0.2, ease: 'easeOut' } },
        transition: transition
      }
    : layoutId
    ? { 
        layoutId: layoutId,
        transition: transition 
      }
    : {
        initial: { opacity: 0, scale: 0.95 },
        animate: { opacity: 1, scale: 1 },
        exit: { opacity: 0, scale: 0.95 },
        transition: { type: 'spring', stiffness: 400, damping: 40 }
    };

  return (
    <>
      <motion.div
        className="fixed inset-0 bg-background/50 z-50 backdrop-blur-sm"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.3, ease: 'circOut' }}
        onClick={handleBack}
        aria-hidden="true"
      ></motion.div>

      <div className="fixed inset-0 flex items-center justify-center p-4 z-[60] pointer-events-none">
        <motion.div
          {...editorAnimationProps}
          className="relative flex flex-col h-full max-h-[95vh] w-full max-w-2xl bg-card rounded-lg shadow-2xl pointer-events-auto overflow-hidden"
        >
          {note.type === 'photo' && note.imageSrc && (
              <motion.div 
                  layoutId={`photo-image-${note.id}`}
                  transition={transition}
                  className="relative w-full aspect-video mb-4 rounded-md overflow-hidden shadow-md flex-shrink-0 bg-muted"
              >
                  <Image
                      src={note.imageSrc} 
                      alt={note.title} 
                      fill 
                      className="object-contain" 
                      data-ai-hint="photo note"
                  />
              </motion.div>
          )}

          <motion.div 
            className="flex flex-col flex-grow overflow-hidden"
            initial={note.type === 'photo' ? { opacity: 0 } : { opacity: 1 }}
            animate={note.type === 'photo' ? { opacity: 1, transition: { delay: 0.2 } } : { opacity: 1 }}
            exit={note.type === 'photo' ? { opacity: 0, transition: { duration: 0.1 } } : { opacity: 1 }}
          >
            <header className="flex items-center p-4 border-b flex-shrink-0">
              <Button variant="ghost" size="icon" onClick={handleBack} aria-label="Go back">
                <ArrowLeft />
              </Button>
              <Input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Note Title"
                className="text-3xl sm:text-4xl lg:text-5xl font-bold border-none shadow-none focus-visible:ring-0 focus-visible:ring-offset-0 h-auto p-0 ml-4 flex-1 font-headline bg-transparent"
                aria-label="Note title"
              />
            </header>

            <main className="flex-grow flex flex-col p-6 overflow-y-auto">
              <div className="relative flex-grow">
                <Textarea
                  ref={textareaRef}
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder={note.type === 'photo' ? "Add a description..." : "Start writing..."}
                  className="absolute inset-0 w-full h-full text-base sm:text-lg border-none shadow-none focus-visible:ring-0 focus-visible:ring-offset-0 resize-none p-0 leading-relaxed bg-transparent"
                  aria-label="Note content"
                  style={{ caretColor: showCaret ? 'auto' : 'transparent' }}
                />
              </div>
            </main>
          </motion.div>
        </motion.div>
      </div>
    </>
  );
}
