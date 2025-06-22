'use client';

import { useContext, useEffect, useState } from 'react';
import NoteEditor from '@/components/NoteEditor';
import { NoteContext, type Note } from '@/context/NoteContext';
import { Skeleton } from '@/components/ui/skeleton';

export default function NotePage({ params }: { params: { id: string } }) {
    const { getNoteById, updateNote } = useContext(NoteContext);
    const [note, setNote] = useState<Note | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const noteId = parseInt(params.id, 10);
        if (!isNaN(noteId)) {
            const fetchedNote = getNoteById(noteId);
            setNote(fetchedNote ?? null);
        }
        setIsLoading(false);
    }, [params.id, getNoteById]);
    
    const handleSave = (updatedNote: { title: string; content: string }) => {
        if (note) {
            updateNote(note.id, updatedNote);
        }
    };

    if (isLoading) {
        return (
             <div className="flex flex-col items-center justify-center min-h-screen p-4">
                <Skeleton className="h-12 w-1/2 mb-4" />
                <Skeleton className="h-64 w-full" />
            </div>
        )
    }

    if (!note) {
        return (
            <div className="flex flex-col items-center justify-center min-h-screen p-4 text-center">
                <h1 className="text-4xl font-bold text-primary font-headline">Note Not Found</h1>
                <p className="mt-2 text-muted-foreground">The note you are looking for does not exist.</p>
            </div>
        );
    }

    return <NoteEditor note={note} onSave={handleSave} />;
}
