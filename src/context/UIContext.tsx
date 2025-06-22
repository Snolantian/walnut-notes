'use client';

import React, { createContext, useContext, useState, ReactNode } from 'react';

type UIContextType = {
  isNoteEditorOpen: boolean;
  setIsNoteEditorOpen: (isOpen: boolean) => void;
  isCreatingNote: boolean;
  setIsCreatingNote: (isCreating: boolean) => void;
};

const UIContext = createContext<UIContextType | undefined>(undefined);

export const UIProvider = ({ children }: { children: ReactNode }) => {
  const [isNoteEditorOpen, setIsNoteEditorOpen] = useState(false);
  const [isCreatingNote, setIsCreatingNote] = useState(false);

  return (
    <UIContext.Provider value={{ isNoteEditorOpen, setIsNoteEditorOpen, isCreatingNote, setIsCreatingNote }}>
      {children}
    </UIContext.Provider>
  );
};

export const useUI = () => {
  const context = useContext(UIContext);
  if (context === undefined) {
    throw new Error('useUI must be used within a UIProvider');
  }
  return context;
};
