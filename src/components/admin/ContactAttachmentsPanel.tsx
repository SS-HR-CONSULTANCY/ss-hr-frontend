import React, { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  Paperclip,
  Mic,
  Image as ImageIcon,
  UploadCloud,
  Trash2,
  X,
  Loader2,
  Download,
  ClipboardPaste,
} from "lucide-react";
import { toast } from "react-toastify";
import type { IContactAttachment } from "@/types/contactAttachment";
import {
  formatAttachmentSize as formatSize,
  formatAttachmentWhen as formatWhen,
  getAttachmentUrl as fileUrl,
  sortAttachmentsNewest,
} from "@/utils/helpers/attachmentHelpers";

interface AttachableContact {
  _id: string;
  attachments?: IContactAttachment[];
}

interface Props<T extends AttachableContact> {
  contact: T;
  /** Uploads files to the contact and resolves with the updated contact. */
  uploadFiles: (id: string, files: File[], note: string, onProgress: (percent: number) => void) => Promise<T>;
  /** Deletes one attachment and resolves with the updated contact. */
  deleteAttachment: (id: string, attachmentId: string) => Promise<T>;
  /** Called with the updated contact after an upload or delete. */
  onChange: (updated: T) => void;
}

// Keep in step with the backend limits (fssAttachmentUpload.ts).
const MAX_BYTES = 50 * 1024 * 1024;
const MAX_FILES = 10;
const AUDIO_EXT = /\.(mp3|mp4|m4a|aac|wav|ogg|oga|opus|amr|3gp|webm|flac|wma)$/i;
const IMAGE_EXT = /\.(jpe?g|png|webp|gif|heic|heif|bmp)$/i;

const kindOf = (f: File): "audio" | "image" | null => {
  if (f.type.startsWith("audio/") || AUDIO_EXT.test(f.name)) return "audio";
  if (f.type.startsWith("image/") || IMAGE_EXT.test(f.name)) return "image";
  return null;
};

