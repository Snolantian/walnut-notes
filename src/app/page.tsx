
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
  hidden: { opacity: 1 },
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
  const isLongPress = useRef(false);

  const { isNoteEditorOpen, setIsNoteEditorOpen, isCreatingNote, setIsCreatingNote, isCreatingVoiceNote, setIsCreatingVoiceNote, isCreatingPhotoNote, setIsCreatingPhotoNote } = useUI();
  const { notes, addNote, updateNote, deleteNote, isLoaded } = useContext(NoteContext);

  useEffect(() => {
    setIsNoteEditorOpen(selectedId !== null || isCreatingNote || isCreatingVoiceNote || isCreatingPhotoNote);
  }, [selectedId, isCreatingNote, isCreatingVoiceNote, isCreatingPhotoNote, setIsNoteEditorOpen]);

  useEffect(() => {
    if (highlightedId) {
      const timer = setTimeout(() => {
        setHighlightedId(null);
      }, 1200);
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
    isLongPress.current = false;
    pressTimer.current = setTimeout(() => {
      isLongPress.current = true;
      setDeletingId(noteId);
    }, 500);
  };

  const handlePointerUp = () => {
    clearTimeout(pressTimer.current);
  };
  
  const handleCardClick = (noteId: number) => {
    // If the click was the result of a long press, do nothing.
    // This allows the delete icon to remain visible after the long press is released.
    if (isLongPress.current) {
        return;
    }
    
    // If we're in delete mode, tapping the card being deleted will cancel the mode.
    if (deletingId && deletingId === noteId) {
        setDeletingId(null);
        return;
    }
    // If we're in delete mode and tap another card, also cancel.
    if (deletingId && deletingId !== noteId) {
        setDeletingId(null);
        return;
    }

    // If not in delete mode, open the editor.
    setSelectedId(noteId);
  };

  const handleDelete = (noteId: number) => {
    deleteNote(noteId);
    setDeletingId(null);
  };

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

  const handleContainerClick = () => {
    if (deletingId) {
      setDeletingId(null);
    }
  }

  return (
    <div className="container mx-auto px-4 py-8" onClick={handleContainerClick}>
      <motion.div
        animate={{ filter: isNoteEditorOpen ? 'blur(10px)' : 'blur(0px)' }}
        transition={{ type: 'spring', stiffness: 500, damping: 40, mass: 1 }}
      >
        <h1 className="mb-8 text-4xl font-bold text-primary font-headline">Your Notes</h1>
        {isLoaded && (
          <motion.div
            className="columns-1 sm:columns-2 lg:columns-3 gap-4 space-y-4"
            variants={containerVariants}
            initial="hidden"
            animate="visible"
          >
            <AnimatePresence>
              {notes.map((note) => (
                <motion.div
                  key={note.id}
                  layoutId={`note-card-${note.id}`}
                  layout
                  variants={itemVariants}
                  exit="exit"
                  onPointerDown={() => handlePointerDown(note.id)}
                  onPointerUp={handlePointerUp}
                  onPointerLeave={handlePointerUp}
                  onClick={(e) => {
                    e.stopPropagation();
                    handleCardClick(note.id);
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
