import {
  Users,
  Briefcase,
  LogOut,
  Clock,
  PanelLeft,
  HandCoins,
  Star,
  CalendarCheck,
  LayoutGrid,
  LayoutDashboard,
  Building,
  MessageCircle,
  Notebook,
  Settings,
  User,
  Mail,
  FileText,
  Ticket,
  Plane,
  BriefcaseBusiness,
  CreditCard,
  UserCog,
  PhoneCall,
  Receipt,
  ClipboardList,
  Crown,
  Layers,
  Smartphone,
  ListTodo,
  CheckSquare,
  StickyNote,
  X,
} from "lucide-react";
import React from "react";
import { SingleTab } from "./SingleTab";
import { NavLink } from "react-router-dom";
import { IconBrandWhatsapp } from "@tabler/icons-react";
import useAuthHook from "@/hooks/useAuthHook";
import { usePresenceStatus, useTodaySessionTime } from "@/hooks/usePresenceHeartbeat";
import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "@/store/store";
import type { SidebarProps } from "@/types/componentTypes/sidebarTypes";
import { toggleAdminSidebar } from "@/store/slices/appSlice";

import { useQuery } from "@tanstack/react-query";
import { adminFetchAllEnquiries } from "@/utils/apis/adminEnquiryApi";
import { adminFetchAllWhatsappEnquiries } from "@/utils/apis/adminWhatsappEnquiryApi";
import { adminFetchAllPlatformLeads } from "@/utils/apis/adminPlatformLeadsApi";
import { adminFetchAllBills } from "@/utils/apis/adminBillApi";
import { adminFetchDailyDutiesPendingCount } from "@/utils/apis/adminDailyDutyApi";
import { adminFetchAllFSSContacts } from "@/utils/apis/adminFullStackContactApi";
import NotificationBell from "@/components/common/NotificationBell";

