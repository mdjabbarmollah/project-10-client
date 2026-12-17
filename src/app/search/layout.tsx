import type { Metadata } from "next";

export const metadata: Metadata = { title: "Find a donor", description: "Search donors by blood group, district and upazila." };

export default function Layout({ children }: { children: React.ReactNode }) { return children; }
