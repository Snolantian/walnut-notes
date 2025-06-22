'use client';

import { useState, useEffect, useContext, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import NoteCard from '@/components/NoteCard';
import NoteEditor from '@/components/NoteEditor';
import VoiceNoteRecorder from '@/components/VoiceNoteRecorder';
import PhotoNoteCreator from '@/components/PhotoNoteCreator';
import VoiceNotePlayer from '@/components/VoiceNotePlayer';
import { useUI } from '@/context/UIContext';
import { NoteContext, type Note } from '@/context/NoteContext';
import { useHaptic } from '@/context/HapticContext';
import EmptyState from '@/components/EmptyState';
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
  const [newNoteId, setNewNoteId] = useState<number | null>(null);
  const pressTimer = useRef<NodeJS.Timeout>();
  const isLongPress = useRef(false);

  const { isNoteEditorOpen, setIsNoteEditorOpen, isCreatingNote, setIsCreatingNote, isCreatingVoiceNote, setIsCreatingVoiceNote, isCreatingPhotoNote, setIsCreatingPhotoNote } = useUI();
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
    const isCreating = isCreatingNote || isCreatingVoiceNote || isCreatingPhotoNote;
    if (isCreating && newNoteId === null) {
      setNewNoteId(Date.now());
    } else if (!isCreating && newNoteId !== null) {
      setNewNoteId(null);
    }
  }, [isCreatingNote, isCreatingVoiceNote, isCreatingPhotoNote, newNoteId]);

  useEffect(() => {
    if (highlightedId) {
      const timer = setTimeout(() => {
        setHighlightedId(null);
      }, 1200);
      return () => clearTimeout(timer);
    }
  }, [highlightedId]);

  const selectedNote = notes.find((note) => note.id === selectedId);
  const selectedVoiceNote = notes.find((note) => note.id === selectedVoiceNoteId);
  
  const handleCloseAndHighlight = (noteIdToHighlight: number | null) => {
    if (noteIdToHighlight) {
      setHighlightedId(noteIdToHighlight);
    }
    setSelectedId(null);
    setSelectedVoiceNoteId(null);
    setIsCreatingNote(false);
    setIsCreatingVoiceNote(false);
    setIsCreatingPhotoNote(false);
  };

  const handleSaveNewNote = (noteData: { title: string; content: string }) => {
    if (newNoteId) {
      const resultId = addNote({ ...noteData, type: 'text' }, newNoteId);
      if (resultId !== -1) {
        setLastVisitedNoteId(resultId);
        handleCloseAndHighlight(resultId);
      }
    }
  };
  
  const handleUpdateNote = (noteData: { title: string; content: string }) => {
    if (selectedId) {
      updateNote(selectedId, noteData);
      setLastVisitedNoteId(selectedId);
    }
    handleCloseAndHighlight(selectedId);
  }

  const handleUpdateVoiceNote = (noteData: { title: string }) => {
    if (selectedVoiceNoteId) {
      updateNote(selectedVoiceNoteId, noteData);
      setLastVisitedNoteId(selectedVoiceNoteId);
    }
    handleCloseAndHighlight(selectedVoiceNoteId);
  };

  const handleSaveNewVoiceNote = (noteData: Omit<Note, 'id' | 'date'>) => {
    if (newNoteId) {
      const resultId = addNote(noteData, newNoteId);
      if (resultId !== -1) {
        setLastVisitedNoteId(resultId);
        handleCloseAndHighlight(resultId);
      }
    }
  }

  const handleSaveNewPhotoNote = (noteData: Omit<Note, 'id' | 'date'>) => {
    if (newNoteId) {
      const resultId = addNote(noteData, newNoteId);
      if (resultId !== -1) {
        setLastVisitedNoteId(resultId);
        handleCloseAndHighlight(resultId);
      }
    }
  }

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
            layoutId={`note-card-${temporaryNewNote.id}`}
            onClose={() => handleCloseAndHighlight(null)}
            onSave={handleSaveNewNote}
          />
        )}
        {isCreatingVoiceNote && newNoteId && (
          <VoiceNoteRecorder
            layoutId={`note-card-${newNoteId}`}
            onClose={() => handleCloseAndHighlight(null)}
            onSave={handleSaveNewVoiceNote}
          />
        )}
        {isCreatingPhotoNote && newNoteId && (
          <PhotoNoteCreator
            layoutId={`note-card-${newNoteId}`}
            onClose={() => handleCloseAndHighlight(null)}
            onSave={handleSaveNewPhotoNote}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
