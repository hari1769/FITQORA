import type { Metadata } from "next";
import "@/styles/globals.css";
import { FloatingAssistant } from "@/components/assistant/FloatingAssistant";
import { SessionProvider } from "@/context/SessionContext";

export const metadata: Metadata = {
  title: "FITQORA — Transform Your Fitness",
  description:
    "FITQORA personalised fitness platform — Stronger You, Happier You.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-[#080B16] text-[#FFF5E8] antialiased">
        <SessionProvider>
          {children}
          <FloatingAssistant />
        </SessionProvider>
      </body>
    </html>
  );
}
