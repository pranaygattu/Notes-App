import { Trash2 } from "lucide-react";
import { Button } from "./ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle
} from "./ui/card";

export interface NoteItem {
  id: string;
  title: string;
  content: string;
  createdAt: number;
}

interface NoteListProps {
  notes: NoteItem[];
  onDelete: (id: string) => void;
}

export function NoteList({ notes, onDelete }: NoteListProps) {
  if (notes.length === 0) {
    return (
      <div className="rounded-lg border border-dashed bg-muted/30 p-8 text-center text-sm text-muted-foreground">
        You do not have any notes yet. Start by adding one using the form above.
      </div>
    );
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      {notes.map((note) => (
        <Card key={note.id} className="flex h-full flex-col">
          <CardHeader className="flex-row items-start justify-between gap-4">
            <div>
              <CardTitle className="text-lg">{note.title}</CardTitle>
              <CardDescription>
                {new Date(note.createdAt).toLocaleString(undefined, {
                  dateStyle: "medium",
                  timeStyle: "short"
                })}
              </CardDescription>
            </div>
            <Button
              variant="ghost"
              size="icon"
              aria-label={`Delete note ${note.title}`}
              onClick={() => onDelete(note.id)}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </CardHeader>
          <CardContent className="flex-1 whitespace-pre-wrap text-sm text-muted-foreground">
            {note.content}
          </CardContent>
          <CardFooter>
            <span className="text-xs text-muted-foreground">
              {note.content.length} characters
            </span>
          </CardFooter>
        </Card>
      ))}
    </div>
  );
}
