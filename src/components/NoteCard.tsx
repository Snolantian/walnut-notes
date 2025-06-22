import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { HTMLAttributes } from "react";
import type { Note } from "@/context/NoteContext";
import VoiceWaveform from "./VoiceWaveform";

type NoteCardProps = Note & HTMLAttributes<HTMLElement>;

export default function NoteCard({ title, content, date, type, audioSrc, className, ...props }: NoteCardProps) {
  return (
    <article 
      className={cn(
        "w-full h-full",
        className
      )}
      {...props}
    >
      <Card className="h-full transition-shadow duration-300 shadow-md hover:shadow-xl">
        <CardHeader>
          <CardTitle className="font-headline text-card-foreground">{title}</CardTitle>
          <CardDescription>{date}</CardDescription>
        </CardHeader>
        <CardContent>
          {type === 'voice' && audioSrc ? (
            <div className="space-y-3">
               <VoiceWaveform className="w-full h-16 text-primary/70" />
               <audio src={audioSrc} controls className="w-full h-10" />
            </div>
          ) : (
            <p className="text-card-foreground/80 whitespace-pre-wrap line-clamp-6">{content}</p>
          )}
        </CardContent>
      </Card>
    </article>
  );
}
