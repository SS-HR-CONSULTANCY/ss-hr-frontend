/** A call recording or chat screenshot attached to a contact (contact list or Full Stack Solutions). */
export interface IContactAttachment {
  _id: string;
  kind: "audio" | "image";
  fileName: string;
  /** Served path, e.g. /uploads/<folder>/<file> (relative to the API base) */
  url: string;
  originalName: string;
  mimeType: string;
  size: number;
  note?: string;
  uploadedBy?: string;
  uploadedAt: string;
}
