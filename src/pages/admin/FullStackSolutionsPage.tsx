import React, { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useSelector } from "react-redux";
import { useSearchParams } from "react-router-dom";
import type { RootState } from "@/store/store";
import { toast } from "react-toastify";
import {
  Users,
  Search,
  X,
  RotateCcw,
  AlertTriangle,
  Plus,
  Trash2,
  Building,
  MessageCircle,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Globe,
  Eye,
  CalendarDays,
  ChevronsLeft,
  ChevronsRight,
  Paperclip,
  UserPlus,
  Upload,
} from "lucide-react";

import {
  adminFetchAllFSSContacts,
  adminCreateFSSContact,
  adminCheckFSSDuplicateName,
  adminTelecallFSSContact,
  adminUploadFSSAttachments,
  adminDeleteFSSAttachment,
  adminUpdateFSSContact,
  adminAssignFSSContact,
  adminFetchFSSContact,
  adminDeleteFSSContact,
  adminSummarizeFSSLeadComment,
  type IFullStackContact,
} from "@/utils/apis/adminFullStackContactApi";
import StaffMultiSelect from "@/components/admin/StaffMultiSelect";
import { adminFetchSystemStaff, type AssignedStaff } from "@/utils/apis/adminPlatformLeadsApi";
import LeadActivityModal from "@/components/admin/LeadActivityModal";
import ContactAttachmentsPanel from "@/components/admin/ContactAttachmentsPanel";
import ContactVoicesCell from "@/components/admin/ContactVoicesCell";
import type { ImportedCustomer, ImportedCustomerActivity } from "@/utils/apis/adminPlatformLeadsApi";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Popover, PopoverTrigger, PopoverContent } from "@/components/ui/popover";
import { isMissedFollowUp, getTodayString, formatTimeAgo } from "@/utils/helpers/followUp";
import NewStatusTag from "@/components/common/NewStatusTag";
import AssignLeadDialog from "@/components/admin/AssignLeadDialog";
import FSSBulkUploadModal from "@/components/admin/FSSBulkUploadModal";

const FSS_TODAY_FILTER_KEY = "fss.todayFilter";

const FSS_STATUS_OPTIONS = [
  "Pending",
  "Need Follow Up",
  "In Discussion",
  "Hold",
  "Completed",
  "Lost",
];

// Display names for statuses. The stored values stay the same (DB, filters, API).
const FSS_STATUS_LABELS: Record<string, string> = {
  "Need Follow Up": "Follow Up",
  "In Discussion": "Discussion",
};
const fssStatusLabel = (status?: string) => (status ? FSS_STATUS_LABELS[status] || status : "");

const FSS_SERVICES = [
  "Full Stack Web Development",
  "Mobile App Development",
  "Custom ERP / CRM",
  "UI/UX Design",
  "Cloud & DevOps",
  "Consultation",
  "Other",
];

// Scheduled dates are stored as UTC calendar dates (YYYY-MM-DD).
const ScheduledDateCell: React.FC<{ date?: string; missed: boolean }> = ({ date, missed }) => {
  if (!date) return <span className="text-gray-400 text-[11px]">—</span>;
  const key = date.slice(0, 10);
  const today = getTodayString();
  const tomorrow = new Date(Date.now() + 86400000).toISOString().split("T")[0];
  const label = new Date(`${key}T12:00:00Z`).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
  const tag =
    key === today
      ? null
      : key === tomorrow
        ? { text: "Tomorrow", cls: "bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/50 dark:text-indigo-300 dark:border-indigo-800" }
        : missed
          ? { text: "Overdue", cls: "bg-red-50 text-red-700 border-red-200 dark:bg-red-950/50 dark:text-red-300 dark:border-red-800" }
          : null;
  return (
    <div className="flex flex-col items-center gap-0.5">
      <span
        className={`inline-flex items-center justify-center gap-1 text-[11px] font-medium ${
          missed ? "text-red-600 dark:text-red-400" : "text-gray-700 dark:text-gray-300"
        }`}
      >
        <CalendarDays className="w-3 h-3" />
        {label}
      </span>
      {tag && (
        <span className={`self-center px-1.5 py-px rounded border text-[10px] font-semibold ${tag.cls}`}>
          {tag.text}
        </span>
      )}
    </div>
  );
};

const STATUS_ACTIVE_CLASS: Record<string, string> = {
  Pending: "bg-yellow-500 border-yellow-500 text-white",
  "Need Follow Up": "bg-orange-500 border-orange-500 text-white",
  "In Discussion": "bg-purple-600 border-purple-600 text-white",
  Hold: "bg-sky-600 border-sky-600 text-white",
  Completed: "bg-emerald-600 border-emerald-600 text-white",
  Lost: "bg-rose-600 border-rose-600 text-white",
};

const getStatusBadgeClass = (status: string) => {
  switch (status) {
    case "Pending":
      return "bg-yellow-50 text-yellow-700 dark:bg-yellow-950/40 dark:text-yellow-300 border-yellow-200 dark:border-yellow-900/50";
    case "Need Follow Up":
      return "bg-orange-50 text-orange-700 dark:bg-orange-950/40 dark:text-orange-300 border-orange-200 dark:border-orange-900/50";
    case "In Discussion":
      return "bg-purple-50 text-purple-700 dark:bg-purple-950/40 dark:text-purple-300 border-purple-200 dark:border-purple-900/50";
    case "Hold":
      return "bg-sky-50 text-sky-700 dark:bg-sky-950/40 dark:text-sky-300 border-sky-200 dark:border-sky-900/50";
    case "Quotation Sent":
      return "bg-cyan-50 text-cyan-700 dark:bg-cyan-950/40 dark:text-cyan-300 border-cyan-200 dark:border-cyan-900/50";
    case "Converted":
    case "Completed":
      return "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300 border-emerald-200 dark:border-emerald-900/50";
    case "Lost":
      return "bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300 border-rose-200 dark:border-rose-900/50";
    default:
      return "bg-gray-50 text-gray-700 dark:bg-gray-800 dark:text-gray-300 border-gray-200 dark:border-gray-700";
  }
};