const formatDuration = (ms: number): string => {
  const totalSec = Math.floor(ms / 1000);
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const sec = totalSec % 60;
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${pad(h)}:${pad(m)}:${pad(sec)}`;
};

const Sidebar: React.FC<SidebarProps> = ({ routes, mobileOpen = false, onCloseMobile }) => {
  const { handleLogout } = useAuthHook();
  const dispatch = useDispatch<AppDispatch>();
  const { sidebarOpen } = useSelector((state: RootState) => state.app);
  const { user } = useSelector((state: RootState) => state.auth);
  const isPresenceOnline = usePresenceStatus();
  const todaySessionMs = useTodaySessionTime();
  const showPresence = user?.role === "admin" || user?.role === "staff";

  const { data: todayFollowUpsCount = 0 } = useQuery({
    queryKey: ["adminMixedFollowUpsTodayCount"],
    queryFn: async () => {
      try {
        const [webRes, waRes] = await Promise.all([
          adminFetchAllEnquiries({ 
            pagination: { page: 1, limit: 1000, status: "need_follow_up" } 
          }),
          adminFetchAllWhatsappEnquiries({ 
            pagination: { page: 1, limit: 1000, status: "need_follow_up" } 
          })
        ]);
        const webData = webRes?.data || [];
        const waData = waRes?.data || [];
        const merged = [...webData, ...waData];
        
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        
        return merged.filter((item: any) => {
          if (!item.reminder) return false;
          const reminderDate = new Date(item.reminder);
          reminderDate.setHours(0, 0, 0, 0);
          return reminderDate.getTime() === today.getTime();
        }).length;
      } catch (e) {
        return 0;
      }
    },
    refetchInterval: 60000, // Refresh every minute
  });

  const todayDateString = new Date().toISOString().split("T")[0];

  const { data: pendingContactsCount = 0 } = useQuery({
    queryKey: ["adminPendingContactsCount", todayDateString],
    queryFn: async () => {
      try {
        const res = await adminFetchAllPlatformLeads({
          pagination: { page: 1, limit: 1, scheduledDate: todayDateString, today: todayDateString },
        });
        return res?.stats?.pending || 0;
      } catch (e) {
        return 0;
      }
    },
    refetchInterval: 60000,
  });

  const { data: fssPendingTodayCount = 0 } = useQuery({
    queryKey: ["adminFSSPendingTodayCount", todayDateString],
    queryFn: async () => {
      try {
        const res = await adminFetchAllFSSContacts({
          page: 1,
          limit: 1,
          scheduledDate: todayDateString,
          includeOverdue: true,
        });
        return (res?.stats?.pending || 0) + (res?.stats?.needFollowUp || 0);
      } catch (e) {
        return 0;
      }
    },
    refetchInterval: 60000,
  });

  const { data: pendingReviewsCount = 0 } = useQuery({
    queryKey: ["adminBills", "pendingReviewsCount"],
    queryFn: async () => {
      try {
        const res = await adminFetchAllBills({
          pagination: { page: 1, limit: 1000 },
        });
        const bills = res?.data || [];
        return bills.filter((b: any) => b.googleReviewStatus !== "reviewed").length;
      } catch (e) {
        return 0;
      }
    },
    refetchInterval: 60000,
  });

  const { data: dailyDutyCounts = { pendingCount: 0, stuckCount: 0 } } = useQuery({
    queryKey: ["dailyDutyPendingCount", user?._id],
    queryFn: adminFetchDailyDutiesPendingCount,
    refetchInterval: 30000,
  });

  const dailyDutiesPendingCount = dailyDutyCounts.pendingCount;
  const stuckDutiesCount = dailyDutyCounts.stuckCount;

  const iconMap: Record<string, React.ReactNode> = {
    overview: <LayoutDashboard />,
    users: <Users />,
    companies: <Building />,
    jobs: <Briefcase />,
    packages: <LayoutGrid />,
    applications: <CalendarCheck />,
    enquiries: <Mail />,
    "whatsapp-enquiries": <IconBrandWhatsapp />,
    payments: <HandCoins />,
    "leads-accounts": <UserCog />,
    reviews: <Star />,
    reports: <Notebook />,
    logout: <LogOut />,
    chat: <MessageCircle />,
    settings: <Settings />,
    profile: <User />,
    "visa-status": <FileText />,
    "ticket-status": <Ticket />,
    "tour-package-status": <Plane />,
    "job-hunting-package-status": <BriefcaseBusiness />,
    "follow-ups": <PhoneCall />,
    bills: <Receipt />,
    "bills-&-payments": <Receipt />,
    "payments-&-review": <Receipt />,
    "payments-&-google-review": <Receipt />,
    "payments-google-review": <Receipt />,
    "payment-google-review": <Receipt />,
    "expenses-and-costs": <CreditCard />,
    logs: <ClipboardList />,
    "platform-leads": <Users />,
    "contact-list": <PhoneCall />,
    "staff-dashboard": <LayoutDashboard className="text-cyan-600" />,
    "super-overview": <Crown className="text-amber-500" />,
    "daily-duties": <ListTodo className="text-teal-600" />,
    "full-stack-solutions": <Layers className="text-indigo-500" />,
    "share-my-apps": <Smartphone className="text-emerald-500" />,
    "todo-list": <CheckSquare className="text-emerald-600" />,
    notes: <StickyNote className="text-yellow-500" />,
  };

  const isTony =
    user?.role === "admin" &&
    (user?.email === "tony" ||
      user?.fullName === "Super Admin" ||
      (user as any)?.username === "tony");

  const getIcon = (name: string, path?: string): React.ReactNode => {
    if (path && iconMap[path]) return iconMap[path];
    const normalizedName = normalizeRouteName(name);
    if (iconMap[normalizedName]) return iconMap[normalizedName];
    if (path === "bills" || normalizedName.includes("payment") || normalizedName.includes("bill") || normalizedName.includes("google")) {
      return <Receipt />;
    }
    return undefined;
  };

  const normalizeRouteName = (name: string): string => {
    return name.toLowerCase().replace(/ /g, "-");
  };

  return (
    <div
      className={`fixed inset-y-0 left-0 z-50 w-72 max-w-[85vw] md:static md:z-auto md:max-w-none md:translate-x-0 bg-white text-slate-700 border-r border-[#b2ebf2] shadow-sm overflow-y-auto no-scrollbar transition-transform duration-300 flex flex-col ${
        mobileOpen ? "translate-x-0" : "-translate-x-full"
      }`}
    >
      {onCloseMobile && (
        <button
          type="button"
          aria-label="Close menu"
          className="md:hidden absolute top-3 right-3 z-10 p-1.5 rounded-md text-slate-500 hover:bg-[#e0f7fa]"
          onClick={onCloseMobile}
        >
          <X className="size-5" />
        </button>
      )}
      <div className="p-4 flex-1">
        <ul className="space-y-3">
          <li className="px-3 pb-3 pt-2 pr-10 md:pr-3 flex items-center justify-between gap-2">
            <span className="text-2xl font-bold tracking-tight block truncate capitalize min-w-0" style={{ color: "#00b5cc" }} title={user?.fullName || user?.email || "Dashboard"}>
              {user?.fullName || user?.email || "Dashboard"}
            </span>
            <span className="shrink-0 flex items-center gap-1">
              {showPresence && <NotificationBell />}
            </span>
          </li>
          
          {routes.filter((r) => {
            // Super overview is strictly exclusive to Tony (Super Admin)
            if (r.path === "super-overview") {
              return isTony;
            }
            // Hide standard overview from Super Admin since he has Super Overview
            if (r.path === "overview" && isTony) {
              return false;
            }
            // Personal dashboard is only for staff accounts
            if (r.path === "staff-dashboard") {
              return user?.role === "staff";
            }
            // Personal to-do list & notes are available to every admin & staff account
            if (r.path === "todo-list" || r.path === "notes") {
              return user?.role === "admin" || user?.role === "staff";
            }
            // Daily Duties link is hidden from the sidebar
            if (r.path === "daily-duties") return false;
            if (isTony) return true;
            if (user?.permissions?.includes("all")) return true;
            if (user?.permissions && user.permissions.length > 0) {
              return user.permissions.includes(r.path);
            }
            if (user?.role === "admin") return true;
            return false;
          }).map((route) => {
            const normalizedName = normalizeRouteName(route.name);
            const isBills =
              normalizedName === "payments-&-review" ||
              normalizedName === "payments-&-google-review" ||
              normalizedName === "bills-&-payments" ||
              route.path === "bills";
            const isDailyDuties = route.path === "daily-duties" || normalizedName === "daily-duties";
            const isContactList = route.path === "telecaller-leads" || normalizedName === "contact-list";
            const isFSS = route.path === "full-stack-solutions" || normalizedName === "full-stack-solutions";

            const badge =
              normalizedName === "follow-ups"
                ? todayFollowUpsCount
                : isContactList
                ? pendingContactsCount
                : isFSS
                ? fssPendingTodayCount
                : isBills
                ? pendingReviewsCount
                : isDailyDuties
                ? dailyDutiesPendingCount > 0
                  ? dailyDutiesPendingCount
                  : stuckDutiesCount > 0
                  ? stuckDutiesCount
                  : undefined
                : undefined;
            const badgeColor =
              isBills
                ? "bg-amber-500"
                : isContactList
                ? "bg-orange-500"
                : isFSS
                ? "bg-red-500"
                : isDailyDuties
                ? stuckDutiesCount > 0
                  ? "bg-rose-500 animate-pulse"
                  : "bg-orange-500"
                : "bg-red-500";

            return (
              <NavLink
                key={route.path}
                to={route.path}
                className={({ isActive }) =>
                  `block rounded-lg transition-all duration-200 ${
                    isActive
                      ? "bg-[#e0f7fa] text-[#00838f] font-semibold border-l-4 border-[#00b5cc]"
                      : "text-slate-500 hover:bg-[#f0fbfc] hover:text-[#00b5cc]"
                  }`
                }
              >
                <SingleTab
                  icon={getIcon(route.name, route.path)}
                  text={route.name}
                  sidebarOpen={true}
                  badge={badge}
                  badgeColor={badgeColor}
                />
              </NavLink>
            );
          })}
        </ul>
      </div>

      <ul className="p-4 border-t border-[#b2ebf2] flex items-center gap-2">
        <SingleTab
          icon={<LogOut />}
          text="Logout"
          onClick={handleLogout}
          sidebarOpen={true}
          className="flex-1 min-w-0"
        />

        {showPresence && todaySessionMs !== null && (
          <li className="list-none shrink-0">
            <span
              className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-xs font-semibold tabular-nums bg-[#e0f7fa] text-[#00838f] border border-[#b2ebf2] dark:bg-cyan-950/50 dark:text-cyan-300 dark:border-cyan-800"
              title="Total logged-in time today"
            >
              <Clock className="w-3.5 h-3.5" />
              {formatDuration(todaySessionMs)}
            </span>
          </li>
        )}

        {showPresence && (
          <li className="list-none shrink-0 flex items-center px-1">
            <span
              role="status"
              aria-label={isPresenceOnline ? "Online" : "Offline"}
              title={isPresenceOnline ? "You are online" : "Connecting... / offline"}
              className={`block w-2.5 h-2.5 rounded-full ${
                isPresenceOnline ? "bg-emerald-500 animate-pulse ring-4 ring-emerald-500/20" : "bg-gray-400"
              }`}
            />
          </li>
        )}
      </ul>
    </div>
  );
};

export default Sidebar;
