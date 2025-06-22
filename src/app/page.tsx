'use client';

import { useState, useEffect, useContext } from 'react';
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
    scale: 0.95,
    transition: {
      duration: 0.2
    }
  }
};

export default function Home() {
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [highlightedId, setHighlightedId] = useState<number | null>(null);

  const { isNoteEditorOpen, setIsNoteEditorOpen, isCreatingNote, setIsCreatingNote, isCreatingVoiceNote, setIsCreatingVoiceNote, isCreatingPhotoNote, setIsCreatingPhotoNote } = useUI();
  const { notes, addNote, updateNote } = useContext(NoteContext);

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
        >
          {notes.map((note) => (
            <motion.div
              key={note.id}
              layoutId={`note-card-${note.id}`}
              transition={{ type: "spring", stiffness: 400, damping: 30, mass: 0.8 }}
              onClick={() => setSelectedId(note.id)}
              className="break-inside-avoid cursor-pointer"
              aria-label={`View note: ${note.title}`}
              variants={itemVariants}
              exit="exit"
              whileHover={{ y: -4, transition: { type: 'spring', stiffness: 400, damping: 25 } }}
              whileTap={{ scale: 0.97, transition: { type: 'spring', stiffness: 400, damping: 25 } }}
            >
              <NoteCard {...note} isHighlighted={note.id === highlightedId} />
            </motion.div>
          ))}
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
