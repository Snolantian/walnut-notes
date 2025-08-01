'use client';

import React, { createContext, useState, ReactNode, useEffect, useMemo, useCallback } from 'react';
import { useToast } from '@/hooks/use-toast';

export interface Note {
  id: number;
  title: string;
  content: string;
  date: string;
  type: 'text' | 'voice' | 'photo';
  audioSrc?: string;
  imageSrc?: string;
  lastOpened?: number;
}

export type SortOrder = 'lastOpened' | 'newestFirst' | 'alphabetical';

type NoteContextType = {
  notes: Note[];
  isLoaded: boolean;
  addNote: (note: Omit<Note, 'id' | 'date' | 'lastOpened'>, id: number) => number;
  updateNote: (id: number, updatedNote: Partial<Omit<Note, 'id' | 'date'>>) => void;
  getNoteById: (id: number) => Note | undefined;
  deleteNote: (id: number) => void;
  deleteAllNotes: () => void;
  setLastVisited: (id: number) => void;
  sortOrder: SortOrder;
  setSortOrder: (order: SortOrder) => void;
};

const NoteContext = createContext<NoteContextType>({
  notes: [],
  isLoaded: false,
  addNote: () => -1,
  updateNote: () => {},
  getNoteById: () => undefined,
  deleteNote: () => {},
  deleteAllNotes: () => {},
  setLastVisited: () => {},
  sortOrder: 'lastOpened',
  setSortOrder: () => {},
});

export const NoteProvider = ({ children }: { children: ReactNode }) => {
  const [notes, setNotes] = useState<Note[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);
  const [sortOrder, setSortOrderState] = useState<SortOrder>('lastOpened');
  const { toast } = useToast();

  useEffect(() => {
    const storedNotes = localStorage.getItem('notes');
    if (storedNotes !== null) {
      setNotes(JSON.parse(storedNotes));
    } else {
      setNotes([]);
    }

    const storedSortOrder = localStorage.getItem('sortOrder');
    if (storedSortOrder) {
      setSortOrderState(storedSortOrder as SortOrder);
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
  
  const setSortOrder = (order: SortOrder) => {
    localStorage.setItem('sortOrder', order);
    setSortOrderState(order);
  };

  const addNote = (noteData: Omit<Note, 'id' | 'date' | 'lastOpened'>, id: number): number => {
    const newNote: Note = {
      ...noteData,
      id: id,
      date: new Date().toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      }),
      lastOpened: Date.now(),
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
      note.id === id ? { ...note, ...updatedNote, lastOpened: Date.now() } : note
    );
    if (saveNotesToLocalStorage(newNotes)) {
      setNotes(newNotes);
    }
  };
  
  const setLastVisited = useCallback((id: number) => {
    const newNotes = notes.map(note => 
      note.id === id ? { ...note, lastOpened: Date.now() } : note
    );
     if (saveNotesToLocalStorage(newNotes)) {
      setNotes(newNotes);
    }
  }, [notes]);
  
  const getNoteById = (id: number) => {
    return notes.find((note) => note.id === id);
  };

  const deleteNote = (id: number) => {
    const newNotes = notes.filter((note) => note.id !== id);
    if (saveNotesToLocalStorage(newNotes)) {
      setNotes(newNotes);
    }
  };
  
  const deleteAllNotes = () => {
    if (saveNotesToLocalStorage([])) {
      setNotes([]);
    }
  };
  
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

  return (
    <NoteContext.Provider value={{ notes: sortedNotes, isLoaded, addNote, updateNote, getNoteById, deleteNote, deleteAllNotes, setLastVisited, sortOrder, setSortOrder }}>
      {children}
    </NoteContext.Provider>
  );
};

export { NoteContext };
