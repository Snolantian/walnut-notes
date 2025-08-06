
'use client';

import { useState, useEffect, useContext, useRef, useCallback, useMemo } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpDown, Check } from 'lucide-react';

import NoteCard from '@/components/NoteCard';
import { NoteContext, type Note, type SortOrder } from '@/context/NoteContext';
import EmptyState from '@/components/EmptyState';
import NoteEditor from '@/components/NoteEditor';
import VoiceNoteRecorder from '@/components/VoiceNoteRecorder';
import PhotoNoteCreator from '@/components/PhotoNoteCreator';
import VoiceNotePlayer from '@/components/VoiceNotePlayer';
import OnboardingGuide from '@/components/OnboardingGuide';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from './ui/sheet';
import { useHaptic } from '@/context/HapticContext';
import { cn } from '@/lib/utils';

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.05,
      delayChildren: 0.1, // Wait for sort button to settle
    },
  },
};

const itemVariants = {
  hidden: { y: 20, opacity: 0, scale: 0.95 },
  visible: {
    y: 0,
    opacity: 1,
    scale: 1,
    transition: {
      type: 'spring',
      damping: 20,
      stiffness: 200,
    },
  },
  exit: {
    opacity: 0,
    scale: 0.5,
    transition: {
      duration: 0.3,
      ease: 'backIn'
    },
  },
};

const sortOptions: { label: string, value: SortOrder }[] = [
    { label: 'Last Opened', value: 'lastOpened' },
    { label: 'Date Created', value: 'newestFirst' },
    { label: 'Alphabetical', value: 'alphabetical' },
];

