import React, { useEffect, useRef, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { Bell, UserPlus } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  fetchNotifications,
  markAllNotificationsRead,
  markNotificationRead,
  type AppNotification,
} from "@/utils/apis/notificationApi";
import { formatTimeAgo } from "@/utils/helpers/followUp";

const ADMIN_BASE = "/ss-hr-admin";

/**
 * Bell with unread count for admin/staff. Polls for new notifications and pops a toast
 * for each one that arrives while the app is open.
 */
const NotificationBell: React.FC = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  // Notifications that were unread when the panel opened stay highlighted until it closes.
  const [highlightIds, setHighlightIds] = useState<Set<string>>(new Set());
  // Ids already seen in this session; null until the first load (which never toasts).
  const seenIds = useRef<Set<string> | null>(null);

  const { data } = useQuery({
    queryKey: ["notifications"],
    queryFn: fetchNotifications,
    refetchInterval: 20000,
    refetchIntervalInBackground: true,
  });
  const notifications = data?.notifications || [];
  const unreadCount = data?.unreadCount || 0;

  const refresh = () => queryClient.invalidateQueries({ queryKey: ["notifications"] });

  const openNotification = async (n: AppNotification) => {
    setOpen(false);
    if (!n.read) {
      await markNotificationRead(n._id).catch(() => undefined);
      refresh();
    }
    if (n.link) navigate(`${ADMIN_BASE}/${n.link}`);
  };

  // Opening the bell counts as reading everything: the count clears straight away.
  const handleOpenChange = (next: boolean) => {
    setOpen(next);
    if (!next) return;
    const unread = notifications.filter((n) => !n.read);
    setHighlightIds(new Set(unread.map((n) => n._id)));
    if (unread.length === 0) return;
    queryClient.setQueryData(["notifications"], (prev: typeof data) =>
      prev ? { unreadCount: 0, notifications: prev.notifications.map((n) => ({ ...n, read: true })) } : prev
    );
    markAllNotificationsRead()
      .catch(() => undefined)
      .finally(refresh);
  };

  useEffect(() => {
    if (!data) return;
    if (seenIds.current === null) {
      seenIds.current = new Set(notifications.map((n) => n._id));
      return;
    }
    const fresh = notifications.filter((n) => !n.read && !seenIds.current!.has(n._id));
    fresh.forEach((n) => {
      seenIds.current!.add(n._id);
      toast.info(
        <p className="text-xs font-semibold">{n.title}</p>,
        { onClick: () => openNotification(n), autoClose: 8000 }
      );
    });
    if (fresh.length) {
      // New lead may be on the current list
      queryClient.invalidateQueries({ queryKey: ["fss-contacts"] });
      queryClient.invalidateQueries({ queryKey: ["adminFSSPendingTodayCount"] });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data]);

  return (
    <Popover open={open} onOpenChange={handleOpenChange}>
      <PopoverTrigger asChild>
        <button
          type="button"
          aria-label={unreadCount ? `${unreadCount} unread notifications` : "Notifications"}
          className="relative shrink-0 p-1.5 rounded-full text-[#00b5cc] hover:bg-[#e0f7fa] hover:text-[#00838f] transition-colors cursor-pointer"
        >
          <Bell className="w-5 h-5" />
          {unreadCount > 0 && (
            <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-1 rounded-full bg-red-500 text-white text-[10px] font-bold leading-4 text-center">
              {unreadCount > 9 ? "9+" : unreadCount}
            </span>
          )}
        </button>
      </PopoverTrigger>
      <PopoverContent align="start" side="bottom" className="w-80 p-0 overflow-hidden">
        <div className="flex items-center justify-between px-3 py-2 border-b border-gray-100 dark:border-gray-800">
          <span className="text-sm font-semibold text-gray-800 dark:text-gray-100">Notifications</span>
        </div>
        <div className="max-h-96 overflow-y-auto">
          {notifications.length === 0 ? (
            <p className="px-3 py-8 text-center text-xs text-gray-400">No notifications yet.</p>
          ) : (
            notifications.map((n) => {
              const isNew = !n.read || highlightIds.has(n._id);
              return (
              <button
                key={n._id}
                type="button"
                onClick={() => openNotification(n)}
                className={`w-full flex gap-2.5 px-3 py-2.5 text-left border-b border-gray-50 dark:border-gray-800 last:border-0 hover:bg-gray-50 dark:hover:bg-gray-800/60 transition-colors cursor-pointer ${
                  isNew ? "bg-indigo-50/60 dark:bg-indigo-950/30" : ""
                }`}
              >
                <span className="mt-0.5 shrink-0 w-7 h-7 rounded-full bg-indigo-100 text-indigo-600 dark:bg-indigo-900/50 dark:text-indigo-300 flex items-center justify-center">
                  <UserPlus className="w-3.5 h-3.5" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className={`block text-xs leading-snug ${isNew ? "font-semibold text-gray-900 dark:text-gray-100" : "text-gray-700 dark:text-gray-300"}`}>
                    {n.title}
                  </span>
                  <span className="block text-[10px] text-gray-400 mt-0.5">{formatTimeAgo(new Date(n.createdAt))}</span>
                </span>
                {isNew && <span className="mt-1.5 shrink-0 w-2 h-2 rounded-full bg-indigo-500" />}
              </button>
              );
            })
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
};

export default NotificationBell;
