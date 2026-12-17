import { ReactNode } from "react";
import { DemoStrip } from "./demo-strip";
import { Footer } from "./footer";
import { Navbar } from "./navbar";

export function PublicLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-canvas">
      <DemoStrip />
      <Navbar />
      <div className="flex-1">{children}</div>
      <Footer />
    </div>
  );
}
