import type { Route } from "../commonTypes";

export interface SidebarProps {
  routes: Route[];
  mobileOpen?: boolean;
  onCloseMobile?: () => void;
}
