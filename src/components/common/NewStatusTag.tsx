import React from "react";
import {
  formatTimeAgo,
  getStatusEnteredAt,
  isNewInStatus,
  type LeadWithStatusTiming,
} from "@/utils/helpers/followUp";

/**
 * Small "New" tag shown for 24 hours after a lead moves into its current status.
 * Renders nothing once the window has passed.
 */
const NewStatusTag: React.FC<{ lead: LeadWithStatusTiming; className?: string }> = ({
  lead,
  className = "",
}) => {
  if (!isNewInStatus(lead)) return null;
  const enteredAt = getStatusEnteredAt(lead);
  const title = enteredAt
    ? `Moved to ${lead.status || "Pending"} ${formatTimeAgo(enteredAt)}`
    : "New in this status";

  return (
    <span
      title={title}
      className={`inline-flex items-center px-[3px] rounded-sm text-[6.5px] font-bold uppercase tracking-wide shrink-0 leading-[10px] bg-emerald-500 text-white ${className}`}
    >
      New
    </span>
  );
};

export default NewStatusTag;
