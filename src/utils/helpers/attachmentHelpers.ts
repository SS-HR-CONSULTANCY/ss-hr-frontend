import { axiosInstance } from "@/lib/axios";
import type { IContactAttachment } from "@/types/contactAttachment";

/** Absolute URL for a served attachment path (the API base already ends in /api). */
export const getAttachmentUrl = (a: IContactAttachment): string =>
  `${(axiosInstance.defaults.baseURL || "").replace(/\/$/, "")}${a.url}`;

export const formatAttachmentSize = (bytes: number): string =>
  bytes >= 1024 * 1024
    ? `${(bytes / (1024 * 1024)).toFixed(1)} MB`
    : `${Math.max(1, Math.round(bytes / 1024))} KB`;

export const formatAttachmentWhen = (iso: string): string =>
  new Date(iso).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });

export const sortAttachmentsNewest = (
  attachments?: IContactAttachment[],
  kind?: IContactAttachment["kind"]
): IContactAttachment[] => {
  const list = attachments || [];
  const filtered = kind ? list.filter((a) => a.kind === kind) : [...list];
  return filtered.sort(
    (a, b) => new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime()
  );
};
