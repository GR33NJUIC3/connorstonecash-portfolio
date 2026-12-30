
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Connor Stonecash",
  description: "Aviation, technology, and projects.",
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
