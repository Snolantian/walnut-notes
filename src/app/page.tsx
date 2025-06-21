'use client';

import { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import NoteCard from '@/components/NoteCard';
import NoteEditor from '@/components/NoteEditor';
import { useUI } from '@/context/UIContext';

const notes = [
  { id: 1, title: 'Grocery List', content: 'Milk, Bread, Cheese, Apples, Bananas, Coffee beans, Pasta, Olive oil', date: 'October 26, 2023' },
  { id: 2, title: 'Meeting Notes', content: 'Q3 planning session. Key takeaways: focus on user retention, new feature rollout schedule, marketing budget allocation.', date: 'October 25, 2023' },
  { id: 3, title: 'Book Recommendations', content: '"The Silent Patient" by Alex Michaelides\n"Educated" by Tara Westover\n"Project Hail Mary" by Andy Weir', date: 'October 24, 2023' },
  { id: 4, title: 'Vacation Ideas', content: 'Kyoto, Japan - Cherry blossoms in spring. Temples, gardens, and traditional culture.', date: 'October 22, 2023' },
  { id: 5, title: 'Recipe: Pesto Pasta', content: 'Ingredients: Basil, pine nuts, garlic, parmesan, olive oil, salt, pepper. Blend all ingredients until smooth. Toss with cooked pasta.', date: 'October 21, 2023' },
  { id: 6, title: 'Workout Routine', content: 'Monday: Chest & Triceps\nWednesday: Back & Biceps\nFriday: Legs & Shoulders', date: 'October 20, 2023' },
  { id: 7, title: 'Gift Ideas for Mom', content: 'A nice scarf, a subscription box for tea, a framed photo, or a new houseplant.', date: 'October 18, 2023' },
];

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
};

export default function Home() {
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const { isNoteEditorOpen, setIsNoteEditorOpen } = useUI();

  useEffect(() => {
    // Only set to true when opening. Closing is handled by onExitComplete.
    if (selectedId !== null) {
      setIsNoteEditorOpen(true);
    }
  }, [selectedId, setIsNoteEditorOpen]);

  const handleExitComplete = () => {
    // Reintroduce the nav bar ~150ms after the note has finished collapsing.
    setTimeout(() => {
      setIsNoteEditorOpen(false);
    }, 150);
  };

  const selectedNote = notes.find((note) => note.id === selectedId);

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
              whileHover={{ y: -4, transition: { type: 'spring', stiffness: 400, damping: 25 } }}
              whileTap={{ scale: 0.97, transition: { type: 'spring', stiffness: 400, damping: 25 } }}
            >
              <NoteCard
                title={note.title}
                content={note.content}
                date={note.date}
              />
            </motion.div>
          ))}
        </motion.div>
      </motion.div>

      <AnimatePresence onExitComplete={handleExitComplete}>
        {selectedNote && (
          <NoteEditor
            key={selectedNote.id}
            note={selectedNote}
            layoutId={`note-card-${selectedNote.id}`}
            onClose={() => setSelectedId(null)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
