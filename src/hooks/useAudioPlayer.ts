'use client';

import { useState, useRef, useEffect, useCallback } from 'react';

export const useAudioPlayer = (src: string, autoPlay = false) => {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [duration, setDuration] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    const audio = new Audio(src);
    audioRef.current = audio;
    audio.preload = 'metadata';

    const setAudioData = () => {
      if (audio.duration && isFinite(audio.duration)) {
        setDuration(audio.duration);
        setIsReady(true);
      }
    };

    const setAudioTime = () => setCurrentTime(audio.currentTime);
    const handlePlay = () => setIsPlaying(true);
    const handlePause = () => setIsPlaying(false);
    const handleEnded = () => {
        setIsPlaying(false);
        setCurrentTime(audio.duration);
    };

    audio.addEventListener('loadedmetadata', setAudioData);
    audio.addEventListener('durationchange', setAudioData);
    audio.addEventListener('timeupdate', setAudioTime);
    audio.addEventListener('play', handlePlay);
    audio.addEventListener('pause', handlePause);
    audio.addEventListener('ended', handleEnded);

    if (autoPlay) {
      const playTimer = setTimeout(() => {
        audio.play().catch(e => console.error("Autoplay was prevented:", e));
      }, 500);
      return () => clearTimeout(playTimer);
    }
    
    return () => {
      audio.pause();
      audio.removeEventListener('loadedmetadata', setAudioData);
      audio.removeEventListener('durationchange', setAudioData);
      audio.removeEventListener('timeupdate', setAudioTime);
      audio.removeEventListener('play', handlePlay);
      audio.removeEventListener('pause', handlePause);
      audio.removeEventListener('ended', handleEnded);
      audioRef.current = null;
    };
  }, [src, autoPlay]);
  
  const togglePlayPause = useCallback(() => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
    } else {
        if (audioRef.current.currentTime >= audioRef.current.duration - 0.1) {
            audioRef.current.currentTime = 0;
        }
        audioRef.current.play().catch(e => console.error("Play was prevented:", e));
    }
  }, [isPlaying]);

  const seekTo = useCallback((time: number) => {
    if (audioRef.current && isFinite(time)) {
      audioRef.current.currentTime = time;
      setCurrentTime(time);
    }
  }, []);

  const seekRelative = useCallback((amount: number) => {
    if (audioRef.current) {
        const newTime = Math.max(0, Math.min(duration, currentTime + amount));
        audioRef.current.currentTime = newTime;
        setCurrentTime(newTime);
    }
  }, [currentTime, duration]);

  return {
    isPlaying,
    duration,
    currentTime,
    isReady,
    togglePlayPause,
    seekTo,
    seekRelative,
  };
};