function ContactAttachmentsPanel<T extends AttachableContact>({ contact, uploadFiles, deleteAttachment, onChange }: Props<T>) {
  const [pending, setPending] = useState<File[]>([]);
  const [note, setNote] = useState("");
  const [progress, setProgress] = useState<number | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [failedAudioIds, setFailedAudioIds] = useState<Record<string, boolean>>({});
  const [dragOver, setDragOver] = useState(false);
  const [preview, setPreview] = useState<IContactAttachment | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const attachments = sortAttachmentsNewest(contact.attachments);
  const recordings = attachments.filter((a) => a.kind === "audio");
  const screenshots = attachments.filter((a) => a.kind === "image");
  const uploading = progress !== null;

  // Reset the picker when another contact is opened.
  useEffect(() => {
    setPending([]);
    setNote("");
  }, [contact._id]);

  const addFiles = useCallback((list: FileList | File[]) => {
    const incoming = Array.from(list);
    const accepted: File[] = [];
    for (const f of incoming) {
      if (!kindOf(f)) {
        toast.error(`"${f.name}" is not an audio file or image`);
      } else if (f.size > MAX_BYTES) {
        toast.error(`"${f.name}" is over 50 MB`);
      } else {
        accepted.push(f);
      }
    }
    if (accepted.length === 0) return;
    setPending((prev) => {
      const next = [...prev, ...accepted];
      if (next.length > MAX_FILES) toast.info(`Up to ${MAX_FILES} files per upload; extra files were left out`);
      return next.slice(0, MAX_FILES);
    });
  }, []);

  // Paste a chat screenshot straight from the clipboard (Ctrl+V) while this tab is open.
  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA")) return;
      const files = Array.from(e.clipboardData?.files || []);
      if (files.length) {
        e.preventDefault();
        const named = files.map((f, i) =>
          f.name && f.name !== "image.png"
            ? f
            : new File([f], `pasted-screenshot-${Date.now()}-${i + 1}.png`, { type: f.type || "image/png" })
        );
        addFiles(named);
      }
    };
    document.addEventListener("paste", onPaste);
    return () => document.removeEventListener("paste", onPaste);
  }, [addFiles]);

  // Esc closes the screenshot viewer without also closing the lead popup behind it.
  useEffect(() => {
    if (!preview) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        setPreview(null);
      }
    };
    document.addEventListener("keydown", onKey, true);
    return () => document.removeEventListener("keydown", onKey, true);
  }, [preview]);

  const handleUpload = async () => {
    if (!pending.length || uploading) return;
    setProgress(0);
    try {
      const updated = await uploadFiles(contact._id, pending, note, setProgress);
      onChange(updated);
      toast.success(`${pending.length} file${pending.length > 1 ? "s" : ""} attached`);
      setPending([]);
      setNote("");
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Failed to upload attachments");
    } finally {
      setProgress(null);
    }
  };

  const handleDelete = async (a: IContactAttachment) => {
    if (!window.confirm(`Delete "${a.originalName || "this attachment"}"? This cannot be undone.`)) return;
    setDeletingId(a._id);
    try {
      const updated = await deleteAttachment(contact._id, a._id);
      onChange(updated);
      if (preview?._id === a._id) setPreview(null);
      toast.success("Attachment removed");
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Failed to remove attachment");
    } finally {
      setDeletingId(null);
    }
  };

  const DeleteButton: React.FC<{ a: IContactAttachment; className?: string }> = ({ a, className = "" }) => (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        handleDelete(a);
      }}
      disabled={deletingId === a._id}
      title="Delete attachment"
      aria-label={`Delete ${a.originalName}`}
      className={`p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors cursor-pointer disabled:opacity-50 ${className}`}
    >
      {deletingId === a._id ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Trash2 className="w-3.5 h-3.5" />}
    </button>
  );

  const Meta: React.FC<{ a: IContactAttachment }> = ({ a }) => (
    <div className="text-[10px] text-gray-400 truncate">
      {formatSize(a.size)} · {formatWhen(a.uploadedAt)}
      {a.uploadedBy ? ` · by ${a.uploadedBy}` : ""}
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Upload area */}
      <div className="space-y-3">
        <div
          role="button"
          tabIndex={0}
          onClick={() => inputRef.current?.click()}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              inputRef.current?.click();
            }
          }}
          onDragOver={(e) => {
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragOver(false);
            addFiles(e.dataTransfer.files);
          }}
          className={`flex flex-col items-center justify-center gap-2 px-4 py-7 rounded-2xl border-2 border-dashed cursor-pointer transition-colors text-center ${
            dragOver
              ? "border-indigo-500 bg-indigo-50/80 dark:bg-indigo-950/40"
              : "border-indigo-200 dark:border-indigo-900/60 bg-indigo-50/30 dark:bg-indigo-950/10 hover:bg-indigo-50/70 dark:hover:bg-indigo-950/30"
          }`}
        >
          <div className="p-2.5 rounded-xl bg-white dark:bg-gray-900 shadow-sm">
            <UploadCloud className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
          </div>
          <div className="text-sm font-semibold text-gray-800 dark:text-gray-200">
            Drop call recordings or chat screenshots here, or click to choose
          </div>
          <div className="flex items-center gap-1.5 text-[11px] text-gray-500">
            <ClipboardPaste className="w-3.5 h-3.5" />
            You can also paste a screenshot with Ctrl+V · up to {MAX_FILES} files, 50 MB each
          </div>
          <input
            ref={inputRef}
            type="file"
            multiple
            accept="audio/*,image/*,.mp4,.m4a,.amr,.3gp,.opus,.aac"
            className="hidden"
            onChange={(e) => {
              if (e.target.files) addFiles(e.target.files);
              e.target.value = "";
            }}
          />
        </div>

        {pending.length > 0 && (
          <div className="p-3 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-950 space-y-3">
            <ul className="space-y-1.5">
              {pending.map((f, i) => (
                <li key={`${f.name}-${i}`} className="flex items-center gap-2 text-xs">
                  {kindOf(f) === "audio" ? (
                    <Mic className="w-3.5 h-3.5 text-violet-500 shrink-0" />
                  ) : (
                    <ImageIcon className="w-3.5 h-3.5 text-sky-500 shrink-0" />
                  )}
                  <span className="truncate flex-1 text-gray-800 dark:text-gray-200">{f.name}</span>
                  <span className="text-gray-400 shrink-0">{formatSize(f.size)}</span>
                  {!uploading && (
                    <button
                      type="button"
                      onClick={() => setPending((prev) => prev.filter((_, j) => j !== i))}
                      className="p-0.5 text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 cursor-pointer"
                      aria-label={`Remove ${f.name}`}
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </li>
              ))}
            </ul>
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              maxLength={500}
              disabled={uploading}
              placeholder="Optional note, e.g. 'Call on 5 Dec — asked for quotation'"
              className="w-full px-3 py-2 text-xs rounded-lg border border-gray-200 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
            />
            <div className="flex items-center justify-end gap-2">
              {uploading && (
                <div className="flex-1 h-1.5 rounded-full bg-gray-100 dark:bg-gray-800 overflow-hidden">
                  <div className="h-full bg-indigo-600 transition-all" style={{ width: `${progress}%` }} />
                </div>
              )}
              {!uploading && (
                <button
                  type="button"
                  onClick={() => setPending([])}
                  className="px-3 py-2 text-xs font-semibold rounded-lg text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 cursor-pointer"
                >
                  Clear
                </button>
              )}
              <button
                type="button"
                onClick={handleUpload}
                disabled={uploading}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-sm transition-colors cursor-pointer disabled:opacity-70"
              >
                {uploading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Paperclip className="w-3.5 h-3.5" />}
                {uploading ? `Uploading ${progress}%` : `Attach ${pending.length} file${pending.length > 1 ? "s" : ""}`}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Call recordings */}
      <section className="space-y-2">
        <h4 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-gray-600 dark:text-gray-400">
          <Mic className="w-3.5 h-3.5 text-violet-500" />
          Call recordings
          <span className="px-1.5 rounded-full bg-gray-100 dark:bg-gray-800 text-[10px] text-gray-600 dark:text-gray-300">
            {recordings.length}
          </span>
        </h4>
        {recordings.length === 0 ? (
          <p className="text-xs text-gray-400 px-1">No recordings yet.</p>
        ) : (
          <ul className="space-y-2">
            {recordings.map((a) => (
              <li
                key={a._id}
                className="p-3 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-950 space-y-2"
              >
                <div className="flex items-start gap-2">
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-semibold text-gray-800 dark:text-gray-200 truncate" title={a.originalName}>
                      {a.originalName || "Recording"}
                    </div>
                    <Meta a={a} />
                  </div>
                  <a
                    href={fileUrl(a)}
                    download={a.originalName}
                    target="_blank"
                    rel="noopener noreferrer"
                    title="Download"
                    className="p-1.5 rounded-lg text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 transition-colors"
                  >
                    <Download className="w-3.5 h-3.5" />
                  </a>
                  <DeleteButton a={a} />
                </div>
                {failedAudioIds[a._id] ? (
                  <p className="text-[11px] text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/60 rounded-lg px-2.5 py-1.5">
                    Audio file unavailable on this server (missing from uploads).
                  </p>
                ) : (
                  <audio
                    controls
                    preload="metadata"
                    src={fileUrl(a)}
                    onError={() => setFailedAudioIds((prev) => ({ ...prev, [a._id]: true }))}
                    className="w-full h-9"
                  />
                )}
                {a.note && <p className="text-[11px] text-gray-600 dark:text-gray-400">{a.note}</p>}
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Chat screenshots */}
      <section className="space-y-2">
        <h4 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-gray-600 dark:text-gray-400">
          <ImageIcon className="w-3.5 h-3.5 text-sky-500" />
          Chat screenshots
          <span className="px-1.5 rounded-full bg-gray-100 dark:bg-gray-800 text-[10px] text-gray-600 dark:text-gray-300">
            {screenshots.length}
          </span>
        </h4>
        {screenshots.length === 0 ? (
          <p className="text-xs text-gray-400 px-1">No screenshots yet.</p>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
            {screenshots.map((a) => (
              <div
                key={a._id}
                className="group relative rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-950 overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => setPreview(a)}
                  className="block w-full aspect-[3/4] bg-gray-50 dark:bg-gray-900 cursor-zoom-in"
                  title={a.note || a.originalName}
                >
                  <img src={fileUrl(a)} alt={a.originalName} loading="lazy" className="w-full h-full object-cover object-top" />
                </button>
                <div className="px-2 py-1.5">
                  <Meta a={a} />
                  {a.note && <div className="text-[10px] text-gray-600 dark:text-gray-400 truncate">{a.note}</div>}
                </div>
                <DeleteButton
                  a={a}
                  className="absolute top-1.5 right-1.5 bg-white/90 dark:bg-gray-900/90 shadow-sm opacity-0 group-hover:opacity-100 focus:opacity-100"
                />
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Screenshot viewer (portalled so the popup's overflow/stacking can't clip it) */}
      {preview && createPortal(
        <div
          className="fixed inset-0 z-[100] bg-black/80 flex flex-col items-center justify-center p-6"
          onClick={() => setPreview(null)}
        >
          <button
            type="button"
            onClick={() => setPreview(null)}
            className="absolute top-4 right-4 p-2 rounded-full bg-white/10 hover:bg-white/20 text-white cursor-pointer"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
          <img
            src={fileUrl(preview)}
            alt={preview.originalName}
            className="max-h-[85vh] max-w-full rounded-lg shadow-2xl object-contain"
            onClick={(e) => e.stopPropagation()}
          />
          {preview.note && <p className="mt-3 text-sm text-white/90 text-center max-w-xl">{preview.note}</p>}
        </div>,
        document.body
      )}
    </div>
  );
}

export default ContactAttachmentsPanel;