// Imported leads store "Category | Address | Website | Rating" in projectDescription.
const parseLeadDetails = (text?: string) => {
  const result = { category: "", address: "", website: "", rating: "", notes: "" };
  if (!text) return result;
  const plain: string[] = [];
  text.split("|").map((s) => s.trim()).filter(Boolean).forEach((part) => {
    const m = part.match(/^(Category|Address|Website|Rating):\s*(.*)$/i);
    if (m) {
      result[m[1].toLowerCase() as "category" | "address" | "website" | "rating"] = m[2].trim();
    } else {
      plain.push(part);
    }
  });
  if (!result.category && !result.address && plain.length >= 2) {
    result.category = plain[0];
    result.address = plain[1];
    result.notes = plain.slice(2).join(" | ");
  } else if (plain.length) {
    result.notes = plain.join(" | ");
  }
  return result;
};

const truncateText = (text?: string, max = 30): string => {
  if (!text) return "";
  return text.length > max ? `${text.slice(0, max)}...` : text;
};

const getLatestComment = (contact?: IFullStackContact | null): string => {
  if (!contact) return "";
  if (contact.comment && contact.comment.trim()) {
    return contact.comment.trim();
  }
  if (contact.activityLog && contact.activityLog.length > 0) {
    const commentActivities = contact.activityLog
      .filter((a) => a.type === "comment" && a.to && a.to.trim())
      .sort((a, b) => new Date(b.at).getTime() - new Date(a.at).getTime());
    if (commentActivities.length > 0 && commentActivities[0].to) {
      return commentActivities[0].to.trim();
    }
  }
  return "";
};

interface FSSCommentCellProps {
  comment: string;
}

const FSSCommentCell: React.FC<FSSCommentCellProps> = ({ comment }) => {
  const [isOpen, setIsOpen] = useState(false);
  const trimmed = (comment || "").trim();

  if (!trimmed) {
    return <span className="text-gray-400 text-[11px]">—</span>;
  }

  const shortText = truncateText(trimmed, 60);

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          title={trimmed}
          className="group flex items-center justify-between gap-1.5 max-w-[380px] w-full text-left px-2 py-1 rounded-md bg-gray-50/70 dark:bg-gray-800/40 hover:bg-blue-50/90 dark:hover:bg-blue-950/40 border border-gray-200/80 hover:border-blue-300 dark:border-gray-800 dark:hover:border-blue-700 transition-all cursor-pointer focus:outline-none"
        >
          <span className="text-[11px] text-gray-700 dark:text-gray-300 truncate whitespace-nowrap group-hover:text-blue-700 dark:group-hover:text-blue-300 flex-1">
            {shortText}
          </span>
          <Eye className="w-3.5 h-3.5 text-blue-500 group-hover:text-blue-700 shrink-0 transition-colors ml-1" />
        </button>
      </PopoverTrigger>
      <PopoverContent
        align="start"
        side="bottom"
        sideOffset={6}
        className="w-80 sm:w-96 p-3 shadow-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-950 rounded-xl z-50 animate-in fade-in-0 zoom-in-95"
      >
        <div className="relative pt-1 pr-6 pb-1">
          <button
            type="button"
            onClick={() => setIsOpen(false)}
            className="absolute -top-1 -right-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 p-1 rounded-md hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors cursor-pointer"
            title="Close"
          >
            <X className="w-4 h-4" />
          </button>
          <div className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-1">
            Activity Notes / Comment
          </div>
          <div className="text-xs text-gray-800 dark:text-gray-200 leading-relaxed max-h-[260px] overflow-y-auto whitespace-pre-wrap break-words select-text">
            {trimmed}
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
};

/**
 * Who handed this lead to me: the latest assignment that added `myId` (it was not in the
 * previous list) made by someone other than me. Null when I was not added by a colleague.
 */
const getAssignedToMeBy = (
  contact: IFullStackContact,
  myId?: string,
  myNames: (string | undefined)[] = []
): { by: string; at: string } | null => {
  if (!myId) return null;
  const ids = (v?: string) => (v || "").split(",").map((x) => x.trim());
  const logs = (contact.activityLog || [])
    .filter((a) => a.type === "assignment")
    .sort((a, b) => new Date(b.at).getTime() - new Date(a.at).getTime());
  const added = logs.find((a) => ids(a.to).includes(myId) && !ids(a.from).includes(myId));
  if (!added?.by || myNames.includes(added.by)) return null;
  return { by: added.by, at: String(added.at) };
};

