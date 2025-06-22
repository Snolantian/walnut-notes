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

export default function NoteCard({ id, title, content, date, type, audioSrc, imageSrc, className, isHighlighted, isDeleting, onDeleteClick, ...props }: NoteCardProps) {
  return (
    <article 
      className={cn(
        "w-full h-full relative",
        isHighlighted && "animate-glow rounded-lg",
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
            className="absolute top-3 right-3 z-10 w-8 h-8 bg-destructive rounded-full flex items-center justify-center text-destructive-foreground shadow-lg"
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1, transition: { type: 'spring', stiffness: 400, damping: 20 } }}
            exit={{ opacity: 0, scale: 0.5, transition: { duration: 0.2 } }}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            aria-label="Delete note"
          >
            <X size={20} />
          </motion.button>
        )}
      </AnimatePresence>

      <Card className="h-full transition-shadow duration-300 shadow-md hover:shadow-xl overflow-hidden group">
        <CardHeader>
          <CardTitle className="font-headline text-card-foreground">{title}</CardTitle>
          <CardDescription>{date}</CardDescription>
        </CardHeader>
        <CardContent>
          {type === 'voice' && audioSrc ? (
            <VoiceWaveform className="w-full h-16 text-primary/70" />
          ) : type === 'photo' && imageSrc ? (
             <motion.div 
                layoutId={`note-image-${id}`}
                className="relative aspect-[4/3] rounded-md bg-muted overflow-hidden"
             >
               <Image
                 src={imageSrc}
                 alt={title}
                 fill
                 className="object-contain transition-transform duration-300 group-hover:scale-105"
                 data-ai-hint="photo note"
               />
            </motion.div>
          ) : (
            <p className="text-card-foreground/80 whitespace-pre-wrap line-clamp-6">{content}</p>
          )}
        </CardContent>
      </Card>
    </article>
  );
}
