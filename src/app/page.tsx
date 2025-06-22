'use client';

import { useState, useEffect, useContext, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import NoteCard from '@/components/NoteCard';
import NoteEditor from '@/components/NoteEditor';
import VoiceNoteRecorder from '@/components/VoiceNoteRecorder';
import PhotoNoteCreator from '@/components/PhotoNoteCreator';
import { useUI } from '@/context/UIContext';
import { NoteContext, type Note } from '@/context/NoteContext';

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
    scale: 0.8,
    transition: {
      duration: 0.3,
      ease: 'easeIn'
    }
  }
};

export default function Home() {
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [highlightedId, setHighlightedId] = useState<number | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const pressTimer = useRef<NodeJS.Timeout>();

  const { isNoteEditorOpen, setIsNoteEditorOpen, isCreatingNote, setIsCreatingNote, isCreatingVoiceNote, setIsCreatingVoiceNote, isCreatingPhotoNote, setIsCreatingPhotoNote } = useUI();
  const { notes, addNote, updateNote, deleteNote } = useContext(NoteContext);

  useEffect(() => {
    setIsNoteEditorOpen(selectedId !== null || isCreatingNote || isCreatingVoiceNote || isCreatingPhotoNote);
  }, [selectedId, isCreatingNote, isCreatingVoiceNote, isCreatingPhotoNote, setIsNoteEditorOpen]);

  useEffect(() => {
    if (highlightedId) {
      const timer = setTimeout(() => {
        setHighlightedId(null);
      }, 1200); // Glow animation is 1s, so this gives it time to finish.
      return () => clearTimeout(timer);
    }
  }, [highlightedId]);

  const selectedNote = notes.find((note) => note.id === selectedId);
  
  const handleCloseAndHighlight = (noteIdToHighlight: number | null) => {
    if (noteIdToHighlight) {
      setHighlightedId(noteIdToHighlight);
    }
    setSelectedId(null);
    setIsCreatingNote(false);
    setIsCreatingVoiceNote(false);
    setIsCreatingPhotoNote(false);
  };

  const handleSaveNewNote = (noteData: { title: string; content: string }) => {
    const newId = addNote({ ...noteData, type: 'text' });
    handleCloseAndHighlight(newId);
  };
  
  const handleUpdateNote = (noteData: { title: string; content: string }) => {
    if (selectedId) {
      updateNote(selectedId, noteData);
    }
    handleCloseAndHighlight(selectedId);
  }

  const handleSaveNewVoiceNote = (noteData: Omit<Note, 'id' | 'date'>) => {
    const newId = addNote(noteData);
    handleCloseAndHighlight(newId);
  }

  const handleSaveNewPhotoNote = (noteData: Omit<Note, 'id' | 'date'>) => {
    const newId = addNote(noteData);
    handleCloseAndHighlight(newId);
  }

  const handlePointerDown = (noteId: number) => {
    pressTimer.current = setTimeout(() => {
      if (isNoteEditorOpen || selectedId) return;
      if (typeof window !== 'undefined' && navigator.vibrate) {
        navigator.vibrate(50);
      }
      setDeletingId(noteId);
      setHighlightedId(null);
      setSelectedId(null);
    }, 500);
  };

  const handlePointerUp = () => {
    clearTimeout(pressTimer.current);
  };

  const handleCardClick = (noteId: number) => {
    if (deletingId) {
      if (deletingId !== noteId) {
        setDeletingId(null);
      }
      return;
    }
    setSelectedId(noteId);
  };

  const handleDelete = (noteId: number) => {
    if (typeof window !== 'undefined' && navigator.vibrate) {
      navigator.vibrate(100);
    }
    deleteNote(noteId);
    setDeletingId(null);
  };
  
  const cancelDeleteMode = () => {
    setDeletingId(null);
  }


  const temporaryNewNote: Note | null = isCreatingNote
    ? {
        id: -1, // Temporary ID for new notes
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


  return (
    <div className="container mx-auto px-4 py-8">
      <AnimatePresence>
        {deletingId !== null && (
          <motion.div
            className="fixed inset-0 bg-background/30 z-10"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, backdropFilter: 'blur(4px)' }}
            exit={{ opacity: 0 }}
            onClick={cancelDeleteMode}
            aria-hidden="true"
          />
        )}
      </AnimatePresence>

      <h1 className="mb-8 text-4xl font-bold text-primary font-headline">Pinned Notes</h1>
      <motion.div
        animate={{ filter: isNoteEditorOpen ? 'blur(10px)' : 'blur(0px)' }}
        transition={{ type: 'spring', stiffness: 500, damping: 40, mass: 1 }}
      >
        <motion.div
          className="gap-4 space-y-4 sm:columns-2 lg:columns-3"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          layout
        >
          <AnimatePresence>
            {notes.map((note) => (
              <motion.div
                key={note.id}
                layout
                transition={{ type: "spring", stiffness: 400, damping: 30, mass: 0.8 }}
                onPointerDown={() => handlePointerDown(note.id)}
                onPointerUp={handlePointerUp}
                onPointerLeave={handlePointerUp}
                onClick={() => handleCardClick(note.id)}
                className="break-inside-avoid cursor-pointer relative"
                aria-label={`View note: ${note.title}`}
                variants={itemVariants}
                exit="exit"
                animate={{
                  scale: deletingId === note.id ? 1.05 : 1,
                  zIndex: deletingId === note.id ? 30 : 20,
                  transition: { type: 'spring', stiffness: 300, damping: 20 }
                }}
                whileHover={!deletingId ? { y: -4, transition: { type: 'spring', stiffness: 400, damping: 25 } } : {}}
                whileTap={!deletingId ? { scale: 0.97, transition: { type: 'spring', stiffness: 400, damping: 25 } } : { scale: 1.05 }}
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
      </motion.div>

      <AnimatePresence>
        {selectedNote && (
          <NoteEditor
            key={selectedNote.id}
            note={selectedNote}
            layoutId={`note-card-${selectedNote.id}`}
            onClose={() => handleCloseAndHighlight(selectedNote.id)}
            onSave={handleUpdateNote}
          />
        )}
        {isCreatingNote && temporaryNewNote && (
           <NoteEditor
            key={temporaryNewNote.id}
            note={temporaryNewNote}
            onClose={() => handleCloseAndHighlight(null)}
            onSave={handleSaveNewNote}
          />
        )}
        {isCreatingVoiceNote && (
          <VoiceNoteRecorder
            onClose={() => handleCloseAndHighlight(null)}
            onSave={handleSaveNewVoiceNote}
          />
        )}
        {isCreatingPhotoNote && (
          <PhotoNoteCreator
            onClose={() => handleCloseAndHighlight(null)}
            onSave={handleSaveNewPhotoNote}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