const FullStackSolutionsPage: React.FC = () => {
  const { user } = useSelector((state: RootState) => state.auth);
  const isTony =
    user?.role === "admin" &&
    (user?.email === "tony" ||
      user?.fullName === "Super Admin" ||
      (user as any)?.username === "tony" ||
      user?.email?.toLowerCase().includes("tony") ||
      (user as any)?.username?.toLowerCase().includes("tony") ||
      user?.email === "admin@gmail.com");
  const isStaff = user?.role === "staff";
  const queryClient = useQueryClient();
  // Lead a staff member is handing over to a colleague
  const [assignTarget, setAssignTarget] = useState<IFullStackContact | null>(null);

  // Filters & Search
  const [page, setPage] = useState<number>(1);
  const limit = 10;
  // How many page-number buttons are shown at once
  const PAGE_WINDOW = 20;
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [debouncedSearch, setDebouncedSearch] = useState<string>("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [assignedStaffFilter, setAssignedStaffFilter] = useState<string>("all");
  // "Today" filter is persisted so it survives a refresh until cleared.
  const [scheduledDateFilter, setScheduledDateFilter] = useState<string>(() => {
    try {
      return localStorage.getItem(FSS_TODAY_FILTER_KEY) === "1" ? getTodayString() : "any";
    } catch {
      return "any";
    }
  });
  const isTodayFilter = scheduledDateFilter === getTodayString();
  useEffect(() => {
    try {
      if (isTodayFilter) localStorage.setItem(FSS_TODAY_FILTER_KEY, "1");
      else localStorage.removeItem(FSS_TODAY_FILTER_KEY);
    } catch {
      // Storage unavailable; the filter just won't persist.
    }
  }, [isTodayFilter]);

  // Modals & Drawers
  const [isAddModalOpen, setIsAddModalOpen] = useState<boolean>(false);
  const [isBulkUploadOpen, setIsBulkUploadOpen] = useState<boolean>(false);
  const [isDrawerOpen, setIsDrawerOpen] = useState<boolean>(false);
  const [selectedContact, setSelectedContact] = useState<IFullStackContact | null>(null);

  // Form State for Add / Edit Contact
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    email: "",
    companyName: "",
    website: "",
    service: "Full Stack Web Development",
    state: "",
    city: "",
    budget: "",
    projectDescription: "",
    status: "Pending",
    comment: "",
    scheduledDate: getTodayString(),
    assignedTo: [] as string[],
  });

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchTerm.trim());
      setPage(1);
    }, 400);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  // Fetch Staff List (used to assign contacts; available to admins and staff)
  const { data: staffList = [] } = useQuery<AssignedStaff[]>({
    queryKey: ["adminStaffList"],
    queryFn: adminFetchSystemStaff,
  });

  // Fetch Contacts
  const {
    data: contactsResponse,
    isLoading,
  } = useQuery({
    queryKey: [
      "fss-contacts",
      page,
      limit,
      debouncedSearch,
      statusFilter,
      assignedStaffFilter,
      scheduledDateFilter,
    ],
    queryFn: () =>
      adminFetchAllFSSContacts({
        page,
        limit,
        search: debouncedSearch,
        status: statusFilter,
        assignedTo: assignedStaffFilter,
        scheduledDate: scheduledDateFilter,
        includeOverdue: true,
      }),
  });

  const contacts = contactsResponse?.contacts || [];
  const totalPages = contactsResponse?.totalPages || 1;
  const totalCount = contactsResponse?.total || 0;

  // Keep the last known status counts so the filter-button badges don't flash to 0 while refetching
  const [statusCounts, setStatusCounts] = useState<{ all: number; byStatus: Record<string, number> }>({
    all: 0,
    byStatus: {},
  });
  useEffect(() => {
    const stats = contactsResponse?.stats;
    if (!stats) return;
    setStatusCounts({ all: stats.total || 0, byStatus: stats.statusCounts || {} });
  }, [contactsResponse]);

  // Live duplicate check for the client name typed in the Add form (debounced)
  const [duplicateName, setDuplicateName] = useState<string | null>(null);
  useEffect(() => {
    const name = formData.companyName.trim();
    if (!isAddModalOpen || !name) {
      setDuplicateName(null);
      return;
    }
    let cancelled = false;
    const timer = setTimeout(async () => {
      try {
        const res = await adminCheckFSSDuplicateName(name);
        if (!cancelled) setDuplicateName(res.exists ? res.name || name : null);
      } catch {
        if (!cancelled) setDuplicateName(null);
      }
    }, 400);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [formData.companyName, isAddModalOpen]);

  // Mutations
  const createMutation = useMutation({
    mutationFn: adminCreateFSSContact,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["fss-contacts"] });
      queryClient.invalidateQueries({ queryKey: ["adminFSSPendingTodayCount"] });
      toast.success("Contact added successfully");
      // Show the newest contact at the top: clear filters and jump to page 1
      resetAllFilters();
      setIsAddModalOpen(false);
      resetForm();
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.message || "Failed to add contact");
    },
  });

  // Rename the client from the Update Lead popup. The company name doubles as the display
  // name for contacts created from the add form, so keep them in sync in that case.
  const handleRenameContact = async (newName: string) => {
    const contact = selectedContact;
    if (!contact) return;
    const data: Partial<IFullStackContact> = { name: newName };
    const company = (contact.companyName || "").trim();
    if (!company || company === contact.name.trim()) data.companyName = newName;
    try {
      const updated = await adminUpdateFSSContact(contact._id, data);
      setSelectedContact(updated);
      queryClient.invalidateQueries({ queryKey: ["fss-contacts"] });
      toast.success("Client name updated");
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Failed to update client name");
      throw err;
    }
  };

  const telecallMutation = useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: string;
      data: { status?: string; comment?: string; scheduledDate?: string; website?: string };
    }) => adminTelecallFSSContact(id, data),
    onSuccess: (updated) => {
      queryClient.invalidateQueries({ queryKey: ["fss-contacts"] });
      queryClient.invalidateQueries({ queryKey: ["adminFSSPendingTodayCount"] });
      toast.success("Lead updated successfully");
      setSelectedContact(updated);
      setIsDrawerOpen(false);
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.message || "Failed to update lead");
    },
  });

  const assignMutation = useMutation({
    mutationFn: ({ id, staffIds }: { id: string; staffIds: string[]; toName?: string }) =>
      adminAssignFSSContact(id, staffIds),
    onSuccess: (updated, vars) => {
      queryClient.invalidateQueries({ queryKey: ["fss-contacts"] });
      queryClient.invalidateQueries({ queryKey: ["adminFSSPendingTodayCount"] });
      setSelectedContact((prev) => (prev && prev._id === updated._id ? updated : prev));
      setAssignTarget(null);
      toast.success(vars.toName ? `${vars.toName} added to this lead` : "Staff assigned successfully");
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.message || "Failed to assign staff");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: adminDeleteFSSContact,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["fss-contacts"] });
      queryClient.invalidateQueries({ queryKey: ["adminFSSPendingTodayCount"] });
      toast.success("Contact deleted");
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.message || "Failed to delete contact");
    },
  });

  const resetForm = () => {
    setFormData({
      name: "",
      phone: "",
      email: "",
      companyName: "",
      website: "",
      service: "Full Stack Web Development",
      state: "",
      city: "",
      budget: "",
      projectDescription: "",
      status: "Pending",
      comment: "",
      scheduledDate: getTodayString(),
      assignedTo: [],
    });
  };

  const handleOpenAddModal = () => {
    resetForm();
    setIsAddModalOpen(true);
  };

  const handleOpenDrawer = (contact: IFullStackContact) => {
    setSelectedContact(contact);
    setIsDrawerOpen(true);
  };

  // Notifications link here with ?open=<contactId>: open that lead's popup, then drop the param.
  const [searchParams, setSearchParams] = useSearchParams();
  const openId = searchParams.get("open");
  useEffect(() => {
    if (!openId) return;
    let cancelled = false;
    adminFetchFSSContact(openId)
      .then((contact) => {
        if (!cancelled) handleOpenDrawer(contact);
      })
      .catch((err: any) => {
        if (!cancelled) toast.error(err?.response?.data?.message || "Could not open this lead");
      })
      .finally(() => {
        if (cancelled) return;
        const next = new URLSearchParams(searchParams);
        next.delete("open");
        setSearchParams(next, { replace: true });
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [openId]);

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.companyName.trim() || !formData.phone.trim()) {
      toast.error("Company name and contact number are required");
      return;
    }
    if (duplicateName) {
      toast.error(`"${duplicateName}" already exists. Duplicate client names are not allowed.`);
      return;
    }
    createMutation.mutate({ ...formData, name: formData.companyName.trim() } as any);
  };

  const handleModalUpdate = (payload: { status: string; comment: string; scheduledDate?: string; website?: string }) => {
    if (!selectedContact) return;
    telecallMutation.mutate({ id: selectedContact._id, data: payload });
  };

  const renderAttachments = () => {
    if (!selectedContact) return null;
    return (
      <ContactAttachmentsPanel
        contact={selectedContact}
        uploadFiles={adminUploadFSSAttachments}
        deleteAttachment={adminDeleteFSSAttachment}
        onChange={(updated) => {
          setSelectedContact(updated);
          queryClient.invalidateQueries({ queryKey: ["fss-contacts"] });
        }}
      />
    );
  };

  const handleDelete = (id: string, name: string) => {
    if (window.confirm(`Are you sure you want to delete contact "${name}"?`)) {
      deleteMutation.mutate(id);
    }
  };

  const resetAllFilters = () => {
    setSearchTerm("");
    setDebouncedSearch("");
    setStatusFilter("all");
    setAssignedStaffFilter("all");
    setScheduledDateFilter("any");
    setPage(1);
  };

  // Map an FSS contact to the shape expected by the shared Update Lead popup
  // Assignment log entries store one id or a comma-separated list of ids
  const staffNameById = (value?: string) => {
    if (!value) return value;
    return value
      .split(",")
      .map((part) => {
        const id = part.trim();
        const staff = staffList.find((s) => s._id === id);
        return staff ? staff.fullName || staff.username : id;
      })
      .join(", ");
  };

  const modalCustomer: ImportedCustomer | null = selectedContact
    ? {
        _id: selectedContact._id,
        name: selectedContact.name,
        email: selectedContact.email || "",
        phone: selectedContact.phone,
        state: selectedContact.state || "",
        designations: [],
        cvUrl: "",
        website: selectedContact.website || parseLeadDetails(selectedContact.projectDescription).website,
        source: "Full Stack Solutions",
        status: selectedContact.status,
        isNewLead: false,
        comment: getLatestComment(selectedContact),
        scheduledDate: selectedContact.scheduledDate,
        // The shared modal expects a single assignee, so show all assignees as one combined label
        assignedTo: selectedContact.assignedTo?.length
          ? {
              _id: selectedContact.assignedTo.map((s) => s._id).join(","),
              fullName: selectedContact.assignedTo.map((s) => s.fullName || s.username).join(", "),
              username: "",
              role: "",
            }
          : null,
        createdAt: selectedContact.createdAt,
        activityLog: (selectedContact.activityLog || []).map(
          (a): ImportedCustomerActivity => ({
            type: a.type,
            from: a.type === "assignment" ? staffNameById(a.from) : a.from,
            to: a.type === "assignment" ? staffNameById(a.to) : a.to,
            at: a.at,
          })
        ),
      }
    : null;

  const renderContactDetails = () => {
    const c = selectedContact;
    if (!c) return null;
    const lead = parseLeadDetails(c.projectDescription);
    const location = [lead.address, c.city, c.state].filter(Boolean).join(", ");
    const mapsUrl = location
      ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${c.name} ${location}`)}`
      : "";
    const field = (label: string, value?: React.ReactNode) => (
      <div>
        <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-0.5">{label}</p>
        <p className="text-sm text-gray-900 dark:text-gray-100 font-medium break-words">
          {value || <span className="text-gray-400 font-normal">N/A</span>}
        </p>
      </div>
    );
    return (
      <div className="space-y-5">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-4 bg-gray-50 dark:bg-gray-900 rounded-xl border border-gray-100 dark:border-gray-800">
          {field("Name", c.name)}
          {field("Company", c.companyName)}
          {field("Phone", c.phone)}
          {field("Email", c.email)}
          {field("Service", c.service)}
          {field("Budget", c.budget)}
          {field("Category", lead.category)}
          {field("Rating", lead.rating)}
          {field(
            "Website",
            (c.website || lead.website) ? (
              <a
                href={(c.website || lead.website).startsWith("http") ? (c.website || lead.website) : `https://${c.website || lead.website}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 dark:text-blue-400 hover:underline break-all"
              >
                {c.website || lead.website}
              </a>
            ) : undefined
          )}
        </div>
        <div className="p-4 bg-gray-50 dark:bg-gray-900 rounded-xl border border-gray-100 dark:border-gray-800">
          <div className="flex items-center justify-between mb-1">
            <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5" /> Company Location
            </p>
            {mapsUrl && (
              <a
                href={mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline"
              >
                View on Google Maps
              </a>
            )}
          </div>
          <p className="text-sm text-gray-900 dark:text-gray-100 font-medium break-words">
            {location || <span className="text-gray-400 font-normal">N/A</span>}
          </p>
        </div>
        {c.websiteAudit && (
          <div className="p-4 bg-purple-50/60 dark:bg-purple-950/20 rounded-xl border border-purple-100 dark:border-purple-900/40 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-purple-700 dark:text-purple-300 uppercase tracking-wide flex items-center gap-1.5">
                <Globe className="w-3.5 h-3.5" /> Website Analysis Report
              </span>
              {c.websiteAudit.auditedAt && (
                <span className="text-[10px] text-gray-400">
                  {new Date(c.websiteAudit.auditedAt).toLocaleDateString()}
                  {c.websiteAudit.auditedBy && ` • by ${c.websiteAudit.auditedBy}`}
                </span>
              )}
            </div>
            {c.websiteAudit.report && (
              <p className="text-xs text-gray-700 dark:text-gray-300 font-mono whitespace-pre-wrap p-2.5 rounded-lg bg-white/70 dark:bg-gray-900 border border-purple-100 dark:border-purple-900/30">
                {c.websiteAudit.report
                  .replace(/^#*\s*Website Audit Report.*$/gim, "")
                  .replace(/^#{1,6}\s*/gm, "")
                  .trim()}
              </p>
            )}
          </div>
        )}

        <div>
          <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-2">
            Description / Notes
          </p>
          <p className="text-sm text-gray-700 dark:text-gray-300 whitespace-pre-wrap break-words p-3 rounded-xl border border-gray-100 dark:border-gray-800 bg-gray-50/60 dark:bg-gray-900/40">
            {lead.notes || (!lead.category && !lead.address ? c.projectDescription : "") || "No description."}
          </p>
        </div>
      </div>
    );
  };

  return (    <div className="space-y-5 text-black dark:text-white pt-4 w-full pb-24">

      <div className="flex flex-col xl:flex-row items-stretch gap-3">
      {/* Search and Filters Bar */}
      <div className="bg-white dark:bg-gray-950 p-2.5 rounded-xl shadow-sm border border-gray-200 dark:border-gray-800 flex flex-wrap md:flex-nowrap items-stretch md:items-center gap-2 flex-1 min-w-0">
        {/* Search */}
        <div className="relative basis-full md:basis-auto min-w-[160px] md:flex-none md:w-48">
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            placeholder="Search name, phone, email, company, website, comments..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-8 py-2 text-xs rounded-lg border border-gray-200 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all placeholder:text-gray-400"
          />
          {searchTerm && (
            <button
              type="button"
              onClick={() => setSearchTerm("")}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 p-0.5"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Today quick filter */}
        <button
          type="button"
          onClick={() => {
            setScheduledDateFilter(isTodayFilter ? "any" : getTodayString());
            setPage(1);
          }}
          className={`flex-1 md:flex-none shrink-0 inline-flex items-center justify-center gap-1 px-2 py-1 text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${
            isTodayFilter
              ? "bg-indigo-600 border-green-500 text-white hover:bg-indigo-700"
              : "bg-white dark:bg-gray-900 border-green-500 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800"
          }`}
          title={isTodayFilter ? "Showing today's and overdue follow-ups — click to clear" : "Show today's and overdue follow-ups"}
        >
          Today
          {isTodayFilter && <X className="w-3 h-3" />}
        </button>


        {/* Filters */}
        <div className="contents md:flex md:flex-wrap md:items-center md:gap-2 md:flex-1 md:min-w-0">
          {/* Status Filter */}
          {["all", ...FSS_STATUS_OPTIONS].map((st) => {
            const active = statusFilter === st;
            const label = st === "all" ? "All" : fssStatusLabel(st);
            const count = st === "all" ? statusCounts.all : statusCounts.byStatus[st] || 0;
            return (
              <React.Fragment key={st}>
                {/* Mobile only: force a line break so row 1 = Today / Pending / Follow Up */}
                {st === "In Discussion" && <span className="basis-full h-0 md:hidden" aria-hidden="true" />}
              <button
                type="button"
                onClick={() => {
                  setStatusFilter(st);
                  setPage(1);
                }}
                title={`${label} (${count})`}
                className={`px-2 items-center justify-center gap-1 py-1 text-xs font-semibold rounded-lg border transition-all cursor-pointer whitespace-nowrap flex-1 md:flex-none ${
                  st === "all" || st === "Completed" ? "hidden md:inline-flex" : "inline-flex"
                } ${
                  st === "all"
                    ? active
                      ? "bg-indigo-600 border-indigo-600 text-white"
                      : "bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/40 dark:text-indigo-300 dark:border-indigo-900/50 hover:bg-indigo-100"
                    : active
                      ? `${STATUS_ACTIVE_CLASS[st] || "bg-gray-600 border-gray-600 text-white"} shadow-sm`
                      : `${getStatusBadgeClass(st)} hover:brightness-95`
                }`}
              >
                <span className="truncate">{label}</span>
                <span
                  className={`shrink-0 rounded-full px-1.5 text-[10px] leading-4 font-bold ${
                    active ? "bg-white/25" : "bg-black/5 dark:bg-white/10"
                  }`}
                >
                  {count}
                </span>
              </button>
              </React.Fragment>
            );
          })}

          {/* Reset Filters */}
          {(searchTerm || statusFilter !== "all" || assignedStaffFilter !== "all" || scheduledDateFilter !== "any") && (
            <button
              onClick={resetAllFilters}
              title="Reset all filters"
              className="p-1.5 rounded-lg border border-gray-200 dark:border-gray-800 hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-500 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Bulk Upload + Add New Contact (pinned to the right of the header bar) */}
        <div className="contents md:flex md:ml-auto md:items-center md:gap-2 md:shrink-0">
          <button
            onClick={() => setIsBulkUploadOpen(true)}
            title="Import contacts from an Excel or CSV file"
            className="hidden md:inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-emerald-500 bg-white hover:bg-emerald-50 text-emerald-700 text-xs font-semibold shadow-sm transition-colors dark:bg-gray-900 dark:text-emerald-400 dark:hover:bg-emerald-950/30"
          >
            <Upload className="w-4 h-4" />
            Bulk Upload
          </button>
          <button
            onClick={handleOpenAddModal}
            className="flex-1 md:flex-none inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-sm transition-colors"
          >
            <Plus className="w-4 h-4" />
            Add Contact
          </button>
        </div>
      </div>
      </div>

      {/* Contacts Table Card */}
      <div className="bg-white dark:bg-gray-950 rounded-xl shadow-sm border border-gray-200 dark:border-gray-800 overflow-hidden w-full">
        {/* Short pages are padded with blank rows (below) so the card never shrinks */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1200px] table-fixed text-left border-collapse">
            {/* Fixed column widths so columns don't resize with their content */}
            <colgroup>
              <col className="w-[15%]" />
              <col className="w-[12%]" />
              <col className="w-[9%]" />
              <col className="w-[10%]" />
              <col className="w-[11%]" />
              <col className="w-[17%]" />
              <col className="w-[12%]" />
              <col className="w-[14%]" />
            </colgroup>
            <thead>
              <tr className="border-b border-gray-200 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-900/50 text-[11px] font-semibold text-gray-500 uppercase tracking-wider">
                <th className="px-3 py-3 text-center">Client Name</th>
                <th className="px-3 py-3 text-center">Contact</th>
                <th className="px-3 py-3 text-center">Status</th>
                <th className="px-3 py-3 text-center">Scheduled</th>
                <th className="px-3 py-3 text-center">{isStaff ? "Colleague" : "Assigned Staff"}</th>
                <th className="px-3 py-3 text-center">Comments</th>
                <th className="px-3 py-3 text-center">Audio</th>
                <th className="px-3 py-3 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-800 text-xs">
              {isLoading ? (
                <tr>
                  <td colSpan={8} className="px-4 h-[384px] text-center text-gray-400">
                    Loading Full Stack Solutions contacts...
                  </td>
                </tr>
              ) : contacts.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 h-[384px] text-center">
                    <div className="flex flex-col items-center justify-center space-y-2">
                      <div className="w-10 h-10 rounded-full bg-indigo-50 dark:bg-indigo-950/40 text-indigo-500 flex items-center justify-center">
                        <Users className="w-5 h-5" />
                      </div>
                      <p className="font-semibold text-gray-800 dark:text-gray-200">No contacts found</p>
                      {(searchTerm || statusFilter !== "all") && (
                        <p className="text-gray-400 text-xs max-w-sm">
                          No contacts match your current filters. Try resetting them.
                        </p>
                      )}
                      <button
                        onClick={handleOpenAddModal}
                        className="mt-2 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-medium transition-colors"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        Add Contact
                      </button>
                    </div>
                  </td>
                </tr>
              ) : (
                contacts.map((contact) => {
                  const missed = isMissedFollowUp(contact.status, contact.scheduledDate);
                  const cleanPhone = contact.phone.replace(/[^0-9]/g, "");

                  return (
                    <tr
                      key={contact._id}
                      className="h-[48px] hover:bg-gray-50/60 dark:hover:bg-gray-900/40 transition-colors"
                    >
                      {/* Name & Company */}
                      <td className="px-4 py-1.5 text-left">
                        <div className="flex flex-col items-start">
                          <div className="font-semibold text-gray-900 dark:text-gray-100 flex items-center justify-start gap-1.5 min-w-0 w-full">
                            <span title={contact.name} className="truncate">{truncateText(contact.name)}</span>
                            <NewStatusTag lead={contact} />
                          </div>
                          {contact.companyName && contact.companyName.trim().toLowerCase() !== contact.name.trim().toLowerCase() ? (
                            <div className="text-[11px] text-gray-500 flex items-center justify-start gap-1 mt-0.5 max-w-full">
                              <Building className="w-3 h-3 text-gray-400 shrink-0" />
                              <span title={contact.companyName} className="truncate">{truncateText(contact.companyName)}</span>
                            </div>
                          ) : null}
                          {contact.state || contact.city ? (
                            <div className="text-[10px] text-gray-400 mt-0.5 truncate max-w-full">
                              {[contact.city, contact.state].filter(Boolean).join(", ")}
                            </div>
                          ) : null}
                        </div>
                      </td>

                      {/* Phone & Email */}
                      <td className="px-3 py-1.5 text-center">
                        <div className="flex flex-col items-center">
                          <div className="flex items-center justify-center gap-1.5 font-mono text-gray-800 dark:text-gray-200">
                            <span className="whitespace-nowrap">{contact.phone}</span>
                            {cleanPhone && (
                              <a
                                href={`https://wa.me/${cleanPhone}`}
                                target="_blank"
                                rel="noreferrer"
                                title="Chat on WhatsApp"
                                className="hidden md:inline-flex text-emerald-600 hover:text-emerald-700 dark:text-emerald-400"
                              >
                                <MessageCircle className="w-3.5 h-3.5" />
                              </a>
                            )}
                          </div>
                          {contact.email ? (
                            <a
                              href={`mailto:${contact.email}`}
                              className="text-[11px] text-blue-600 hover:underline dark:text-blue-400 block mt-0.5 truncate max-w-[180px]"
                            >
                              {contact.email}
                            </a>
                          ) : (
                            <span className="text-[11px] text-gray-400">No email</span>
                          )}
                        </div>
                      </td>

                      {/* Status */}
                      <td className="px-3 py-1.5 text-center">
                        <span
                          className={`inline-block px-2 py-0.5 rounded-full border text-[11px] font-medium ${getStatusBadgeClass(
                            contact.status
                          )}`}
                        >
                          {fssStatusLabel(contact.status)}
                        </span>
                      </td>

                      {/* Scheduled Date */}
                      <td className="px-3 py-1.5 text-center whitespace-nowrap">
                        <ScheduledDateCell date={contact.scheduledDate} missed={missed} />
                      </td>

                      {/* Admins pick assignees here; staff get an Assign button to hand the lead to a colleague */}
                      <td className="px-3 py-1.5 text-center">
                        <div className="flex justify-center">
                          {isStaff ? (
                            (() => {
                              // Leads a colleague handed to me get an amber button with their initial
                              const fromColleague = getAssignedToMeBy(contact, user?._id, [
                                user?.fullName,
                                (user as any)?.username,
                              ]);
                              const assignees = contact.assignedTo?.length
                                ? `Assigned to: ${contact.assignedTo.map((s) => s.fullName || s.username).join(", ")}`
                                : "Assign this lead to a colleague";
                              return (
                                <button
                                  type="button"
                                  onClick={() => setAssignTarget(contact)}
                                  title={
                                    fromColleague
                                      ? `${fromColleague.by} assigned this lead to you ${formatTimeAgo(new Date(fromColleague.at))}
${assignees}`
                                      : assignees
                                  }
                                  className={`inline-flex items-center whitespace-nowrap gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${
                                    fromColleague
                                      ? "bg-amber-50 text-amber-800 hover:bg-amber-100 border-amber-300 ring-1 ring-amber-400/40 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800 dark:hover:bg-amber-900/50"
                                      : "bg-indigo-50 text-indigo-700 hover:bg-indigo-100 border-indigo-200 dark:bg-indigo-950/40 dark:text-indigo-300 dark:border-indigo-800 dark:hover:bg-indigo-900/60"
                                  }`}
                                >
                                  {fromColleague ? (
                                    <span className="w-4 h-4 -ml-0.5 shrink-0 rounded-full bg-amber-500 text-white text-[9px] font-bold flex items-center justify-center uppercase">
                                      {fromColleague.by.charAt(0)}
                                    </span>
                                  ) : (
                                    <UserPlus className="w-3.5 h-3.5" />
                                  )}
                                  {fromColleague ? `From ${fromColleague.by.split(" ")[0]}` : "Assign Colleague"}
                                </button>
                              );
                            })()
                          ) : (
                            <StaffMultiSelect
                              staff={staffList}
                              value={(contact.assignedTo || []).map((s) => s._id)}
                              onChange={(staffIds) => assignMutation.mutate({ id: contact._id, staffIds })}
                            />
                          )}
                        </div>
                      </td>

                      {/* Comments */}
                      <td className="px-3 py-1.5 text-center">
                        <div className="flex justify-center">
                          <FSSCommentCell comment={getLatestComment(contact)} />
                        </div>
                      </td>

                      {/* Added Audio */}
                      <td className="px-3 py-1.5 text-left">
                        <div className="flex justify-start">
                          <ContactVoicesCell attachments={contact.attachments} />
                        </div>
                      </td>

                      {/* Actions */}
                      <td className="px-3 py-1.5 text-center">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            onClick={() => handleOpenDrawer(contact)}
                            title={missed ? `Follow-up date is in the past (${contact.scheduledDate?.split("T")[0]})` : "Update"}
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-blue-50 text-blue-700 hover:bg-blue-100 dark:bg-blue-950/40 dark:text-blue-400 dark:hover:bg-blue-900/60 border transition-colors cursor-pointer ${
                              missed
                                ? "border-red-300 dark:border-red-800 ring-1 ring-red-400/30"
                                : "border-blue-200 dark:border-blue-800"
                            }`}
                          >
                            Update
                            {missed && <AlertTriangle className="h-3.5 w-3.5 text-red-600 dark:text-red-400 shrink-0" />}
                          </button>
                          <button
                            onClick={() => handleDelete(contact._id, contact.name)}
                            title="Delete Contact"
                            aria-label={`Delete ${contact.name}`}
                            className="p-1.5 rounded-lg border border-rose-200 dark:border-rose-900/50 bg-rose-50/50 hover:bg-rose-100/70 dark:bg-rose-950/30 dark:hover:bg-rose-950/60 text-rose-600 dark:text-rose-400 transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
              {/* Blank rows keep the table a constant height (one full page = `limit` rows) */}
              {!isLoading &&
                contacts.length > 0 &&
                Array.from({ length: Math.max(0, limit - contacts.length) }, (_, i) => (
                  <tr key={`filler-${i}`} aria-hidden="true" className="h-[48px]">
                    <td colSpan={8} />
                  </tr>
                ))}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer (always shown so the card keeps a constant layout) */}
        {(
          <div className="px-3 pt-2 pb-3 border-t border-gray-200 dark:border-gray-800 flex flex-col items-center gap-1.5 text-xs text-gray-500">
            <div className="text-center">
              Showing{" "}
              <span className="font-semibold text-gray-700 dark:text-gray-300">
                {totalCount === 0 ? 0 : (page - 1) * limit + 1}
              </span>{" "}
              to{" "}
              <span className="font-semibold text-gray-700 dark:text-gray-300">
                {Math.min(page * limit, totalCount)}
              </span>{" "}
              of{" "}
              <span className="font-semibold text-gray-700 dark:text-gray-300">
                {totalCount}
              </span>{" "}
              contacts
            </div>
            <div className="flex flex-wrap items-center justify-center gap-1.5">
              <button
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - PAGE_WINDOW))}
                className="inline-flex items-center gap-1 h-8 px-2.5 rounded-md border border-gray-300 bg-white dark:bg-gray-900 dark:border-gray-800 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300 font-medium transition-colors cursor-pointer"
                title={`Previous ${PAGE_WINDOW} pages`}
              >
                <ChevronsLeft className="w-3.5 h-3.5" />
                <span>-{PAGE_WINDOW}</span>
              </button>
              <button
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="inline-flex items-center gap-1 h-8 px-2.5 rounded-md border border-gray-300 bg-white dark:bg-gray-900 dark:border-gray-800 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300 font-medium transition-colors cursor-pointer"
                title="Previous page"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                <span>Previous</span>
              </button>

              <div className="flex flex-wrap items-center justify-center gap-3">
                {(() => {
                  // Fixed blocks of page numbers: 1–20, 21–40, 41–60...
                  const start = Math.floor((page - 1) / PAGE_WINDOW) * PAGE_WINDOW + 1;
                  const end = Math.min(start + PAGE_WINDOW - 1, totalPages);
                  return Array.from({ length: end - start + 1 }, (_, i) => start + i).map((p) => (
                    <button
                      key={p}
                      onClick={() => setPage(p)}
                      className={`h-8 min-w-8 px-1.5 inline-flex items-center justify-center rounded-md border text-xs font-semibold tabular-nums transition-colors cursor-pointer ${
                        page === p
                          ? "bg-indigo-600 border-indigo-600 text-white shadow-xs"
                          : "bg-white dark:bg-gray-900 border-gray-300 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800"
                      }`}
                    >
                      {p}
                    </button>
                  ));
                })()}
              </div>

              <button
                disabled={page >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="inline-flex items-center gap-1 h-8 px-2.5 rounded-md border border-gray-300 bg-white dark:bg-gray-900 dark:border-gray-800 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300 font-medium transition-colors cursor-pointer"
                title="Next page"
              >
                <span>Next</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
              <button
                disabled={page >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + PAGE_WINDOW))}
                className="inline-flex items-center gap-1 h-8 px-2.5 rounded-md border border-gray-300 bg-white dark:bg-gray-900 dark:border-gray-800 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300 font-medium transition-colors cursor-pointer"
                title={`Next ${PAGE_WINDOW} pages`}
              >
                <span>+{PAGE_WINDOW}</span>
                <ChevronsRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* ======================================================== */}
      {/* ADD CONTACT MODAL                                         */}
      {/* ======================================================== */}
      <Dialog open={isAddModalOpen} onOpenChange={setIsAddModalOpen}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-base font-bold text-gray-900 dark:text-gray-100 flex items-center gap-2">
              <Plus className="w-4 h-4 text-indigo-600" />
              Add Full Stack Solutions Contact
            </DialogTitle>
          </DialogHeader>

          <form onSubmit={handleAddSubmit} className="space-y-3.5 pt-2 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Company Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  autoFocus
                  placeholder="e.g. Acme Technologies"
                  value={formData.companyName}
                  onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
                  className={`w-full px-3 py-1.5 rounded-lg border bg-white dark:bg-gray-900 text-xs focus:ring-1 ${
                    duplicateName
                      ? "border-red-400 focus:ring-red-500 dark:border-red-700"
                      : "border-gray-200 dark:border-gray-700 focus:ring-indigo-500"
                  }`}
                />
                {duplicateName && (
                  <p className="mt-1 flex items-start gap-1 text-[11px] font-medium text-red-600 dark:text-red-400">
                    <AlertTriangle className="h-3.5 w-3.5 shrink-0 mt-px" />
                    <span>
                      A client named &quot;{duplicateName}&quot; already exists. Duplicate names are not allowed.
                    </span>
                  </p>
                )}
              </div>

              <div>
                <label className="block font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Contact Number <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. +91 9876543210"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="w-full px-3 py-1.5 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-xs focus:ring-1 focus:ring-indigo-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Location
                </label>
                <input
                  type="text"
                  placeholder="e.g. Kochi, Kerala"
                  value={formData.city}
                  onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                  className="w-full px-3 py-1.5 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-xs focus:ring-1 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Website URL
                </label>
                <input
                  type="text"
                  placeholder="e.g. https://example.com"
                  value={formData.website}
                  onChange={(e) => setFormData({ ...formData, website: e.target.value })}
                  className="w-full px-3 py-1.5 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-xs focus:ring-1 focus:ring-indigo-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Email Address
                </label>
                <input
                  type="email"
                  placeholder="e.g. client@example.com"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full px-3 py-1.5 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-xs focus:ring-1 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Service Requirement
                </label>
                <select
                  value={formData.service}
                  onChange={(e) => setFormData({ ...formData, service: e.target.value })}
                  className="w-full px-3 py-1.5 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-xs focus:ring-1 focus:ring-indigo-500"
                >
                  {FSS_SERVICES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Initial Status
                </label>
                <select
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                  className="w-full px-3 py-1.5 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-xs focus:ring-1 focus:ring-indigo-500"
                >
                  {FSS_STATUS_OPTIONS.map((st) => (
                    <option key={st} value={st}>
                      {fssStatusLabel(st)}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Scheduled Follow-up Date
                </label>
                <input
                  type="date"
                  value={formData.scheduledDate}
                  onChange={(e) => setFormData({ ...formData, scheduledDate: e.target.value })}
                  className="w-full px-3 py-1.5 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-xs focus:ring-1 focus:ring-indigo-500"
                />
              </div>
            </div>

            <div>
              <label className="block font-medium text-gray-700 dark:text-gray-300 mb-1">
                Assign Staff
              </label>
              <StaffMultiSelect
                inline
                staff={staffList}
                value={formData.assignedTo}
                onChange={(ids) => setFormData({ ...formData, assignedTo: ids })}
              />
            </div>

            <DialogFooter className="pt-2">
              <button
                type="button"
                onClick={() => setIsAddModalOpen(false)}
                className="px-3 py-1.5 rounded-lg border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-100 text-xs font-medium"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={createMutation.isPending || !!duplicateName}
                className="px-4 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold disabled:opacity-50"
              >
                {createMutation.isPending ? "Adding..." : "Save Contact"}
              </button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Update Lead popup (shared with Contact List) */}
      <LeadActivityModal
        optionalScheduleStatuses={["Pending"]}
        onRenameCustomer={handleRenameContact}
        customer={modalCustomer}
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        onUpdate={handleModalUpdate}
        isSaving={telecallMutation.isPending}
        isAdmin={isTony}
        staffList={staffList}
        currentUserName={user?.fullName || user?.username || ""}
        showWebsite
        statusOptions={FSS_STATUS_OPTIONS}
        statusLabels={FSS_STATUS_LABELS}
        detailsLabel="Contact Info"
        renderDetails={renderContactDetails}
        reportLabel={`Attachments${selectedContact?.attachments?.length ? ` (${selectedContact.attachments.length})` : ""}`}
        reportIcon={<Paperclip className="w-3.5 h-3.5" />}
        renderReport={renderAttachments}
        onSummarizeComment={(content) => adminSummarizeFSSLeadComment(content)}
      />

      <FSSBulkUploadModal open={isBulkUploadOpen} onOpenChange={setIsBulkUploadOpen} />

      <AssignLeadDialog
        open={!!assignTarget}
        onOpenChange={(v) => !v && setAssignTarget(null)}
        leadName={assignTarget?.companyName || assignTarget?.name || ""}
        assignedIds={(assignTarget?.assignedTo || []).map((s) => s._id)}
        staff={staffList}
        currentUserId={user?._id}
        submitting={assignMutation.isPending}
        onSubmit={(staffIds, toName) => assignTarget && assignMutation.mutate({ id: assignTarget._id, staffIds, toName })}
      />    </div>
  );
};

export default FullStackSolutionsPage;
