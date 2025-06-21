import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

type NoteCardProps = {
  title: string;
  content: string;
  className?: string;
};

export default function NoteCard({ title, content, className }: NoteCardProps) {
  return (
    <article className={cn(
      "w-full h-full transform transition-all duration-300 ease-in-out hover:shadow-xl hover:-translate-y-1",
      className
    )}>
      <Card className="h-full">
        <CardHeader>
          <CardTitle className="font-headline text-card-foreground">{title}</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-card-foreground/80 whitespace-pre-wrap">{content}</p>
        </CardContent>
      </Card>
    </article>
  );
}
