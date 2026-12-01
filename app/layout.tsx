import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/layout/navbar/Navbar";
import Footer from "@/components/layout/Footer";
import { PortfolioViewTracker } from "@/components/analytics/PortfolioViewTracker";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Portfolio - Zuhal",
  description: "Fullstack Developer",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-background text-white antialiased md:max-w-[1600px] mx-auto">
        <PortfolioViewTracker />
        <Navbar />
        <main className="flex-1 overflow-x-hidden overflow-y-hidden">
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}
