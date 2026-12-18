import React, { useRef, useState } from "react";
import { ChevronDown, Play } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import type { IContactAttachment } from "@/types/contactAttachment";
import { getAttachmentUrl, sortAttachmentsNewest } from "@/utils/helpers/attachmentHelpers";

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
 * flowing audio icon with a dropdown popover listing the audio players.
 */
const ContactVoicesCell: React.FC<ContactVoicesCellProps> = ({ attachments }) => {
  const [isOpen, setIsOpen] = useState(false);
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
        align="start"
        side="bottom"
        sideOffset={6}
        className="w-72 sm:w-80 p-2 shadow-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-950 rounded-xl z-50 animate-in fade-in-0 zoom-in-95"
      >
        <ul ref={listRef} className="space-y-1.5 max-h-[280px] overflow-y-auto">
          {recordings.map((a) => (
            <li key={a._id}>
              <audio
                controls
                preload="metadata"
                src={getAttachmentUrl(a)}
                onPlay={(e) => pauseOtherPlayers(e.currentTarget)}
                className="w-full h-9"
              />
            </li>
          ))}
        </ul>
      </PopoverContent>
    </Popover>
  );
};

export default ContactVoicesCell;
