import type { Metadata } from "next";
import "./globals.css";
import { AppProvider } from "@/components/providers";
import { ChatbotWidget } from "@/components/layout/chatbot-widget";

export const metadata: Metadata = {
  title: "BloodBondhu — Give blood. Give hope.",
  description: "A community blood donation platform connecting donors with those in need.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link href="https://fonts.googleapis.com/css2?family=DM+Serif+Display:ital@0;1&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
      </head>
      <body>
        <AppProvider>
          {children}
          <ChatbotWidget />
        </AppProvider>
      </body>
    </html>
  );
}
