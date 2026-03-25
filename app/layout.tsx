import type { Metadata } from "next";
import { Geist } from "next/font/google";
import "./globals.css";
import Sidebar from "@/components/Sidebar";

const geist = Geist({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "JGC Pastor Dashboard — 242Go",
  description: "Jesus Generation Leadership Pipeline — Pastor Command Center",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={geist.className} style={{ background: "#080808", color: "#fff", margin: 0, padding: 0 }}>
        <div style={{ display: "flex", minHeight: "100vh" }}>
          <Sidebar />
          <main style={{ flex: 1, overflowY: "auto", padding: "32px 28px", minWidth: 0 }}>
            {children}
          </main>
        </div>
      </body>
    </html>
  );
}
