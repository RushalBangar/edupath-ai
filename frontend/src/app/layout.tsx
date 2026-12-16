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
      <head>
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@600;700&family=Inter:wght@400;500;600&family=IBM+Plex+Mono:wght@500&display=swap"
        />
      </head>
      <body className="antialiased min-h-screen bg-[#F7FAFE] text-[#181C1F]">
        {children}
      </body>
    </html>
  );
}
