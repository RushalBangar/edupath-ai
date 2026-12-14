import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "EduPathAI | Education & Career Intelligence Platform",
  description:
    "AI-Powered Education & Career Intelligence Platform featuring Admission Assistant, Smart Student Management, Performance Prediction, Resume Analyzer, Career Recommendation, Learning Path Generator, and Interview Prep.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased min-h-screen bg-slate-50 text-slate-900">
        {children}
      </body>
    </html>
  );
}
