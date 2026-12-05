import React, { useEffect, useMemo, useState } from "react";
import { Check, Loader2, Search, UserPlus } from "lucide-react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import type { AssignedStaff } from "@/utils/apis/adminPlatformLeadsApi";

interface AssignLeadDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  leadName: string;
  /** Staff currently on the lead. */
  assignedIds: string[];
  staff: AssignedStaff[];
  currentUserId?: string;
  submitting?: boolean;
  /** staffIds is the full new assignee list (everyone already on the lead plus the new colleague). */
  onSubmit: (staffIds: string[], toName: string) => void;
}

const nameOf = (s: AssignedStaff) => s.fullName || s.username;

/** Lets a staff member bring a colleague onto a lead; both keep access to it. */
const AssignLeadDialog: React.FC<AssignLeadDialogProps> = ({
  open,
  onOpenChange,
  assignedIds,
  staff,
  currentUserId,
  submitting,
  onSubmit,
}) => {
  const [targetId, setTargetId] = useState("");
  const [search, setSearch] = useState("");

  useEffect(() => {
    if (open) {
      setTargetId("");
      setSearch("");
    }
  }, [open]);

  const options = useMemo(() => {
    const q = search.trim().toLowerCase();
    // You first, then everyone already on the lead (both shown ticked and locked), then the rest
    const rank = (s: AssignedStaff) => (s._id === currentUserId ? 0 : assignedIds.includes(s._id) ? 1 : 2);
    return staff
      .filter((s) => !q || s._id === currentUserId || `${s.fullName} ${s.username}`.toLowerCase().includes(q))
      .sort((a, b) => rank(a) - rank(b));
  }, [staff, currentUserId, search, assignedIds]);

  const target = staff.find((s) => s._id === targetId);

  const handleAssign = () => {
    if (!target) return;
    onSubmit([...new Set([...assignedIds, target._id])], nameOf(target));
  };

  return (
    <Dialog open={open} onOpenChange={(v) => !submitting && onOpenChange(v)}>
      <DialogContent className="sm:max-w-sm p-0 gap-0 overflow-hidden grid-cols-[minmax(0,1fr)]">
        <div className="px-5 pt-5 pb-3 min-w-0">
          <DialogTitle className="flex items-center gap-2 text-base">
            <span className="w-7 h-7 rounded-lg bg-indigo-50 text-indigo-600 dark:bg-indigo-950/50 dark:text-indigo-300 flex items-center justify-center">
              <UserPlus className="w-4 h-4" />
            </span>
            Assign Colleague
          </DialogTitle>
        </div>

        {staff.length > 6 && (
          <div className="px-5 pb-2">
            <div className="relative">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search staff..."
                className="w-full pl-8 pr-3 py-1.5 text-xs rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
              />
            </div>
          </div>
        )}

        <div className="px-3 pb-3 max-h-64 overflow-y-auto">
          {options.length === 0 ? (
            <p className="py-6 text-center text-xs text-gray-400">No staff found.</p>
          ) : (
            options.map((s) => {
              const isMe = s._id === currentUserId;
              const alreadyOn = isMe || assignedIds.includes(s._id);
              const selected = s._id === targetId;
              return (
                <button
                  key={s._id}
                  type="button"
                  disabled={alreadyOn}
                  onClick={() => setTargetId(s._id)}
                  className={`w-full flex items-center gap-3 px-2.5 py-2 rounded-lg text-left transition-colors ${
                    alreadyOn
                      ? "opacity-50 cursor-not-allowed"
                      : selected
                      ? "bg-indigo-50 dark:bg-indigo-950/40 cursor-pointer"
                      : "hover:bg-gray-50 dark:hover:bg-gray-800/60 cursor-pointer"
                  }`}
                >
                  <span className="w-8 h-8 shrink-0 rounded-full bg-gradient-to-br from-indigo-500 to-violet-500 text-white text-xs font-bold flex items-center justify-center uppercase">
                    {nameOf(s).charAt(0)}
                  </span>
                  <span className="min-w-0 flex-1 text-sm font-medium text-gray-800 dark:text-gray-100 truncate">
                    {nameOf(s)}
                    {isMe && <span className="ml-1 text-xs font-normal text-gray-400">(You)</span>}
                  </span>
                  <span
                    className={`w-5 h-5 shrink-0 rounded-full flex items-center justify-center transition-colors ${
                      alreadyOn || selected ? "bg-indigo-600 text-white" : "border border-gray-300 dark:border-gray-600"
                    }`}
                  >
                    {(alreadyOn || selected) && <Check className="w-3 h-3" strokeWidth={3} />}
                  </span>
                </button>
              );
            })
          )}
        </div>

        <div className="flex items-center justify-end gap-2 px-5 py-3 border-t border-gray-100 dark:border-gray-800 bg-gray-50/60 dark:bg-gray-900/40">
          <button
            type="button"
            onClick={() => onOpenChange(false)}
            disabled={submitting}
            className="px-3.5 py-1.5 text-sm rounded-lg text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleAssign}
            disabled={!target || submitting}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-sm font-semibold rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer max-w-[60%]"
          >
            {submitting ? <Loader2 className="w-4 h-4 animate-spin shrink-0" /> : <UserPlus className="w-4 h-4 shrink-0" />}
            <span className="truncate">{target ? `Assign to ${nameOf(target)}` : "Assign"}</span>
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default AssignLeadDialog;
