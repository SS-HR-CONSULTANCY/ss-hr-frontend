import React, { useRef, useState } from "react";
import { AlertCircle, ChevronDown, Download, Play, X } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import type { IContactAttachment } from "@/types/contactAttachment";
import {
  formatAttachmentSize,
  formatAttachmentWhen,
  getAttachmentUrl,
  sortAttachmentsNewest,
} from "@/utils/helpers/attachmentHelpers";

interface ContactVoicesCellProps {
  attachments?: IContactAttachment[];
}

const WAVE_BAR_HEIGHTS = [4, 11, 8, 13, 5, 10, 14, 7, 11, 4, 9, 6];

const WhatsAppAudioWave: React.FC<{ showDot?: boolean; className?: string }> = ({
  showDot = false,
  className = "",
}) => (
  <span className={`inline-flex items-center gap-[1.5px] h-4 ${className}`} aria-hidden="true">
    {showDot && <span className="w-2 h-2 rounded-full bg-sky-400 mr-0.5 shrink-0" />}
    {WAVE_BAR_HEIGHTS.map((height, idx) => (
      <span
        key={idx}
        className="w-[2px] rounded-full bg-current animate-wa-audio-bar"
        style={{
          height: `${height}px`,
          animationDelay: `${idx * 95}ms`,
        }}
      />
    ))}
  </span>
);

/**
 * Displays attached audio recordings in a table cell as a WhatsApp-style
 * flowing audio icon with a dropdown popover to play and download multiple files.
 */
const ContactVoicesCell: React.FC<ContactVoicesCellProps> = ({ attachments }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [failedIds, setFailedIds] = useState<Record<string, boolean>>({});
  const listRef = useRef<HTMLUListElement>(null);

  const recordings = sortAttachmentsNewest(attachments, "audio");

  if (recordings.length === 0) {
    return <span className="text-gray-400 text-[11px]">—</span>;
  }

  const pauseOtherPlayers = (active: HTMLAudioElement) => {
    const players = listRef.current?.querySelectorAll("audio") || [];
    players.forEach((el) => {
      if (el !== active && !el.paused) {
        el.pause();
      }
    });
  };

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          title={recordings.map((r) => r.originalName || "Audio recording").join(", ")}
          aria-label={`${recordings.length} attached audio ${recordings.length === 1 ? "file" : "files"}`}
          className="group inline-flex items-center justify-between gap-1.5 px-2 py-1 rounded-full bg-slate-100/90 dark:bg-slate-800/80 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 border border-slate-200 hover:border-emerald-300 dark:border-slate-700 dark:hover:border-emerald-700 text-slate-600 dark:text-slate-300 hover:text-emerald-700 dark:hover:text-emerald-300 text-[11px] font-semibold transition-all cursor-pointer focus:outline-none"
        >
          <span className="inline-flex items-center gap-1.5">
            <Play className="w-3 h-3 fill-current shrink-0 text-slate-700 dark:text-slate-200 group-hover:text-emerald-600 dark:group-hover:text-emerald-400" />
            <WhatsAppAudioWave showDot />
          </span>
          <span className="inline-flex items-center gap-0.5 shrink-0">
            {recordings.length > 1 && (
              <span className="px-1.5 py-px rounded-full bg-sky-500 text-white text-[10px] leading-tight font-bold tabular-nums">
                {recordings.length}
              </span>
            )}
            <ChevronDown
              className={`w-3.5 h-3.5 opacity-75 transition-transform ${
                isOpen ? "rotate-180" : ""
              }`}
            />
          </span>
        </button>
      </PopoverTrigger>
      <PopoverContent
        align="end"
        side="bottom"
        sideOffset={6}
        className="w-80 sm:w-96 p-3 shadow-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-950 rounded-xl z-50 animate-in fade-in-0 zoom-in-95"
      >
        <div className="space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-[10px] font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
              <WhatsAppAudioWave className="text-emerald-600 dark:text-emerald-400" />
              <span>Attached Audio ({recordings.length})</span>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 p-1 rounded-md hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors cursor-pointer"
              title="Close"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <ul ref={listRef} className="space-y-2 max-h-[300px] overflow-y-auto pr-0.5">
            {recordings.map((a) => (
              <li
                key={a._id}
                className="p-2.5 rounded-lg border border-gray-200 dark:border-gray-800 bg-gray-50/60 dark:bg-gray-900/40 space-y-1.5"
              >
                <div className="flex items-start gap-2">
                  <div className="min-w-0 flex-1">
                    <div
                      className="text-xs font-semibold text-gray-800 dark:text-gray-200 truncate"
                      title={a.originalName}
                    >
                      {a.originalName || "Audio recording"}
                    </div>
                    <div className="text-[10px] text-gray-400 truncate">
                      {formatAttachmentSize(a.size)} · {formatAttachmentWhen(a.uploadedAt)}
                      {a.uploadedBy ? ` · by ${a.uploadedBy}` : ""}
                    </div>
                  </div>
                  <a
                    href={getAttachmentUrl(a)}
                    download={a.originalName}
                    target="_blank"
                    rel="noopener noreferrer"
                    title="Download"
                    className="p-1 rounded-md text-gray-400 hover:text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 transition-colors shrink-0"
                  >
                    <Download className="w-3.5 h-3.5" />
                  </a>
                </div>
                {failedIds[a._id] ? (
                  <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/60 text-[11px] text-amber-700 dark:text-amber-300">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    <span>Audio file unavailable on this server (missing from uploads).</span>
                  </div>
                ) : (
                  <audio
                    controls
                    preload="metadata"
                    src={getAttachmentUrl(a)}
                    onPlay={(e) => pauseOtherPlayers(e.currentTarget)}
                    onError={() => setFailedIds((prev) => ({ ...prev, [a._id]: true }))}
                    className="w-full h-8"
                  />
                )}
                {a.note && (
                  <p className="text-[11px] text-gray-600 dark:text-gray-400 break-words">
                    {a.note}
                  </p>
                )}
              </li>
            ))}
          </ul>
        </div>
      </PopoverContent>
    </Popover>
  );
};

export default ContactVoicesCell;
