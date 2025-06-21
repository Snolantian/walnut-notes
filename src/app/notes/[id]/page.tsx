'use client';

import NoteEditor from '@/components/NoteEditor';
import { useParams } from 'next/navigation';

// Mock data - in a real app, this would be fetched from a database
const notes = [
  { id: 1, title: 'Grocery List', content: 'Milk, Bread, Cheese, Apples, Bananas, Coffee beans, Pasta, Olive oil', date: 'October 26, 2023' },
  { id: 2, title: 'Meeting Notes', content: 'Q3 planning session. Key takeaways: focus on user retention, new feature rollout schedule, marketing budget allocation.', date: 'October 25, 2023' },
  { id: 3, title: 'Book Recommendations', content: '"The Silent Patient" by Alex Michaelides\n"Educated" by Tara Westover\n"Project Hail Mary" by Andy Weir', date: 'October 24, 2023' },
  { id: 4, title: 'Vacation Ideas', content: 'Kyoto, Japan - Cherry blossoms in spring. Temples, gardens, and traditional culture.', date: 'October 22, 2023' },
  { id: 5, title: 'Recipe: Pesto Pasta', content: 'Ingredients: Basil, pine nuts, garlic, parmesan, olive oil, salt, pepper. Blend all ingredients until smooth. Toss with cooked pasta.', date: 'October 21, 2023' },
  { id: 6, title: 'Workout Routine', content: 'Monday: Chest & Triceps\nWednesday: Back & Biceps\nFriday: Legs & Shoulders', date: 'October 20, 2023' },
  { id: 7, title: 'Gift Ideas for Mom', content: 'A nice scarf, a subscription box for tea, a framed photo, or a new houseplant.', date: 'October 18, 2023' },
];

export default function NotePage() {
    const params = useParams();
    const noteId = Array.isArray(params.id) ? params.id[0] : params.id;
    const note = notes.find((n) => n.id.toString() === noteId);

    if (!note) {
        return (
            <div className="flex flex-col items-center justify-center min-h-screen p-4 text-center">
                <h1 className="text-4xl font-bold text-primary font-headline">Note Not Found</h1>
                <p className="mt-2 text-muted-foreground">The note you are looking for does not exist.</p>
            </div>
        );
    }

    // Since this is a direct page load, there's no layoutId or onClose animation.
    // The NoteEditor component is designed to handle this.
    return <NoteEditor note={note} />;
}
