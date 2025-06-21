'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Bold, Italic, ListTodo, Sparkles, Loader2 } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card } from '@/components/ui/card';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { enhanceNote } from '@/ai/flows/note-enhancer-flow';
import { useToast } from '@/hooks/use-toast';

interface Note {
  id: number;
  title: string;
  content: string;
  date: string;
}

interface NoteEditorProps {
  note: Note;
  layoutId?: string;
  onClose?: () => void;
}

export default function NoteEditor({ note, layoutId, onClose }: NoteEditorProps) {
  const router = useRouter();
  const { toast } = useToast();
  
  const [title, setTitle] = useState(note.title);
  const [content, setContent] = useState(note.content);
  const [isAiSheetOpen, setIsAiSheetOpen] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isClosing, setIsClosing] = useState(false);

  const handleBack = () => {
    setIsClosing(true);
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
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        delay: 0.1,
        when: "beforeChildren",
        staggerChildren: 0.07,
        type: 'spring', 
        stiffness: 400, 
        damping: 40 
      }
    },
    exit: {
      opacity: 0,
      transition: {
        duration: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0, scale: 0.98 },
    visible: { 
        y: 0, 
        opacity: 1, 
        scale: 1,
        transition: { type: 'spring', stiffness: 300, damping: 30 } 
    },
    exit: {
      y: 20, 
      opacity: 0,
      scale: 0.98, 
      transition: { duration: 0.15 } 
    }
  };

  const toolbarContainerVariants = {
    visible: {
      transition: {
        staggerChildren: 0.05,
        delayChildren: 0.15, // Delay after the main content fades in
      },
    },
  };
  
  const toolbarItemVariants = {
    hidden: { y: 15, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: { type: 'spring', stiffness: 500, damping: 30 },
    },
    exit: {
        y: 15,
        opacity: 0,
        transition: { duration: 0.15 }
    }
  };
  
  return (
    <>
      <motion.div
        className="fixed inset-0 bg-background/50 z-50 backdrop-blur-sm"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.4, ease: 'easeInOut' }}
        onClick={handleBack}
        aria-hidden="true"
      ></motion.div>

      <div className="fixed inset-0 flex items-center justify-center p-4 z-[60] pointer-events-none">
        <motion.div
          layoutId={layoutId}
          className="relative flex flex-col h-full max-h-[95vh] w-full max-w-2xl bg-card rounded-lg shadow-2xl pointer-events-auto"
          transition={{ type: 'spring', stiffness: 400, damping: 40, mass: 0.8 }}
        >
          <AnimatePresence onExitComplete={onClose}>
            {!isClosing && (
              <motion.div
                key="editor-content"
                variants={contentVariants}
                initial="hidden"
                animate="visible"
                exit="exit"
                className="flex flex-col h-full w-full"
              >
                <motion.header variants={itemVariants} className="flex items-center p-4 border-b">
                  <Button variant="ghost" size="icon" onClick={handleBack} aria-label="Go back">
                    <ArrowLeft />
                  </Button>
                </motion.header>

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

                <motion.div 
                  variants={itemVariants} 
                  className="absolute bottom-4 left-1/2 -translate-x-1/2 w-auto z-20"
                >
                  <Card className="p-2 shadow-lg">
                    <motion.div
                      className="flex items-center gap-2"
                      variants={toolbarContainerVariants}
                    >
                      <motion.div variants={toolbarItemVariants}>
                        <Button variant="ghost" size="icon" disabled><Bold /></Button>
                      </motion.div>
                      <motion.div variants={toolbarItemVariants}>
                        <Button variant="ghost" size="icon" disabled><Italic /></Button>
                      </motion.div>
                      <motion.div variants={toolbarItemVariants}>
                        <Button variant="ghost" size="icon" disabled><ListTodo /></Button>
                      </motion.div>
                      <motion.div variants={toolbarItemVariants}>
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
                      </motion.div>
                    </motion.div>
                  </Card>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </>
  );
}
