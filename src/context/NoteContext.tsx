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
  { id: 1, title: 'Grocery List', content: 'Milk, Bread, Cheese, Apples, Bananas, Coffee beans, Pasta, Olive oil', date: 'October 26, 2023', type: 'text' },
  { id: 2, title: 'Meeting Notes', content: 'Q3 planning session. Key takeaways: focus on user retention, new feature rollout schedule, marketing budget allocation.', date: 'October 25, 2023', type: 'text' },
  { id: 3, title: 'Book Recommendations', content: '"The Silent Patient" by Alex Michaelides\n"Educated" by Tara Westover\n"Project Hail Mary" by Andy Weir', date: 'October 24, 2023', type: 'text' },
  { id: 4, title: 'Vacation Ideas', content: 'Kyoto, Japan - Cherry blossoms in spring. Temples, gardens, and traditional culture.', date: 'October 22, 2023', type: 'text' },
  { id: 5, title: 'Recipe: Pesto Pasta', content: 'Ingredients: Basil, pine nuts, garlic, parmesan, olive oil, salt, pepper. Blend all ingredients until smooth. Toss with cooked pasta.', date: 'October 21, 2023', type: 'text' },
];

export const NoteProvider = ({ children }: { children: ReactNode }) => {
  const [notes, setNotes] = useState<Note[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);
  const [lastVisitedNoteId, setLastVisitedNoteId] = useState<number | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    const storedNotes = localStorage.getItem('notes');
    if (storedNotes) {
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

  useEffect(() => {
    if (isLoaded) {
      try {
        if (lastVisitedNoteId !== null) {
          localStorage.setItem('lastVisitedNoteId', JSON.stringify(lastVisitedNoteId));
        } else {
          localStorage.removeItem('lastVisitedNoteId');
        }
      } catch (error) {
        console.error("Failed to save last visited note ID:", error);
      }
    }
  }, [isLoaded, lastVisitedNoteId]);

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
