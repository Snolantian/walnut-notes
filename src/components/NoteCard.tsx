import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { HTMLAttributes } from "react";

type NoteCardProps = {
  title: string;
  content: string;
  date: string;
} & HTMLAttributes<HTMLElement>;

export default function NoteCard({ title, content, date, className, ...props }: NoteCardProps) {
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
          <p className="text-card-foreground/80 whitespace-pre-wrap line-clamp-6">{content}</p>
        </CardContent>
      </Card>
    </article>
  );
}