export default function PageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const noteIdParam = searchParams.get('note');
  const actionParam = searchParams.get('action');
  const typeParam = searchParams.get('type');
  
  const selectedIdFromUrl = noteIdParam ? parseInt(noteIdParam, 10) : null;
  const [activeNoteId, setActiveNoteId] = useState<number | null>(null);

  useEffect(() => {
    if (selectedIdFromUrl !== activeNoteId) {
      setActiveNoteId(selectedIdFromUrl);
    }
  }, [selectedIdFromUrl, activeNoteId]);

  const isCreating = actionParam === 'create';
  const createType = typeParam as 'text' | 'voice' | 'photo' | null;

  const [highlightedId, setHighlightedId] = useState<number | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [isReady, setIsReady] = useState(false);
  const [isSortSheetOpen, setIsSortSheetOpen] = useState(false);
  const pressTimer = useRef<NodeJS.Timeout>();
  const isLongPress = useRef(false);
  const [newNoteId, setNewNoteId] = useState<number | null>(null);

  const { notes, addNote, updateNote, deleteNote, isLoaded, setLastVisited, sortOrder, setSortOrder } = useContext(NoteContext);
  const { triggerHaptic } = useHaptic();

  const isNoteEditorOpen = !!activeNoteId || isCreating || showOnboarding;

  useEffect(() => {
    const hasSeenOnboarding = localStorage.getItem('hasSeenOnboarding');
    if (!hasSeenOnboarding) {
      setShowOnboarding(true);
    }
    setIsReady(true);
  }, []);

  useEffect(() => {
    if (isCreating && !newNoteId) {
        setNewNoteId(Date.now());
    } else if (!isCreating && newNoteId) {
        setNewNoteId(null);
    }
  }, [isCreating, newNoteId]);

  useEffect(() => {
    if (highlightedId) {
      const timer = setTimeout(() => {
        setHighlightedId(null);
      }, 1200);
      return () => clearTimeout(timer);
    }
  }, [highlightedId]);
  
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'n') {
        e.preventDefault();
        if (!isNoteEditorOpen) {
          router.push('/?action=create&type=text');
        }
        return;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isNoteEditorOpen, router]);
  
  const sortedNotes = useMemo(() => {
    const notesToSort = [...notes];
    switch(sortOrder) {
      case 'lastOpened':
        return notesToSort.sort((a, b) => (b.lastOpened || b.id) - (a.lastOpened || a.id));
      case 'newestFirst':
        return notesToSort.sort((a, b) => b.id - a.id);
      case 'alphabetical':
        return notesToSort.sort((a, b) => a.title.localeCompare(b.title));
      default:
        return notesToSort;
    }
  }, [notes, sortOrder]);


  const selectedNote = notes.find((note) => note.id === activeNoteId);
  const selectedVoiceNote = notes.find((note) => note.id === activeNoteId);

  const handleCloseAndHighlight = useCallback((noteIdToHighlight: number | null) => {
    router.push('/', { scroll: false });
    setActiveNoteId(null);
    if (noteIdToHighlight) {
      setHighlightedId(noteIdToHighlight);
    }
  }, [router]);

  const handleSaveNewNote = useCallback((noteData: { title: string; content: string }) => {
    if (newNoteId) {
      const resultId = addNote({ ...noteData, type: 'text' }, newNoteId);
      if (resultId !== -1) {
        handleCloseAndHighlight(resultId);
      } else {
        router.push('/', { scroll: false });
        setActiveNoteId(null);
      }
    }
  }, [addNote, handleCloseAndHighlight, newNoteId, router]);

  const handleUpdateNote = useCallback((noteData: { title: string; content: string }) => {
    if (activeNoteId) {
      updateNote(activeNoteId, noteData);
    }
    handleCloseAndHighlight(activeNoteId);
  }, [handleCloseAndHighlight, activeNoteId, updateNote]);
  
  const handleUpdateVoiceNote = useCallback((noteData: { title: string }) => {
    if (activeNoteId) {
      updateNote(activeNoteId, noteData);
    }
    handleCloseAndHighlight(activeNoteId);
  }, [handleCloseAndHighlight, activeNoteId, updateNote]);

  const handleSaveNewVoiceNote = useCallback((noteData: Omit<Note, 'id' | 'date'>) => {
    if (newNoteId) {
      const resultId = addNote(noteData, newNoteId);
      if (resultId !== -1) {
        handleCloseAndHighlight(resultId);
      } else {
        router.push('/', { scroll: false });
        setActiveNoteId(null);
      }
    }
  }, [addNote, handleCloseAndHighlight, newNoteId, router]);

  const handleSaveNewPhotoNote = useCallback((noteData: Omit<Note, 'id' | 'date'>) => {
    if (newNoteId) {
      const resultId = addNote(noteData, newNoteId);
      if (resultId !== -1) {
        handleCloseAndHighlight(resultId);
      } else {
        router.push('/', { scroll: false });
        setActiveNoteId(null);
      }
    }
  }, [addNote, handleCloseAndHighlight, newNoteId, router]);


  const handlePointerDown = (noteId: number) => {
    isLongPress.current = false;
    pressTimer.current = setTimeout(() => {
      isLongPress.current = true;
      setDeletingId(noteId);
    }, 500);
  };

  const handlePointerUp = () => {
    clearTimeout(pressTimer.current);
  };

  const handleCardClick = (note: Note) => {
    if (isLongPress.current) {
      isLongPress.current = false;
      return;
    }

    if (deletingId && deletingId === note.id) {
      setDeletingId(null);
      return;
    }

    if (deletingId && deletingId !== note.id) {
      setDeletingId(null);
      return;
    }

    setLastVisited(note.id);
    router.push(`/?note=${note.id}`, { scroll: false });
  };

  const handleDelete = (noteId: number) => {
    deleteNote(noteId);
    setDeletingId(null);
  };

  const temporaryNewNote: Note | null = isCreating && createType === 'text' && newNoteId
    ? {
        id: newNoteId,
        title: '',
        content: '',
        date: new Date().toLocaleDateString('en-US', {
          year: 'numeric',
          month: 'long',
          day: 'numeric',
        }),
        type: 'text',
      }
    : null;

  const handleContainerClick = () => {
    if (deletingId) {
      setDeletingId(null);
    }
  };

  const handleFinishOnboarding = () => {
    localStorage.setItem('hasSeenOnboarding', 'true');
    setShowOnboarding(false);
  };
  
  const handleSortSelect = (order: SortOrder) => {
    triggerHaptic([10, 150, 5]);
    setSortOrder(order);
    setTimeout(() => {
        setIsSortSheetOpen(false);
    }, 200);
  }

  const handleSortSheetOpened = (isOpen: boolean) => {
    setIsSortSheetOpen(isOpen);
    if (!isOpen) {
        triggerHaptic();
    }
  }

  return (
    <div className="container mx-auto px-4 py-8" onClick={handleContainerClick}>
      <motion.div
        animate={{ 
          filter: isNoteEditorOpen || isSortSheetOpen ? 'blur(8px)' : 'blur(0px)',
          scale: isSortSheetOpen ? 0.98 : 1
        }}
        transition={{ type: 'spring', stiffness: 180, damping: 30 }}
        className="origin-center"
      >
        <div className="flex justify-between items-center mb-8">
            <h1 className="text-3xl font-bold text-primary sm:text-4xl font-headline">Your Notes</h1>
             <Sheet open={isSortSheetOpen} onOpenChange={handleSortSheetOpened}>
                <SheetTrigger asChild>
                    <motion.button
                        onPressStart={() => triggerHaptic()}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95, boxShadow: '0 4px 10px hsla(var(--primary), 0.2)' }}
                        transition={{ scale: { type: "spring", stiffness: 150, damping: 22 }, boxShadow: { duration: 0.1 } }}
                        className="p-2 rounded-full transition-shadow hover:shadow-glow-sm"
                        aria-label="Sort notes"
                    >
                        <motion.div
                           animate={{ rotate: isSortSheetOpen ? 180 : 0 }}
                           transition={{ type: "spring", stiffness: 150, damping: 22, restDelta: 0.01 }}
                        >
                            <ArrowUpDown className="w-6 h-6 text-primary" />
                        </motion.div>
                    </motion.button>
                </SheetTrigger>
                <SheetContent 
                  side="bottom" 
                  className="rounded-t-[24px] sm:max-w-md mx-auto p-4 border-t-0 bg-background/80 backdrop-blur-xl shadow-2xl"
                  onOpenAutoFocus={(e) => e.preventDefault()}
                  onCloseAutoFocus={(e) => e.preventDefault()}
                >
                    <SheetHeader className="mb-4">
                        <SheetTitle className="text-center text-xl font-headline">Sort By</SheetTitle>
                    </SheetHeader>
                    <motion.ul
                      className="space-y-2"
                      variants={{
                          visible: { transition: { staggerChildren: 0.05 }}
                      }}
                      initial="hidden"
                      animate="visible"
                    >
                        {sortOptions.map(option => {
                           const isSelected = sortOrder === option.value;
                           return (
                               <motion.li
                                key={option.value}
                                variants={{
                                    hidden: { opacity: 0, y: 10 },
                                    visible: { opacity: 1, y: 0 },
                                }}
                                transition={{ type: "spring", stiffness: 200, damping: 25 }}
                               >
                                   <motion.button
                                    onClick={() => handleSortSelect(option.value)}
                                    className={cn(
                                        "w-full flex items-center justify-center p-4 rounded-lg text-lg font-medium transition-colors duration-200 relative",
                                        isSelected ? "bg-primary text-primary-foreground" : "bg-muted hover:bg-muted/80"
                                    )}
                                    whileTap={{ scale: 0.98, backgroundColor: isSelected ? 'hsl(var(--primary))' : 'hsla(var(--muted), 0.7)' }}
                                    transition={{ type: "spring", stiffness: 160, damping: 20 }}
                                   >
                                      <span>{option.label}</span>
                                      <AnimatePresence>
                                      {isSelected && (
                                        <motion.div
                                            layoutId="sort-checkmark"
                                            initial={{ opacity: 0, scale: 0.5 }}
                                            animate={{ opacity: 1, scale: 1, transition: { type: 'spring', stiffness: 500, damping: 30 } }}
                                            exit={{ opacity: 0, scale: 0.5 }}
                                            className="absolute right-4 text-primary-foreground"
                                        >
                                            <Check />
                                        </motion.div>
                                      )}
                                      </AnimatePresence>
                                   </motion.button>
                               </motion.li>
                           )
                        })}
                    </motion.ul>
                </SheetContent>
            </Sheet>
        </div>
        
        <AnimatePresence mode="wait">
          {isLoaded && sortedNotes.length > 0 && (
              <motion.div
                key="notes-grid"
                className="columns-1 sm:columns-2 lg:columns-3 gap-4 space-y-4"
                variants={containerVariants}
                initial="hidden"
                animate="visible"
                layout
                transition={{ type: 'spring', stiffness: 600, damping: 50, mass: 0.5 }}
              >
                <AnimatePresence>
                  {sortedNotes.map((note) => (
                    <motion.div
                      key={note.id}
                      layout="position"
                      variants={itemVariants}
                      initial="hidden"
                      animate="visible"
                      exit="exit"
                      onPointerDown={() => handlePointerDown(note.id)}
                      onPointerUp={handlePointerUp}
                      onPointerLeave={handlePointerUp}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleCardClick(note);
                      }}
                      className="cursor-pointer break-inside-avoid"
                      aria-label={`View note: ${note.title}`}
                      style={{
                        visibility: activeNoteId === note.id ? 'hidden' : 'visible'
                      }}
                      transition={{ type: 'spring', stiffness: 600, damping: 50, mass: 0.5 }}
                    >
                      <NoteCard
                        {...note}
                        isHighlighted={note.id === highlightedId}
                        isDeleting={note.id === deletingId}
                        onDeleteClick={() => handleDelete(note.id)}
                        layoutId={`note-card-${note.id}`}
                      />
                    </motion.div>
                  ))}
                </AnimatePresence>
              </motion.div>
          )}

          {isLoaded && notes.length === 0 && (
            <motion.div key="empty-state">
              <EmptyState />
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      <AnimatePresence onExitComplete={() => setActiveNoteId(null)}>
        {isReady && showOnboarding && <OnboardingGuide onFinish={handleFinishOnboarding} />}
        
        {selectedNote && selectedNote.type !== 'voice' && (
          <NoteEditor
            key={selectedNote.id}
            note={selectedNote}
            layoutId={`note-card-${selectedNote.id}`}
            onClose={() => handleCloseAndHighlight(selectedNote.id)}
            onSave={handleUpdateNote}
          />
        )}
        {selectedVoiceNote && selectedVoiceNote.type === 'voice' &&(
          <VoiceNotePlayer
            key={selectedVoiceNote.id}
            note={selectedVoiceNote}
            layoutId={`note-card-${selectedVoiceNote.id}`}
            onClose={() => handleCloseAndHighlight(selectedVoiceNote.id)}
            onSave={handleUpdateVoiceNote}
          />
        )}
        {isCreating && createType === 'text' && temporaryNewNote && (
          <NoteEditor
            key={temporaryNewNote.id}
            note={temporaryNewNote}
            isCreating
            onClose={() => handleCloseAndHighlight(null)}
            onSave={handleSaveNewNote}
          />
        )}
        {isCreating && createType === 'voice' && (
          <VoiceNoteRecorder
            onClose={() => handleCloseAndHighlight(null)}
            onSave={handleSaveNewVoiceNote}
          />
        )}
        {isCreating && createType === 'photo' && (
          <PhotoNoteCreator
            onClose={() => handleCloseAndHighlight(null)}
            onSave={handleSaveNewPhotoNote}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

    