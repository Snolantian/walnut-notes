'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft, Bold, Italic, ListTodo, Sparkles, Loader2 } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card } from '@/components/ui/card';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { enhanceNote } from '@/ai/flows/note-enhancer-flow';
import type { NoteEnhancerInput } from '@/ai/schemas/note-enhancer-schema';
import { useToast } from '@/hooks/use-toast';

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
  const router = useRouter();
  const params = useParams();
  const { toast } = useToast();

  const noteId = Array.isArray(params.id) ? params.id[0] : params.id;
  const note = notes.find((n) => n.id.toString() === noteId);

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [isAiSheetOpen, setIsAiSheetOpen] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    if (note) {
      setTitle(note.title);
      setContent(note.content);
    } else {
      // Handle note not found, maybe redirect or show an error
      router.push('/');
    }
  }, [note, router]);
  
  const handleAiAction = async (action: 'summarize' | 'rewrite') => {
    setIsProcessing(true);
    try {
      const result = await enhanceNote({ content, action });
      setContent(result.enhancedContent);
      toast({ title: 'Note Enhanced', description: `Your note has been successfully ${action === 'rewrite' ? 'rewritten' : 'summarized'}.` });
    } catch (error) {
      console.error('AI action failed:', error);
      toast({ variant: 'destructive', title: 'Error', description: 'Failed to enhance note. Please try again.' });
    } finally {
      setIsProcessing(false);
      setIsAiSheetOpen(false);
    }
  };


  if (!note) {
    return null; // Or a loading/not-found component
  }
  
  // TODO: Add logic to save the edited note.

  return (
    <div className="flex flex-col h-[calc(100vh-6rem)] w-full animate-in fade-in zoom-in-95 duration-300">
      <header className="flex items-center p-4">
        <Button variant="ghost" size="icon" onClick={() => router.back()} aria-label="Go back">
          <ArrowLeft />
        </Button>
      </header>

      <main className="flex-grow px-6 py-2 overflow-y-auto">
        <Input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Note Title"
          className="text-3xl font-bold border-none shadow-none focus-visible:ring-0 h-auto p-0 mb-4 font-headline bg-transparent"
          aria-label="Note title"
        />
        <Textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Start writing..."
          className="w-full h-full text-lg border-none shadow-none focus-visible:ring-0 resize-none p-0 leading-relaxed bg-transparent"
          aria-label="Note content"
        />
      </main>

      {/* Floating Toolbar */}
      <div className="fixed bottom-20 sm:bottom-4 left-1/2 -translate-x-1/2 w-auto z-20">
        <Card className="flex items-center gap-2 p-2 shadow-lg">
          <Button variant="ghost" size="icon" disabled><Bold /></Button>
          <Button variant="ghost" size="icon" disabled><Italic /></Button>
          <Button variant="ghost" size="icon" disabled><ListTodo /></Button>
          
          <Sheet open={isAiSheetOpen} onOpenChange={setIsAiSheetOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="text-primary hover:text-primary">
                <Sparkles />
              </Button>
            </SheetTrigger>
            <SheetContent side="bottom">
              <SheetHeader>
                <SheetTitle>AI Writing Assistant</SheetTitle>
                <SheetDescription>Enhance your note with a single tap.</SheetDescription>
              </SheetHeader>
              <div className="grid grid-cols-2 gap-4 py-4">
                <Button 
                  size="lg" 
                  variant="outline" 
                  onClick={() => handleAiAction('summarize')} 
                  disabled={isProcessing}
                >
                  {isProcessing && <Loader2 className="mr-2 animate-spin" />}
                  Summarize
                </Button>
                <Button 
                  size="lg" 
                  variant="outline" 
                  onClick={() => handleAiAction('rewrite')} 
                  disabled={isProcessing}
                >
                  {isProcessing && <Loader2 className="mr-2 animate-spin" />}
                  Rewrite
                </Button>
              </div>
            </SheetContent>
          </Sheet>
        </Card>
      </div>
    </div>
  );
}
