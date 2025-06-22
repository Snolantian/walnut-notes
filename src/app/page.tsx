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
  const { isNoteEditorOpen, setIsNoteEditorOpen, isCreatingNote, setIsCreatingNote, isCreatingVoiceNote, setIsCreatingVoiceNote, isCreatingPhotoNote, setIsCreatingPhotoNote } = useUI();
  const { notes, addNote, updateNote } = useContext(NoteContext);

  useEffect(() => {
    setIsNoteEditorOpen(selectedId !== null || isCreatingNote || isCreatingVoiceNote || isCreatingPhotoNote);
  }, [selectedId, isCreatingNote, isCreatingVoiceNote, isCreatingPhotoNote, setIsNoteEditorOpen]);

  const selectedNote = notes.find((note) => note.id === selectedId);
  
  const handleCloseEditor = () => {
    setSelectedId(null);
    setIsCreatingNote(false);
    setIsCreatingVoiceNote(false);
    setIsCreatingPhotoNote(false);
  }

  const handleSaveNewNote = (noteData: { title: string; content: string }) => {
    addNote({ ...noteData, type: 'text' });
    handleCloseEditor();
  };
  
  const handleUpdateNote = (noteData: { title: string; content: string }) => {
    if (selectedId) {
      updateNote(selectedId, noteData);
    }
    handleCloseEditor();
  }

  const handleSaveNewVoiceNote = (noteData: Omit<Note, 'id' | 'date'>) => {
    addNote(noteData);
    handleCloseEditor();
  }

  const handleSaveNewPhotoNote = (noteData: Omit<Note, 'id' | 'date'>) => {
    addNote(noteData);
    handleCloseEditor();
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
        animate={{ filter: isNoteEditorOpen ? 'blur(4px)' : 'blur(0px)' }}
        transition={{ type: 'spring', stiffness: 100 }}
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
              onClick={() => setSelectedId(note.id)}
              className="break-inside-avoid cursor-pointer"
              aria-label={`View note: ${note.title}`}
              variants={itemVariants}
              exit="exit"
              whileHover={{ y: -4, transition: { type: 'spring', stiffness: 400, damping: 25 } }}
              whileTap={{ scale: 0.97, transition: { type: 'spring', stiffness: 400, damping: 25 } }}
            >
              <NoteCard {...note} />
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
            onClose={handleCloseEditor}
            onSave={handleUpdateNote}
          />
        )}
        {isCreatingNote && temporaryNewNote && (
           <NoteEditor
            key={temporaryNewNote.id}
            note={temporaryNewNote}
            onClose={handleCloseEditor}
            onSave={handleSaveNewNote}
          />
        )}
        {isCreatingVoiceNote && (
          <VoiceNoteRecorder
            onClose={handleCloseEditor}
            onSave={handleSaveNewVoiceNote}
          />
        )}
        {isCreatingPhotoNote && (
          <PhotoNoteCreator
            onClose={handleCloseEditor}
            onSave={handleSaveNewPhotoNote}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
