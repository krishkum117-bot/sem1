import type { Metadata } from "next";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { StudyProvider } from "@/components/StudyProvider";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap",
});

export const metadata: Metadata = {
  title: "STUDY OS — AI Semester Examination Companion",
  description:
    "Your complete semester preparation workspace for English, Physics, and EEE.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${jakarta.variable} dark`}>
      <body className="min-h-screen bg-[#050505] text-white antialiased selection:bg-[#8B5CF6]/30 selection:text-white">
        <StudyProvider>{children}</StudyProvider>
      </body>
    </html>
  );
}
