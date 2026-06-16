import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "MemberMatch AI",
  description: "AI-powered membership benefit recommendations",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
