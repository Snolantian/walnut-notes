'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { ArrowLeft } from 'lucide-react';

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
}

export default function NoteEditor({ note, layoutId, onClose, onSave }: NoteEditorProps) {
  const router = useRouter();
  
  const [title, setTitle] = useState(note.title);
  const [content, setContent] = useState(note.content);
  const [showCaret, setShowCaret] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    // We only want to auto-focus and show the caret when a note is fully opened.
    // The delay should be slightly longer than the spring animation duration.
    const focusTimer = setTimeout(() => {
      if (textareaRef.current) {
        textareaRef.current.focus();
        // Move cursor to the end of the text
        const textLength = textareaRef.current.value.length;
        textareaRef.current.setSelectionRange(textLength, textLength);
        setShowCaret(true);
      }
    }, 300); // A safe delay for the spring animation to settle.

    return () => {
      clearTimeout(focusTimer);
    };
  }, []); // Run only once when the component mounts.


  const handleBack = () => {
    // If it's a new note (ID is negative) or an existing note, and there are changes, save them.
    const hasChanges = title !== note.title || content !== note.content;
    const isNewNoteWithContent = note.id < 0 && (title.trim() || content.trim());

    if (onSave && (isNewNoteWithContent || (note.id > 0 && hasChanges))) {
      onSave({ title, content });
    }
    
    if (onClose) {
      onClose();
    } else {
      router.back();
    }
  };
  
  const editorAnimationProps = layoutId
    ? { 
        layoutId: layoutId,
        transition: { type: 'spring', stiffness: 500, damping: 40, mass: 1 } 
      }
    : {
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
        onClick={handleBack}
        aria-hidden="true"
      ></motion.div>

      <div className="fixed inset-0 flex items-center justify-center p-4 z-[60] pointer-events-none">
        <motion.div
          {...editorAnimationProps}
          className="relative flex flex-col h-full max-h-[95vh] w-full max-w-2xl bg-card rounded-lg shadow-2xl pointer-events-auto overflow-hidden"
        >
          <motion.div 
            className="flex flex-col h-full w-full"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, transition: { delay: 0.1, duration: 0.2 } }}
            exit={{ opacity: 0, transition: { duration: 0.1 } }}
          >
            <div className="flex items-center p-4 border-b">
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
            </div>

            <main className="flex-grow px-6 py-4 overflow-y-auto">
              <div className="h-full">
                <Textarea
                  ref={textareaRef}
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="Start writing..."
                  className="w-full h-full text-base sm:text-lg border-none shadow-none focus-visible:ring-0 focus-visible:ring-offset-0 resize-none p-0 leading-relaxed bg-transparent"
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
