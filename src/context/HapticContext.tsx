
'use client';

import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';

type HapticContextType = {
  isHapticEnabled: boolean;
  setIsHapticEnabled: (isEnabled: boolean) => void;
  triggerHaptic: (intensity?: number | number[]) => void;
};

const HapticContext = createContext<HapticContextType | undefined>(undefined);

export const HapticProvider = ({ children }: { children: ReactNode }) => {
  const [isHapticEnabled, setIsHapticEnabled] = useState(true);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const storedHapticSetting = localStorage.getItem('hapticEnabled');
    if (storedHapticSetting !== null) {
      setIsHapticEnabled(JSON.parse(storedHapticSetting));
    }
    setIsLoaded(true);
  }, []);

  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem('hapticEnabled', JSON.stringify(isHapticEnabled));
    }
  }, [isHapticEnabled, isLoaded]);

  const triggerHaptic = (intensity: number | number[] = 10) => {
    if (isHapticEnabled && typeof window !== 'undefined' && navigator.vibrate) {
      navigator.vibrate(intensity);
    }
  };
  
  const value = { isHapticEnabled, setIsHapticEnabled, triggerHaptic };

  return (
    <HapticContext.Provider value={value}>
      {children}
    </HapticContext.Provider>
  );
};

export const useHaptic = () => {
  const context = useContext(HapticContext);
  if (context === undefined) {
    throw new Error('useHaptic must be used within a HapticProvider');
  }
  return context;
};
