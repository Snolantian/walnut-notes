'use client';

import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function CreateVoicePageContent() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-4 text-center">
      <h1 className="text-3xl font-bold text-primary sm:text-4xl font-headline">Create a Voice Note</h1>
      <p className="mt-2 text-muted-foreground">The best way to create a voice note is from the home screen.</p>
      <p className="mt-1 text-muted-foreground">Tap the '+' button and select the microphone icon to begin.</p>
       <Button asChild variant="link" className="mt-4">
        <Link href="/">Go to Home</Link>
      </Button>
    </div>
  );
}
