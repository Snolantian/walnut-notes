'use client';

import { useState, useEffect, useContext, useRef, useCallback } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import NoteCard from '@/components/NoteCard';
import { useUI } from '@/context/UIContext';
import { NoteContext, type Note } from '@/context/NoteContext';
import { useHaptic } from '@/context/HapticContext';
import EmptyState from '@/components/EmptyState';
import NoteEditor from '@/components/NoteEditor';
import VoiceNoteRecorder from '@/components/VoiceNoteRecorder';
import PhotoNoteCreator from '@/components/PhotoNoteCreator';
import VoiceNotePlayer from '@/components/VoiceNotePlayer';
import OnboardingGuide from '@/components/OnboardingGuide';


const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.07,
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
      type: 'spring',
      stiffness: 300,
      damping: 20,
    },
  },
};

export default function Home() {
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [selectedVoiceNoteId, setSelectedVoiceNoteId] = useState<number | null>(null);
  const [highlightedId, setHighlightedId] = useState<number | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [isReady, setIsReady] = useState(false);
  const pressTimer = useRef<NodeJS.Timeout>();
  const isLongPress = useRef(false);

  const { 
    isNoteEditorOpen, setIsNoteEditorOpen, 
    isCreatingNote, setIsCreatingNote, 
    isCreatingVoiceNote, setIsCreatingVoiceNote, 
    isCreatingPhotoNote, setIsCreatingPhotoNote,
    newNoteId, setNewNoteId,
    isCreateMenuOpen, setIsCreateMenuOpen,
    startCreatingNote
  } = useUI();
  const { notes, addNote, updateNote, deleteNote, isLoaded, setLastVisitedNoteId } = useContext(NoteContext);
  const { triggerHaptic } = useHaptic();

  useEffect(() => {
    const hasSeenOnboarding = localStorage.getItem('hasSeenOnboarding');
    if (!hasSeenOnboarding) {
        setShowOnboarding(true);
    }
    setIsReady(true);
  }, []);

  useEffect(() => {
    setIsNoteEditorOpen(selectedId !== null || selectedVoiceNoteId !== null || isCreatingNote || isCreatingVoiceNote || isCreatingPhotoNote);
  }, [selectedId, selectedVoiceNoteId, isCreatingNote, isCreatingVoiceNote, isCreatingPhotoNote, setIsNoteEditorOpen]);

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
      // New note shortcut
      if ((e.metaKey || e.ctrlKey) && e.key === 'n') {
        e.preventDefault();
        if (!isNoteEditorOpen) {
          startCreatingNote('text');
        }
        return;
      }

      // Close create menu with Escape key
      if (e.key === 'Escape') {
        if (isCreateMenuOpen) {
          e.preventDefault();
          setIsCreateMenuOpen(false);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isNoteEditorOpen, isCreateMenuOpen, startCreatingNote, setIsCreateMenuOpen]);

  const selectedNote = notes.find((note) => note.id === selectedId);
  const selectedVoiceNote = notes.find((note) => note.id === selectedVoiceNoteId);
  
  const handleCloseAndHighlight = useCallback((noteIdToHighlight: number | null) => {
    if (noteIdToHighlight) {
      setHighlightedId(noteIdToHighlight);
    }
    setSelectedId(null);
    setSelectedVoiceNoteId(null);
    setIsCreatingNote(false);
    setIsCreatingVoiceNote(false);
    setIsCreatingPhotoNote(false);
    setNewNoteId(null);
  }, [setIsCreatingNote, setIsCreatingVoiceNote, setIsCreatingPhotoNote, setNewNoteId]);

  const handleSaveNewNote = useCallback((noteData: { title: string; content: string }) => {
    if (newNoteId) {
      const resultId = addNote({ ...noteData, type: 'text' }, newNoteId);
      if (resultId !== -1) {
        setLastVisitedNoteId(resultId);
        handleCloseAndHighlight(resultId);
      }
    }
  }, [addNote, handleCloseAndHighlight, newNoteId, setLastVisitedNoteId]);
  
  const handleUpdateNote = useCallback((noteData: { title: string; content: string }) => {
    if (selectedId) {
      updateNote(selectedId, noteData);
      setLastVisitedNoteId(selectedId);
    }
    handleCloseAndHighlight(selectedId);
  }, [handleCloseAndHighlight, selectedId, setLastVisitedNoteId, updateNote]);

  const handleUpdateVoiceNote = useCallback((noteData: { title: string }) => {
    if (selectedVoiceNoteId) {
      updateNote(selectedVoiceNoteId, noteData);
      setLastVisitedNoteId(selectedVoiceNoteId);
    }
    handleCloseAndHighlight(selectedVoiceNoteId);
  }, [handleCloseAndHighlight, selectedVoiceNoteId, setLastVisitedNoteId, updateNote]);

  const handleSaveNewVoiceNote = useCallback((noteData: Omit<Note, 'id' | 'date'>) => {
    if (newNoteId) {
      const resultId = addNote(noteData, newNoteId);
      if (resultId !== -1) {
        setLastVisitedNoteId(resultId);
        handleCloseAndHighlight(resultId);
      }
    }
  }, [addNote, handleCloseAndHighlight, newNoteId, setLastVisitedNoteId]);

  const handleSaveNewPhotoNote = useCallback((noteData: Omit<Note, 'id' | 'date'>) => {
    if (newNoteId) {
      const resultId = addNote(noteData, newNoteId);
      if (resultId !== -1) {
        setLastVisitedNoteId(resultId);
        handleCloseAndHighlight(resultId);
      }
    }
  }, [addNote, handleCloseAndHighlight, newNoteId, setLastVisitedNoteId]);

  const handlePointerDown = (noteId: number) => {
    isLongPress.current = false;
    pressTimer.current = setTimeout(() => {
      isLongPress.current = true;
      setDeletingId(noteId);
      triggerHaptic(100);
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

    setLastVisitedNoteId(note.id);
    if (note.type === 'voice') {
      setSelectedVoiceNoteId(note.id);
    } else {
      setSelectedId(note.id);
    }
  };

  const handleDelete = (noteId: number) => {
    triggerHaptic([10, 0, 10]);
    deleteNote(noteId);
    setDeletingId(null);
  };

  const temporaryNewNote: Note | null = isCreatingNote && newNoteId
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
  }

  const handleFinishOnboarding = () => {
    localStorage.setItem('hasSeenOnboarding', 'true');
    setShowOnboarding(false);
  };

  return (
    <div className="container mx-auto px-4 py-8" onClick={handleContainerClick}>
      <motion.div
        animate={{ filter: isNoteEditorOpen || showOnboarding ? 'blur(10px)' : 'blur(0px)' }}
        transition={{ type: 'spring', stiffness: 500, damping: 40, mass: 1 }}
      >
        <h1 className="mb-8 text-3xl font-bold text-primary sm:text-4xl font-headline">Your Notes</h1>
        
        <AnimatePresence mode="wait">
          {isLoaded && notes.length > 0 && (
              <motion.div
                key="notes-grid"
                className="columns-1 sm:columns-2 lg:columns-3 gap-4 space-y-4"
                variants={containerVariants}
                initial="hidden"
                animate="visible"
                exit={{ opacity: 0 }}
              >
                <AnimatePresence>
                  {notes.map((note) => (
                    <motion.div
                      key={note.id}
                      layoutId={`note-card-${note.id}`}
                      variants={itemVariants}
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
                    >
                      <NoteCard
                        {...note}
                        isHighlighted={note.id === highlightedId}
                        isDeleting={note.id === deletingId}
                        onDeleteClick={() => handleDelete(note.id)}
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
      <AnimatePresence>
        {isReady && showOnboarding && <OnboardingGuide onFinish={handleFinishOnboarding} />}
        
        {selectedNote && (
          <NoteEditor
            key={selectedNote.id}
            note={selectedNote}
            layoutId={`note-card-${selectedNote.id}`}
            onClose={() => handleCloseAndHighlight(selectedNote.id)}
            onSave={handleUpdateNote}
          />
        )}
        {selectedVoiceNote && (
          <VoiceNotePlayer
            key={selectedVoiceNote.id}
            note={selectedVoiceNote}
            layoutId={`note-card-${selectedVoiceNote.id}`}
            onClose={() => handleCloseAndHighlight(selectedVoiceNote.id)}
            onSave={handleUpdateVoiceNote}
          />
        )}
        {isCreatingNote && temporaryNewNote && (
          <NoteEditor
            key={temporaryNewNote.id}
            note={temporaryNewNote}
            isCreating
            onClose={() => handleCloseAndHighlight(null)}
            onSave={handleSaveNewNote}
          />
        )}
        {isCreatingVoiceNote && newNoteId && (
          <VoiceNoteRecorder
            onClose={() => handleCloseAndHighlight(null)}
            onSave={handleSaveNewVoiceNote}
          />
        )}
        {isCreatingPhotoNote && newNoteId && (
          <PhotoNoteCreator
            onClose={() => handleCloseAndHighlight(null)}
            onSave={handleSaveNewPhotoNote}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
