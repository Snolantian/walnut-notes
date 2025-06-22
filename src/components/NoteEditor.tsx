'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { ArrowLeft, Bold, Italic, ListTodo, Sparkles, Loader2 } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card } from '@/components/ui/card';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { enhanceNote } from '@/ai/flows/note-enhancer-flow';
import { useToast } from '@/hooks/use-toast';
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
  const { toast } = useToast();
  
  const [title, setTitle] = useState(note.title);
  const [content, setContent] = useState(note.content);
  const [isAiSheetOpen, setIsAiSheetOpen] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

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

  const handleAiAction = async (action: 'summarize' | 'rewrite') => {
    setIsProcessing(true);
    try {
      const result = await enhanceNote({ content, action });
      setContent(result.enhancedContent);
      toast({ title: 'Note Enhanced', description: `Your note has been successfully ${action === 'rewrite' ? 'rewritten' : 'summarized'}.` });
    } catch (error) {
      console.error('AI action failed:', error);
      toast({ variant: 'destructive', title: 'Error', description: 'Failed to enhance note. Please try again.' });
    } finally {
      setIsProcessing(false);
      setIsAiSheetOpen(false);
    }
  };

  const contentVariants = {
    hidden: { opacity: 0, y: 10 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        delay: 0.1,
        when: "beforeChildren",
        staggerChildren: 0.08,
        type: 'spring',
        stiffness: 300,
        damping: 30,
      }
    }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: { 
        y: 0, 
        opacity: 1,
        transition: { type: 'spring', stiffness: 300, damping: 30 } 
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
          className="relative flex flex-col h-full max-h-[95vh] w-full max-w-2xl bg-card rounded-lg shadow-2xl pointer-events-auto"
        >
          <motion.div
            variants={contentVariants}
            initial="hidden"
            animate="visible"
            exit="hidden"
            className="flex flex-col h-full w-full"
          >
            <motion.div variants={itemVariants} className="flex items-center p-4 border-b">
              <Button variant="ghost" size="icon" onClick={handleBack} aria-label="Go back">
                <ArrowLeft />
              </Button>
            </motion.div>

            <main className="flex-grow px-6 py-2 overflow-y-auto">
              <motion.div variants={itemVariants}>
                <Input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Note Title"
                  className="text-3xl font-bold border-none shadow-none focus-visible:ring-0 h-auto p-0 mb-4 font-headline bg-transparent"
                  aria-label="Note title"
                />
              </motion.div>
              <motion.div variants={itemVariants} className="h-full">
                <Textarea
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="Start writing..."
                  className="w-full h-full text-lg border-none shadow-none focus-visible:ring-0 resize-none p-0 leading-relaxed bg-transparent"
                  aria-label="Note content"
                />
              </motion.div>
            </main>

            <motion.footer variants={itemVariants} className="flex items-center justify-center p-4">
               <Card className="p-2 shadow-lg">
                <div className="flex items-center gap-2">
                  <Button variant="ghost" size="icon" disabled><Bold /></Button>
                  <Button variant="ghost" size="icon" disabled><Italic /></Button>
                  <Button variant="ghost" size="icon" disabled><ListTodo /></Button>
                  <Sheet open={isAiSheetOpen} onOpenChange={setIsAiSheetOpen}>
                    <SheetTrigger asChild>
                      <Button variant="ghost" size="icon" className="text-primary hover:text-primary">
                        <Sparkles />
                      </Button>
                    </SheetTrigger>
                    <SheetContent side="bottom">
                      <SheetHeader>
                        <SheetTitle>AI Writing Assistant</SheetTitle>
                        <SheetDescription>Enhance your note with a single tap.</SheetDescription>
                      </SheetHeader>
                      <div className="grid grid-cols-2 gap-4 py-4">
                        <Button size="lg" variant="outline" onClick={() => handleAiAction('summarize')} disabled={isProcessing}>
                          {isProcessing && <Loader2 className="mr-2 animate-spin" />}
                          Summarize
                        </Button>
                        <Button size="lg" variant="outline" onClick={() => handleAiAction('rewrite')} disabled={isProcessing}>
                          {isProcessing && <Loader2 className="mr-2 animate-spin" />}
                          Rewrite
                        </Button>
                      </div>
                    </SheetContent>
                  </Sheet>
                </div>
              </Card>
            </motion.footer>
          </motion.div>
        </motion.div>
      </div>
    </>
  );
}
