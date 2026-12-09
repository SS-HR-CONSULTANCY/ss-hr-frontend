import { axiosInstance } from "@/lib/axios";

export type NoteColor = "yellow" | "pink" | "blue" | "green" | "purple" | "orange";

export interface INote {
  _id: string;
  title: string;
  content: string;
  color: NoteColor;
  pinned: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface NoteInput {
  title?: string;
  content?: string;
  color?: NoteColor;
  pinned?: boolean;
}

// Fetch the logged-in user's notes
export const adminFetchNotes = async (): Promise<INote[]> => {
  const res = await axiosInstance.get("/admin/notes");
  return res.data?.data || [];
};

// Create a note
export const adminCreateNote = async (payload: NoteInput = {}): Promise<INote> => {
  const res = await axiosInstance.post("/admin/notes", payload);
  return res.data?.data;
};

// Update a note
export const adminUpdateNote = async (id: string, payload: NoteInput): Promise<INote> => {
  const res = await axiosInstance.patch(`/admin/notes/${id}`, payload);
  return res.data?.data;
};

// Delete a note
export const adminDeleteNote = async (id: string): Promise<void> => {
  await axiosInstance.delete(`/admin/notes/${id}`);
};
