import { axiosInstance } from "@/lib/axios";
import { fixNoteGrammarWithAI } from "@/utils/helpers/noteGrammar";

export type { IContactAttachment as IFSSAttachment } from "@/types/contactAttachment";
import type { IContactAttachment } from "@/types/contactAttachment";

export interface IFSSActivity {
  type: 'status' | 'comment' | 'schedule' | 'assignment';
  from?: string;
  to?: string;
  at: string;
  by?: string;
}

export interface IWebsiteAudit {
  overallHealth?: string;
  issues?: string[];
  report?: string;
  actionItems?: string;
  auditedBy?: string;
  auditedAt?: string;
}

export interface IFullStackContact {
  _id: string;
  name: string;
  phone: string;
  email?: string;
  companyName?: string;
  service?: string;
  state?: string;
  city?: string;
  budget?: string;
  projectDescription?: string;
  website?: string;
  websiteAudit?: IWebsiteAudit;
  status: 'Pending' | 'Need Follow Up' | 'In Discussion' | 'Hold' | 'Quotation Sent' | 'Converted' | 'Completed' | 'Lost';
  comment?: string;
  scheduledDate?: string;
  scheduledAt?: string;
  /** When the contact entered its current status */
  statusChangedAt?: string;
  /** A contact can be assigned to several staff members */
  assignedTo?: {
    _id: string;
    fullName: string;
    username: string;
    role: string;
  }[];
  activityLog: IFSSActivity[];
  attachments?: IContactAttachment[];
  createdAt: string;
  updatedAt: string;
}

export interface FSSContactsResponse {
  contacts: IFullStackContact[];
  total: number;
  page: number;
  totalPages: number;
  services: string[];
  states: string[];
  stats: {
    total: number;
    pending: number;
    contacted: number;
    needFollowUp: number;
    converted: number;
    /** Contacts that moved into their current status in the last 24 hours */
    newCount?: number;
    statusCounts?: Record<string, number>;
  };
}

export interface FSSFetchParams {
  page?: number;
  limit?: number;
  search?: string;
  status?: string;
  service?: string;
  state?: string;
  assignedTo?: string;
  scheduledDate?: string;
  /** With a scheduledDate: also include earlier Pending / Need Follow Up contacts (overdue) */
  includeOverdue?: boolean;
  /** Only contacts that moved into their current status in the last 24 hours */
  newOnly?: boolean;
}

export const adminFetchAllFSSContacts = async (params: FSSFetchParams): Promise<FSSContactsResponse> => {
  const queryParams = new URLSearchParams();
  if (params.page) queryParams.set("page", params.page.toString());
  if (params.limit) queryParams.set("limit", params.limit.toString());
  if (params.search) queryParams.set("search", params.search);
  if (params.status && params.status !== "all") queryParams.set("status", params.status);
  if (params.service && params.service !== "all") queryParams.set("service", params.service);
  if (params.state && params.state !== "all") queryParams.set("state", params.state);
  if (params.assignedTo && params.assignedTo !== "all") queryParams.set("assignedTo", params.assignedTo);
  if (params.scheduledDate && params.scheduledDate !== "any") queryParams.set("scheduledDate", params.scheduledDate);
  if (params.includeOverdue) queryParams.set("includeOverdue", "true");
  if (params.newOnly) queryParams.set("newOnly", "true");

  const res = await axiosInstance.get(`/admin/full-stack-contacts?${queryParams.toString()}`);
  return res.data.data;
};

export const adminCreateFSSContact = async (data: Partial<IFullStackContact>): Promise<IFullStackContact> => {
  const res = await axiosInstance.post("/admin/full-stack-contacts", data);
  return res.data.data;
};

export const adminCheckFSSDuplicateName = async (
  name: string,
  excludeId?: string
): Promise<{ exists: boolean; name: string }> => {
  const res = await axiosInstance.get("/admin/full-stack-contacts/check-duplicate", {
    params: { name, ...(excludeId ? { excludeId } : {}) },
  });
  return res.data.data;
};

export const adminUpdateFSSContact = async (id: string, data: Partial<IFullStackContact>): Promise<IFullStackContact> => {
  const res = await axiosInstance.put(`/admin/full-stack-contacts/${id}`, data);
  return res.data.data;
};

export const adminTelecallFSSContact = async (
  id: string,
  data: {
    status?: string;
    comment?: string;
    scheduledDate?: string;
    scheduledAt?: string;
    website?: string;
    websiteAudit?: IWebsiteAudit;
  }
): Promise<IFullStackContact> => {
  const res = await axiosInstance.patch(`/admin/full-stack-contacts/${id}/telecall`, data);
  return res.data.data;
};

export const adminUploadFSSAttachments = async (
  id: string,
  files: File[],
  note?: string,
  onProgress?: (percent: number) => void
): Promise<IFullStackContact> => {
  const form = new FormData();
  files.forEach((f) => form.append("files", f));
  if (note?.trim()) form.append("note", note.trim());
  const res = await axiosInstance.post(`/admin/full-stack-contacts/${id}/attachments`, form, {
    headers: { "Content-Type": "multipart/form-data" },
    onUploadProgress: (e) => {
      if (onProgress && e.total) onProgress(Math.round((e.loaded / e.total) * 100));
    },
  });
  return res.data.data;
};

export const adminDeleteFSSAttachment = async (id: string, attachmentId: string): Promise<IFullStackContact> => {
  const res = await axiosInstance.delete(`/admin/full-stack-contacts/${id}/attachments/${attachmentId}`);
  return res.data.data;
};

export const adminAssignFSSContact = async (
  id: string,
  staffIds: string[],
  note?: string
): Promise<IFullStackContact> => {
  const res = await axiosInstance.patch(`/admin/full-stack-contacts/${id}/assign`, { staffIds, note });
  return res.data.data;
};

export const adminFetchFSSContact = async (id: string): Promise<IFullStackContact> => {
  const res = await axiosInstance.get(`/admin/full-stack-contacts/${id}`);
  return res.data.data;
};

export const adminDeleteFSSContact = async (id: string): Promise<void> => {
  await axiosInstance.delete(`/admin/full-stack-contacts/${id}`);
};

export interface ParsedLead {
  name: string;
  phone: string;
  rating: string;
  reviews: string;
  category: string;
  address: string;
  website: string;
}

export const adminParseFSSLeads = async (text: string): Promise<ParsedLead[]> => {
  const res = await axiosInstance.post("/admin/full-stack-contacts/parse-leads", { text });
  return res.data.data;
};

export const adminBulkCreateFSSContacts = async (
  contacts: Array<Partial<IFullStackContact>>
): Promise<{ created: number; duplicates: number; skippedNoPhone: number }> => {
  const res = await axiosInstance.post("/admin/full-stack-contacts/bulk", { contacts });
  return res.data.data;
};

export const adminFormatAuditReport = async (data: {
  content: string;
  website?: string;
  companyName?: string;
}): Promise<{ formattedReport: string; suggestedPitch: string }> => {
  const res = await axiosInstance.post("/admin/full-stack-contacts/format-audit-report", data);
  return res.data.data;
};

/** AI only corrects grammar and formatting of the note. */
export const adminSummarizeFSSLeadComment = (content: string): Promise<string> =>
  fixNoteGrammarWithAI("/admin/full-stack-contacts/summarize-comment", content);
