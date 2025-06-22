import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { HTMLAttributes } from "react";
import type { Note } from "@/context/NoteContext";
import VoiceWaveform from "./VoiceWaveform";
import Image from "next/image";

type NoteCardProps = Note & HTMLAttributes<HTMLElement> & {
  isHighlighted?: boolean;
};

export default function NoteCard({ title, content, date, type, audioSrc, imageSrc, className, isHighlighted, ...props }: NoteCardProps) {
  return (
    <article 
      className={cn(
        "w-full h-full group",
        isHighlighted && "animate-glow rounded-lg",
        className
      )}
      {...props}
    >
      <Card className="h-full transition-shadow duration-300 shadow-md hover:shadow-xl overflow-hidden">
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
          ) : type === 'photo' && imageSrc ? (
             <div className="relative aspect-[4/3] w-full -mx-6 mb-[-24px] mt-[-10px] ">
               <Image
                 src={imageSrc}
                 alt={title}
                 fill
                 className="object-cover transition-transform duration-300 group-hover:scale-105"
                 data-ai-hint="photo note"
               />
            </div>
          ) : (
            <p className="text-card-foreground/80 whitespace-pre-wrap line-clamp-6">{content}</p>
          )}
        </CardContent>
      </Card>
    </article>
  );
}
