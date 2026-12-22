import type { Metadata } from "next";
import { DashboardGuard } from "@/components/layout/dashboard-guard";

export const metadata: Metadata = { title: "Dashboard", description: "Manage your blood donation community." };

export default function Layout({ children }: { children: React.ReactNode }) {
  return <DashboardGuard>{children}</DashboardGuard>;
}
