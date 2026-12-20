import React, { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { Outlet, useLocation } from "react-router-dom";
import { Menu } from "lucide-react";
import { useDispatch } from "react-redux";
import { checkUserStatus } from "@/utils/apis/authApi";
import { usePresenceHeartbeat } from "@/hooks/usePresenceHeartbeat";
import Sidebar from "@/components/navigations/Sidebar";
import { type AppDispatch, type RootState } from "@/store/store";
import DashboardHeader from "@/components/navigations/DashboardHeader";
import NotificationBell from "@/components/common/NotificationBell";
import type { DashboardLayoutProps } from "@/types/componentTypes/dashboardLayoutTypes";

const DashboardLayout: React.FC<DashboardLayoutProps> = ({
  showMobileScreenWarning,
  routes,
  showHeader = true,
}) => {
  const dispatch = useDispatch<AppDispatch>();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const location = useLocation();
  const { user, isAuthenticated } = useSelector(
    (state: RootState) => state.auth,
  );

  usePresenceHeartbeat(
    isAuthenticated && (user?.role === "admin" || user?.role === "staff"),
  );

  useEffect(() => {
    if (isAuthenticated) {
      dispatch(checkUserStatus());
    }
  }, [dispatch, isAuthenticated]);

  useEffect(() => {
    if (showMobileScreenWarning) {
      // Scale down UI for admin side by reducing the root font size
      document.documentElement.style.fontSize = "14px";
    } else {
      document.documentElement.style.fontSize = "16px";
    }
    return () => {
      document.documentElement.style.fontSize = "16px";
    };
  }, [showMobileScreenWarning]);

  // Close the mobile drawer whenever the route changes
  useEffect(() => {
    setMobileNavOpen(false);
  }, [location.pathname]);

  // Lock background scroll while the drawer is open
  useEffect(() => {
    if (!mobileNavOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [mobileNavOpen]);

  const showPresence = user?.role === "admin" || user?.role === "staff";

  return (
    <div className="h-dvh bg-white text-sm text-[#00838f] flex">
      {mobileNavOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 md:hidden"
          onClick={() => setMobileNavOpen(false)}
          aria-hidden="true"
        />
      )}
      <Sidebar
        routes={routes}
        mobileOpen={mobileNavOpen}
        onCloseMobile={() => setMobileNavOpen(false)}
      />
      <div className="flex-1 flex flex-col min-w-0">
        {showHeader ? (
          <div className="shrink-0">
            <DashboardHeader
              user={user}
              onMenuClick={() => setMobileNavOpen(true)}
            />
          </div>
        ) : (
          <div className="md:hidden shrink-0 flex items-center justify-between gap-2 px-3 py-2 border-b-2 border-[#b2ebf2] bg-white shadow-sm">
            <div className="flex items-center gap-2 min-w-0">
              <button
                type="button"
                aria-label="Open menu"
                className="p-1.5 rounded-md text-[#00838f] hover:bg-[#e0f7fa]"
                onClick={() => setMobileNavOpen(true)}
              >
                <Menu className="size-6" />
              </button>
              <span className="font-bold text-[#00b5cc] truncate capitalize">
                {user?.fullName || user?.email || "Dashboard"}
              </span>
            </div>
            {showPresence && <NotificationBell />}
          </div>
        )}

        <div
          className={`flex-1 overflow-y-auto overflow-x-hidden px-1 pb-2 md:px-2.5 md:pb-3 bg-[#f0fbfc] ${!showHeader ? "pt-2 md:pt-3" : "pt-1 md:pt-2"}`}
        >
          <Outlet />
        </div>
      </div>
    </div>
  );
};

export default DashboardLayout;
