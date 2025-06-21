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
        "w-full h-full transform transition-all duration-300 ease-in-out hover:shadow-xl hover:-translate-y-1 active:scale-95 opacity-0 animate-spring-in",
        className
      )}
      {...props}
    >
      <Card className="h-full">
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
