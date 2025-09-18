import { useEffect, useMemo, useState } from "react";
import { NoteDraft, NoteForm } from "./components/note-form";
import { NoteItem, NoteList } from "./components/note-list";
import { DrawingCanvas } from "./components/drawing-canvas";

const STORAGE_KEY = "notes-app:data";

const NAVIGATION_LINKS = [
  { href: "#notes", label: "Notes" },
  { href: "#canvas", label: "Canvas" },
  { href: "#about", label: "About" },
  { href: "#contact", label: "Contact" }
] as const;

function loadNotes(): NoteItem[] {
  if (typeof window === "undefined") {
    return [];
  }
  try {
    const value = window.localStorage.getItem(STORAGE_KEY);
    if (!value) {
      return [];
    }
    const parsed = JSON.parse(value) as NoteItem[];
    if (!Array.isArray(parsed)) {
      return [];
    }
    return parsed.map((note) => ({
      ...note,
      createdAt: typeof note.createdAt === "number" ? note.createdAt : Date.now()
    }));
  } catch (error) {
    console.warn("Unable to read saved notes", error);
    return [];
  }
}

function persistNotes(notes: NoteItem[]) {
  if (typeof window === "undefined") {
    return;
  }
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
  } catch (error) {
    console.warn("Unable to persist notes", error);
  }
}

function createNoteId() {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return Math.random().toString(36).slice(2);
}

