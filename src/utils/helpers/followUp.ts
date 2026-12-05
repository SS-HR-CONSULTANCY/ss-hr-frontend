export const NEED_FOLLOW_UP_STATUS = "Need Follow Up";

/** Today's date as YYYY-MM-DD (UTC, consistent with how scheduled dates are stored/compared). */
export const getTodayString = (): string => new Date().toISOString().split("T")[0];

/** Checks if a status requires scheduling a next follow up date */
export const isSchedulableStatus = (status?: string): boolean => status === NEED_FOLLOW_UP_STATUS;

/**
 * A lead is a "missed follow up" when it needs a follow up or re-contact but its scheduled
 * date is in the past (strictly before today). Dates are YYYY-MM-DD strings.
 */
export const isMissedFollowUp = (status?: string, scheduledDate?: string): boolean => {
  if (!isSchedulableStatus(status) || !scheduledDate) return false;
  return scheduledDate.slice(0, 10) < getTodayString();
};

export const FOLLOW_UP_WARNING_MESSAGE =
  "Scheduled date is in the past. Please select a future date to avoid missing this lead.";

export interface LeadWithStatusInfo {
  status?: string;
  isNewLead?: boolean;
  activityLog?: Array<{ type: string; from?: string; to?: string }>;
}

/**
 * Newly added platform leads show a 'New' label while status is Pending.
 * Once changed from Pending to any other status, the 'New' label is removed.
 */
export const isNewPlatformLead = (lead?: LeadWithStatusInfo | null): boolean => {
  if (!lead) return false;
  const status = lead.status || "Pending";
  if (status !== "Pending") return false;
  if (lead.isNewLead === false) return false;
  if (lead.activityLog && lead.activityLog.some(a => a.type === "status" && a.from === "Pending" && a.to !== "Pending")) {
    return false;
  }
  return true;
};

/** How long a lead counts as "new" in the status section it just moved into. */
export const NEW_IN_STATUS_WINDOW_MS = 24 * 60 * 60 * 1000;

export interface LeadWithStatusTiming {
  status?: string;
  statusChangedAt?: string;
  createdAt?: string;
  activityLog?: Array<{ type: string; to?: string; at?: string | Date }>;
}

/**
 * When the lead entered its current status. Uses the tracked `statusChangedAt`; for leads
 * saved before that was tracked, falls back to the latest status change in the activity log,
 * then to when the lead was created.
 */
export const getStatusEnteredAt = (lead?: LeadWithStatusTiming | null): Date | null => {
  if (!lead) return null;
  const toDate = (v?: string | Date) => {
    if (!v) return null;
    const d = new Date(v);
    return Number.isNaN(d.getTime()) ? null : d;
  };
  const tracked = toDate(lead.statusChangedAt);
  if (tracked) return tracked;
  const lastStatusChange = [...(lead.activityLog || [])].reverse().find((a) => a.type === "status");
  return toDate(lastStatusChange?.at) || toDate(lead.createdAt);
};

/** True when the lead moved into its current status within the last 24 hours. */
export const isNewInStatus = (lead?: LeadWithStatusTiming | null, now: number = Date.now()): boolean => {
  const enteredAt = getStatusEnteredAt(lead);
  if (!enteredAt) return false;
  const age = now - enteredAt.getTime();
  return age >= 0 && age < NEW_IN_STATUS_WINDOW_MS;
};

/** Short "how long ago" text, e.g. "just now", "15m ago", "3h ago". */
export const formatTimeAgo = (date: Date, now: number = Date.now()): string => {
  const mins = Math.max(0, Math.floor((now - date.getTime()) / 60000));
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  return `${Math.floor(mins / 60)}h ago`;
};
