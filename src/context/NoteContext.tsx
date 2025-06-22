'use client';

import React, { createContext, useState, ReactNode, useEffect, useMemo } from 'react';
import { useToast } from '@/hooks/use-toast';

export interface Note {
  id: number;
  title: string;
  content: string;
  date: string;
  type: 'text' | 'voice' | 'photo';
  audioSrc?: string;
  imageSrc?: string;
}

type NoteContextType = {
  notes: Note[];
  isLoaded: boolean;
  addNote: (note: Omit<Note, 'id' | 'date'>) => number;
  updateNote: (id: number, updatedNote: Partial<Omit<Note, 'id' | 'date'>>) => void;
  getNoteById: (id: number) => Note | undefined;
  deleteNote: (id: number) => void;
  deleteAllNotes: () => void;
  setLastVisitedNoteId: (id: number | null) => void;
};

const NoteContext = createContext<NoteContextType>({
  notes: [],
  isLoaded: false,
  addNote: () => -1,
  updateNote: () => {},
  getNoteById: () => undefined,
  deleteNote: () => {},
  deleteAllNotes: () => {},
  setLastVisitedNoteId: () => {},
});

const initialNotes: Note[] = [
  {
    id: 1,
    title: 'Welcome to Walnut!',
    content: `This is a simple, elegant note-taking app.\n\nTap the '+' button to create text, voice, or photo notes.\n\nTap any note to view and edit it.\n\nLong-press a note to bring up the delete option.\n\nEnjoy your space!`,
    date: new Date().toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    }),
    type: 'text',
  },
];

export const NoteProvider = ({ children }: { children: ReactNode }) => {
  const [notes, setNotes] = useState<Note[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);
  const [lastVisitedNoteId, setLastVisitedNoteId] = useState<number | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    const storedNotes = localStorage.getItem('notes');
    if (storedNotes !== null) {
      setNotes(JSON.parse(storedNotes));
    } else {
      setNotes(initialNotes);
    }

    const storedLastVisited = localStorage.getItem('lastVisitedNoteId');
    if (storedLastVisited) {
        setLastVisitedNoteId(JSON.parse(storedLastVisited));
    }

    setIsLoaded(true);
  }, []);

  const saveNotesToLocalStorage = (notesToSave: Note[]) => {
    try {
      localStorage.setItem('notes', JSON.stringify(notesToSave));
      return true;
    } catch (error) {
      if (error instanceof DOMException && (error.name === 'QuotaExceededError' || error.name === 'NS_ERROR_DOM_QUOTA_REACHED')) {
        toast({
          variant: 'destructive',
          title: 'Storage Full',
          description: 'Your changes could not be saved. Please delete some large notes to free up space.',
        });
      } else {
        console.error("Failed to save notes:", error);
        toast({
          variant: 'destructive',
          title: 'Save Error',
          description: 'An unexpected error occurred while saving your notes.',
        });
      }
      return false;
    }
  };

  const addNote = (noteData: Omit<Note, 'id' | 'date'>): number => {
    const newNote: Note = {
      ...noteData,
      id: Date.now(),
      date: new Date().toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      }),
    };
    const newNotes = [newNote, ...notes];
    if (saveNotesToLocalStorage(newNotes)) {
      setNotes(newNotes);
      return newNote.id;
    }
    return -1;
  };

  const updateNote = (id: number, updatedNote: Partial<Omit<Note, 'id' | 'date'>>) => {
    const newNotes = notes.map((note) =>
      note.id === id ? { ...note, ...updatedNote } : note
    );
    if (saveNotesToLocalStorage(newNotes)) {
      setNotes(newNotes);
    }
  };
  
  const getNoteById = (id: number) => {
    return notes.find((note) => note.id === id);
  };

  const deleteNote = (id: number) => {
    const newNotes = notes.filter((note) => note.id !== id);
    if (saveNotesToLocalStorage(newNotes)) {
      setNotes(newNotes);
      if (id === lastVisitedNoteId) {
          setLastVisitedNoteId(null);
      }
    }
  };
  
  const deleteAllNotes = () => {
    if (saveNotesToLocalStorage([])) {
      setNotes([]);
      setLastVisitedNoteId(null);
    }
  };
  
  const reorderedNotes = useMemo(() => {
    if (!lastVisitedNoteId) return notes;
    
    const lastVisitedIndex = notes.findIndex(note => note.id === lastVisitedNoteId);
    
    if (lastVisitedIndex === -1) return notes;

    const reordered = [...notes];
    const [lastVisitedItem] = reordered.splice(lastVisitedIndex, 1);
    reordered.unshift(lastVisitedItem);

    return reordered;
  }, [notes, lastVisitedNoteId]);

  return (
    <NoteContext.Provider value={{ notes: reorderedNotes, isLoaded, addNote, updateNote, getNoteById, deleteNote, deleteAllNotes, setLastVisitedNoteId }}>
      {children}
    </NoteContext.Provider>
  );
};

export { NoteContext };
