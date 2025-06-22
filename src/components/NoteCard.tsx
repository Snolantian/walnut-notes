import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { HTMLAttributes } from "react";
import type { Note } from "@/context/NoteContext";
import VoiceWaveform from "./VoiceWaveform";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";

type NoteCardProps = Note & HTMLAttributes<HTMLElement> & {
  isHighlighted?: boolean;
  isDeleting?: boolean;
  onDeleteClick?: () => void;
};

export default function NoteCard({ title, content, date, type, audioSrc, imageSrc, className, isHighlighted, isDeleting, onDeleteClick, ...props }: NoteCardProps) {
  return (
    <article 
      className={cn(
        "w-full h-full group relative",
        isHighlighted && "animate-glow rounded-lg",
        isDeleting && "shadow-2xl",
        className
      )}
      {...props}
    >
      <AnimatePresence>
        {isDeleting && (
          <motion.button
            onClick={(e) => {
              e.stopPropagation();
              onDeleteClick?.();
            }}
            className="absolute -top-3 -right-3 z-10 w-8 h-8 bg-destructive rounded-full flex items-center justify-center text-destructive-foreground shadow-lg"
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: 1, scale: 1, transition: { type: 'spring', stiffness: 500, damping: 20 } }}
            exit={{ opacity: 0, scale: 0, transition: { duration: 0.2 } }}
            whileHover={{ scale: 1.15 }}
            whileTap={{ scale: 0.95 }}
            aria-label="Delete note"
          >
            <X size={20} />
          </motion.button>
        )}
      </AnimatePresence>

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
