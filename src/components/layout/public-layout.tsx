import { ReactNode } from "react";
import { Footer } from "./footer";
import { Navbar } from "./navbar";

export function PublicLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-canvas">
      <Navbar />
      <div className="flex-1">{children}</div>
      <Footer />
    </div>
  );
}