export default function App() {
  const [notes, setNotes] = useState<NoteItem[]>(() => loadNotes());

  useEffect(() => {
    persistNotes(notes);
  }, [notes]);

  const sortedNotes = useMemo(
    () => [...notes].sort((a, b) => b.createdAt - a.createdAt),
    [notes]
  );

  const handleAddNote = (draft: NoteDraft) => {
    setNotes((previous) => [
      ...previous,
      {
        id: createNoteId(),
        title: draft.title,
        content: draft.content,
        createdAt: Date.now()
      }
    ]);
  };

  const handleDeleteNote = (id: string) => {
    setNotes((previous) => previous.filter((note) => note.id !== id));
  };

  const totalCharacters = useMemo(
    () => notes.reduce((total, note) => total + note.content.length, 0),
    [notes]
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted">
      <header className="border-b bg-background/80 backdrop-blur">
        <div className="container flex flex-col gap-10 py-6">
          <nav
            aria-label="Primary navigation"
            className="flex flex-wrap items-center justify-between gap-4"
          >
            <a
              href="#hero"
              className="text-lg font-semibold tracking-tight text-foreground transition-colors hover:text-primary sm:text-xl"
            >
              Notes App
            </a>
            <div className="flex flex-wrap items-center gap-2 text-sm font-medium text-muted-foreground sm:gap-4">
              {NAVIGATION_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  className="rounded-md px-2 py-1 transition-colors hover:text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                >
                  {link.label}
                </a>
              ))}
            </div>
          </nav>
          <div
            id="hero"
            className="flex flex-col gap-6 pb-2 sm:flex-row sm:items-end sm:justify-between"
          >
            <div className="space-y-3">
              <p className="text-sm uppercase tracking-wide text-primary/80">Notes</p>
              <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Your ideas, organised.</h1>
              <p className="max-w-xl text-sm text-muted-foreground">
                Capture thoughts quickly, keep them tidy, and come back whenever you need them.
              </p>
            </div>
            <dl className="grid grid-cols-2 gap-4 text-sm text-muted-foreground sm:grid-cols-1 sm:text-right">
              <div>
                <dt className="font-medium text-foreground">Notes</dt>
                <dd>{notes.length}</dd>
              </div>
              <div>
                <dt className="font-medium text-foreground">Characters</dt>
                <dd>{totalCharacters}</dd>
              </div>
            </dl>
          </div>
        </div>
      </header>

      <main className="container flex flex-col gap-12 py-12">
        <section id="notes" aria-labelledby="notes-heading" className="space-y-8">
          <div className="space-y-3">
            <p className="text-sm uppercase tracking-wide text-primary/80">Capture</p>
            <h2 id="notes-heading" className="text-2xl font-semibold tracking-tight sm:text-3xl">
              Take notes in seconds
            </h2>
            <p className="max-w-2xl text-sm text-muted-foreground">
              Use the form below to add new notes and keep an organised list of everything that matters.
            </p>
          </div>
          <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)]">
            <section className="rounded-xl border bg-card/60 p-6 shadow-sm backdrop-blur">
              <h3 className="text-xl font-semibold">Add a note</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                Fill in the form below to create a new note.
              </p>
              <div className="mt-6">
                <NoteForm onSubmit={handleAddNote} />
              </div>
            </section>

            <section className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-semibold">Your notes</h3>
                <span className="text-sm text-muted-foreground">Sorted by most recent</span>
              </div>
              <NoteList notes={sortedNotes} onDelete={handleDeleteNote} />
            </section>
          </div>
        </section>

        <section id="canvas" aria-labelledby="canvas-heading" className="space-y-4">
          <div className="space-y-3">
            <p className="text-sm uppercase tracking-wide text-primary/80">Canvas</p>
            <h2 id="canvas-heading" className="text-2xl font-semibold tracking-tight sm:text-3xl">
              Sketch your ideas
            </h2>
            <p className="max-w-2xl text-sm text-muted-foreground">
              Use the collaborative canvas to map processes, draw diagrams, or capture quick visuals alongside your notes.
            </p>
          </div>
          <div className="rounded-xl border bg-card/60 p-6 shadow-sm backdrop-blur">
            <DrawingCanvas />
          </div>
        </section>

        <section id="about" aria-labelledby="about-heading" className="space-y-4">
          <div className="space-y-3">
            <p className="text-sm uppercase tracking-wide text-primary/80">About</p>
            <h2 id="about-heading" className="text-2xl font-semibold tracking-tight sm:text-3xl">
              Built for clarity
            </h2>
            <p className="max-w-3xl text-sm text-muted-foreground">
              Notes App helps you capture information quickly and return to it with confidence.
              Your notes stay organised, searchable, and always available in your browser.
            </p>
          </div>
          <dl className="grid gap-6 rounded-xl border bg-card/60 p-6 shadow-sm backdrop-blur sm:grid-cols-2">
            <div className="space-y-1">
              <dt className="text-sm font-medium text-foreground">Local-first</dt>
              <dd className="text-sm text-muted-foreground">
                Everything is stored securely in the browser local storage so you retain full control.
              </dd>
            </div>
            <div className="space-y-1">
              <dt className="text-sm font-medium text-foreground">Fast by default</dt>
              <dd className="text-sm text-muted-foreground">
                A lightweight interface keeps distracting elements out of the way so you can focus on your work.
              </dd>
            </div>
          </dl>
        </section>

        <section id="contact" aria-labelledby="contact-heading" className="space-y-4 pb-12">
          <div className="space-y-3">
            <p className="text-sm uppercase tracking-wide text-primary/80">Contact</p>
            <h2 id="contact-heading" className="text-2xl font-semibold tracking-tight sm:text-3xl">
              We would love to hear from you
            </h2>
            <p className="max-w-2xl text-sm text-muted-foreground">
              Share feedback, request features, or let us know how Notes App is helping your workflow.
            </p>
          </div>
          <div className="grid gap-6 sm:grid-cols-2">
            <div className="rounded-xl border bg-card/60 p-6 shadow-sm backdrop-blur">
              <h3 className="text-lg font-semibold">Email</h3>
              <p className="mt-2 text-sm text-muted-foreground">hello@notes-app.example</p>
            </div>
            <div className="rounded-xl border bg-card/60 p-6 shadow-sm backdrop-blur">
              <h3 className="text-lg font-semibold">Join the community</h3>
              <p className="mt-2 text-sm text-muted-foreground">Follow along for updates, tips, and release notes.</p>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}

