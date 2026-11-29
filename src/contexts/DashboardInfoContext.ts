import { createContext, useContext } from "react";

/** Information about the dashboard being displayed, for widgets that need it. */
export interface DashboardInfo {
  name: string;
}

const DashboardInfoContext = createContext<DashboardInfo | null>(null);

export const DashboardInfoProvider = DashboardInfoContext.Provider;

export function useDashboardInfo(): DashboardInfo | null {
  return useContext(DashboardInfoContext);
}
