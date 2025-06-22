'use client';

import React, { createContext, useContext, useState, ReactNode } from 'react';

type UIContextType = {
  isNoteEditorOpen: boolean;
  setIsNoteEditorOpen: (isOpen: boolean) => void;
  isCreateMenuOpen: boolean;
  setIsCreateMenuOpen: (isOpen: boolean) => void;
  isCreatingNote: boolean;
  setIsCreatingNote: (isCreating: boolean) => void;
  isCreatingVoiceNote: boolean;
  setIsCreatingVoiceNote: (isCreating: boolean) => void;
  isCreatingPhotoNote: boolean;
  setIsCreatingPhotoNote: (isCreating: boolean) => void;
  newNoteId: number | null;
  setNewNoteId: (id: number | null) => void;
  startCreatingNote: (type: 'text' | 'voice' | 'photo') => void;
};

const UIContext = createContext<UIContextType | undefined>(undefined);

export const UIProvider = ({ children }: { children: ReactNode }) => {
  const [isNoteEditorOpen, setIsNoteEditorOpen] = useState(false);
  const [isCreateMenuOpen, setIsCreateMenuOpen] = useState(false);
  const [isCreatingNote, setIsCreatingNote] = useState(false);
  const [isCreatingVoiceNote, setIsCreatingVoiceNote] = useState(false);
  const [isCreatingPhotoNote, setIsCreatingPhotoNote] = useState(false);
  const [newNoteId, setNewNoteId] = useState<number | null>(null);

  const startCreatingNote = (type: 'text' | 'voice' | 'photo') => {
    const id = Date.now();
    setNewNoteId(id);
    if (type === 'text') {
      setIsCreatingNote(true);
    } else if (type === 'voice') {
      setIsCreatingVoiceNote(true);
    } else if (type === 'photo') {
      setIsCreatingPhotoNote(true);
    }
    setIsCreateMenuOpen(false);
  };

  const value = {
    isNoteEditorOpen,
    setIsNoteEditorOpen,
    isCreateMenuOpen,
    setIsCreateMenuOpen,
    isCreatingNote,
    setIsCreatingNote,
    isCreatingVoiceNote,
    setIsCreatingVoiceNote,
    isCreatingPhotoNote,
    setIsCreatingPhotoNote,
    newNoteId,
    setNewNoteId,
    startCreatingNote,
  };

  return <UIContext.Provider value={value}>{children}</UIContext.Provider>;
};

export const useUI = () => {
  const context = useContext(UIContext);
  if (context === undefined) {
    throw new Error('useUI must be used within a UIProvider');
  }
  return context;
};
