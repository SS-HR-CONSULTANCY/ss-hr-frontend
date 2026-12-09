import React, { useEffect, useMemo, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-toastify";
import { Check, Loader2, Pin, PinOff, Plus, Search, StickyNote, Trash2 } from "lucide-react";
import {
  adminCreateNote,
  adminDeleteNote,
  adminFetchNotes,
  adminUpdateNote,
  type INote,
  type NoteColor,
  type NoteInput,
} from "@/utils/apis/adminNoteApi";

const NOTES_KEY = ["admin-notes"];
const SAVE_DELAY_MS = 700;

const COLORS: Record<NoteColor, { card: string; dot: string; label: string }> = {
  yellow: {
    card: "bg-yellow-100 border-yellow-200 dark:bg-yellow-900/40 dark:border-yellow-800",
    dot: "bg-yellow-300",
    label: "Yellow",
  },
  pink: {
    card: "bg-pink-100 border-pink-200 dark:bg-pink-900/40 dark:border-pink-800",
    dot: "bg-pink-300",
    label: "Pink",
  },
  blue: {
    card: "bg-sky-100 border-sky-200 dark:bg-sky-900/40 dark:border-sky-800",
    dot: "bg-sky-300",
    label: "Blue",
  },
  green: {
    card: "bg-lime-100 border-lime-200 dark:bg-lime-900/40 dark:border-lime-800",
    dot: "bg-lime-300",
    label: "Green",
  },
  purple: {
    card: "bg-violet-100 border-violet-200 dark:bg-violet-900/40 dark:border-violet-800",
    dot: "bg-violet-300",
    label: "Purple",
  },
  orange: {
    card: "bg-orange-100 border-orange-200 dark:bg-orange-900/40 dark:border-orange-800",
    dot: "bg-orange-300",
    label: "Orange",
  },
};

const COLOR_KEYS = Object.keys(COLORS) as NoteColor[];

// Slight alternating tilt so the board looks like real sticky notes
const TILTS = ["-rotate-1", "rotate-1", "rotate-0", "-rotate-[0.5deg]", "rotate-[0.75deg]"];

const errorMessage = (err: any, fallback: string) => err?.response?.data?.message || fallback;

const timeAgo = (iso: string): string => {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return new Date(iso).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
};

type SaveState = "idle" | "saving" | "saved" | "error";

interface NoteCardProps {
  note: INote;
  tilt: string;
  autoFocus: boolean;
  onChange: (id: string, payload: NoteInput) => void; // pin / colour (saved immediately)
  onSaved: (note: INote) => void; // title / content autosave result
  onDelete: (note: INote, hasText: boolean) => void;
}

const NoteCard: React.FC<NoteCardProps> = ({ note, tilt, autoFocus, onChange, onSaved, onDelete }) => {
  // Local state is the source of truth while typing; server copy is only used to start
  const [title, setTitle] = useState(note.title);
  const [content, setContent] = useState(note.content);
  const [saveState, setSaveState] = useState<SaveState>("idle");
  const lastSaved = useRef({ title: note.title, content: note.content });
  const pending = useRef<{ title: string; content: string } | null>(null);

  const flush = async () => {
    const draft = pending.current;
    pending.current = null;
    if (!draft) return;
    if (draft.title === lastSaved.current.title && draft.content === lastSaved.current.content) return;
    setSaveState("saving");
    try {
      const saved = await adminUpdateNote(note._id, draft);
      lastSaved.current = draft;
      setSaveState("saved");
      onSaved(saved);
    } catch (err) {
      setSaveState("error");
      toast.error(errorMessage(err, "Failed to save note"));
    }
  };

  // Debounced autosave
  useEffect(() => {
    if (title === lastSaved.current.title && content === lastSaved.current.content) return;
    pending.current = { title, content };
    const timer = setTimeout(flush, SAVE_DELAY_MS);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [title, content]);

  // Save anything still pending if the user leaves the page mid-typing
  useEffect(() => {
    return () => {
      const draft = pending.current;
      if (draft) adminUpdateNote(note._id, draft).catch(() => undefined);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const hasText = !!(title.trim() || content.trim());

  return (
    <div
      className={`group relative flex flex-col rounded-md border shadow-md hover:shadow-xl hover:rotate-0 hover:-translate-y-0.5 focus-within:rotate-0 focus-within:shadow-xl transition-all duration-200 ${tilt} ${COLORS[note.color].card}`}
    >
      {/* Tape strip */}
      <div className="absolute -top-2.5 left-1/2 -translate-x-1/2 w-16 h-5 bg-white/60 dark:bg-white/20 rounded-sm shadow-sm rotate-[-2deg]" />

      {note.pinned && (
        <Pin className="absolute top-2 right-2 w-4 h-4 text-slate-600 dark:text-slate-300 fill-current rotate-45" />
      )}

      <div className="px-4 pt-5 pb-2 flex-1 flex flex-col">
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          onBlur={flush}
          placeholder="Title"
          maxLength={200}
          className="w-full bg-transparent text-base font-bold text-slate-800 placeholder:text-slate-500/60 outline-none pr-6 dark:text-slate-100"
        />
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          onBlur={flush}
          autoFocus={autoFocus}
          placeholder="Write something..."
          maxLength={10000}
          className="mt-1.5 w-full flex-1 min-h-[150px] max-h-[360px] field-sizing-content bg-transparent text-sm leading-relaxed text-slate-700 placeholder:text-slate-500/60 outline-none resize-none dark:text-slate-200"
        />
      </div>

      <div className="px-3 pb-2.5 pt-1 flex items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400">
        {/* Shown only while the note is being edited: saves now and leaves the note */}
        <button
          onMouseDown={(e) => e.preventDefault()} // keep focus so the button doesn't vanish before the click
          onClick={async () => {
            await flush();
            (document.activeElement as HTMLElement | null)?.blur();
          }}
          className="hidden group-focus-within:inline-flex items-center gap-1 h-7 px-2.5 rounded-md bg-slate-800 text-white text-xs font-semibold hover:bg-slate-900 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-200"
        >
          <Check className="w-3.5 h-3.5" strokeWidth={3} />
          Done
        </button>

        <span className="truncate group-focus-within:hidden">
          {saveState === "saving"
            ? "Saving..."
            : saveState === "error"
              ? "Not saved"
              : `Edited ${timeAgo(note.updatedAt)}`}
        </span>

        <div className="ml-auto flex items-center gap-1 opacity-100 md:opacity-0 md:group-hover:opacity-100 md:group-focus-within:opacity-100 transition">
          {COLOR_KEYS.map((c) => (
            <button
              key={c}
              onClick={() => c !== note.color && onChange(note._id, { color: c })}
              aria-label={`${COLORS[c].label} note`}
              title={COLORS[c].label}
              className={`w-4 h-4 rounded-full border ${COLORS[c].dot} ${
                c === note.color ? "border-slate-700 ring-1 ring-slate-700 dark:border-white dark:ring-white" : "border-black/10"
              }`}
            />
          ))}
          <button
            onClick={() => onChange(note._id, { pinned: !note.pinned })}
            aria-label={note.pinned ? "Unpin note" : "Pin note"}
            title={note.pinned ? "Unpin" : "Pin to top"}
            className="ml-1 w-7 h-7 rounded-md inline-flex items-center justify-center text-slate-600 hover:bg-black/5 dark:text-slate-300 dark:hover:bg-white/10"
          >
            {note.pinned ? <PinOff className="w-4 h-4" /> : <Pin className="w-4 h-4" />}
          </button>
          <button
            onClick={() => onDelete(note, hasText)}
            aria-label="Delete note"
            title="Delete"
            className="w-7 h-7 rounded-md inline-flex items-center justify-center text-slate-600 hover:bg-rose-500/10 hover:text-rose-600 dark:text-slate-300"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

const NotesPage: React.FC = () => {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [newColor, setNewColor] = useState<NoteColor>("yellow");
  const [focusId, setFocusId] = useState<string | null>(null);

  const { data: notes = [], isLoading } = useQuery({
    queryKey: NOTES_KEY,
    queryFn: adminFetchNotes,
  });

  const replaceInCache = (note: INote) =>
    queryClient.setQueryData<INote[]>(NOTES_KEY, (old = []) => old.map((n) => (n._id === note._id ? note : n)));

  const createMutation = useMutation({
    mutationFn: adminCreateNote,
    onSuccess: (note) => {
      queryClient.setQueryData<INote[]>(NOTES_KEY, (old = []) => [note, ...old]);
      setFocusId(note._id);
      setSearch("");
    },
    onError: (err) => toast.error(errorMessage(err, "Failed to create note")),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: NoteInput }) => adminUpdateNote(id, payload),
    onMutate: async ({ id, payload }) => {
      await queryClient.cancelQueries({ queryKey: NOTES_KEY });
      const previous = queryClient.getQueryData<INote[]>(NOTES_KEY);
      queryClient.setQueryData<INote[]>(NOTES_KEY, (old = []) =>
        old.map((n) => (n._id === id ? { ...n, ...payload } : n)),
      );
      return { previous };
    },
    onSuccess: replaceInCache,
    onError: (err, _vars, ctx) => {
      if (ctx?.previous) queryClient.setQueryData(NOTES_KEY, ctx.previous);
      toast.error(errorMessage(err, "Failed to update note"));
    },
  });

  const deleteMutation = useMutation({
    mutationFn: adminDeleteNote,
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: NOTES_KEY });
      const previous = queryClient.getQueryData<INote[]>(NOTES_KEY);
      queryClient.setQueryData<INote[]>(NOTES_KEY, (old = []) => old.filter((n) => n._id !== id));
      return { previous };
    },
    onError: (err, _id, ctx) => {
      if (ctx?.previous) queryClient.setQueryData(NOTES_KEY, ctx.previous);
      toast.error(errorMessage(err, "Failed to delete note"));
    },
  });

  const handleDelete = (note: INote, hasText: boolean) => {
    if (hasText && !window.confirm("Delete this note?")) return;
    deleteMutation.mutate(note._id);
  };

  // Pinned first, then newest. Sorting by createdAt (not updatedAt) keeps cards from jumping while typing.
  const visibleNotes = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...notes]
      .filter((n) => !q || n.title.toLowerCase().includes(q) || n.content.toLowerCase().includes(q))
      .sort((a, b) => {
        if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
        return b.createdAt.localeCompare(a.createdAt);
      });
  }, [notes, search]);

  return (
    <div className="p-4 md:p-6 space-y-6 w-full">
      {/* Toolbar */}
      <div className="flex justify-end">
        <div className="flex flex-col sm:flex-row sm:items-center gap-2">
          <div className="relative sm:w-60">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search notes"
              className="h-10 w-full rounded-lg border border-gray-200 bg-white pl-9 pr-3 text-sm text-slate-700 outline-none focus:border-[#00b5cc] focus:ring-2 focus:ring-[#00b5cc]/20 dark:border-gray-800 dark:bg-gray-900 dark:text-slate-200"
            />
          </div>
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1 h-10 px-2 rounded-lg border border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900">
              {COLOR_KEYS.map((c) => (
                <button
                  key={c}
                  onClick={() => setNewColor(c)}
                  aria-label={`New notes in ${COLORS[c].label}`}
                  title={COLORS[c].label}
                  className={`w-5 h-5 rounded-full border ${COLORS[c].dot} ${
                    c === newColor ? "border-slate-700 ring-2 ring-slate-700/40 dark:border-white" : "border-black/10"
                  }`}
                />
              ))}
            </div>
            <button
              onClick={() => createMutation.mutate({ color: newColor })}
              disabled={createMutation.isPending}
              className="h-10 px-4 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold inline-flex items-center gap-1.5 disabled:opacity-60 whitespace-nowrap"
            >
              {createMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
              New Note
            </button>
          </div>
        </div>
      </div>

      {/* Board */}
      {isLoading ? (
        <div className="py-20 flex justify-center text-slate-400">
          <Loader2 className="w-6 h-6 animate-spin" />
        </div>
      ) : visibleNotes.length === 0 ? (
        <div className="py-20 flex flex-col items-center gap-3 text-center text-sm text-slate-500 dark:text-slate-400">
          <StickyNote className="w-10 h-10 text-yellow-400" />
          {notes.length === 0 ? (
            <>
              <p>No notes yet.</p>
              <button
                onClick={() => createMutation.mutate({ color: newColor })}
                className="text-indigo-600 font-semibold hover:underline dark:text-indigo-400"
              >
                Create your first note
              </button>
            </>
          ) : (
            <p>No notes match your search.</p>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-6 items-start pt-2">
          {visibleNotes.map((note, i) => (
            <NoteCard
              key={note._id}
              note={note}
              tilt={TILTS[i % TILTS.length]}
              autoFocus={note._id === focusId}
              onChange={(id, payload) => updateMutation.mutate({ id, payload })}
              onSaved={replaceInCache}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default NotesPage;
