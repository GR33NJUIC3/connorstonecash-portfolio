
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://connorstonecash.com"),
  title: {
    default: "Connor Stonecash | Louisville, Kentucky",
    template: "%s | Connor Stonecash",
  },
  description:
    "The personal website of Connor Stonecash in Louisville, Kentucky. Explore his background in software engineering, aviation, technology, and personal projects.",
  keywords: [
    "Connor Stonecash",
    "Connor Stonecash Louisville KY",
    "Connor Stonecash KFC",
    "Connor Stonecash Yum Brands",
    "Louisville software engineer",
    "Connor Stonecash aviation",
  ],
  alternates: {
    canonical: "https://connorstonecash.com",
  },
  openGraph: {
    title: "Connor Stonecash | Louisville, Kentucky",
    description:
      "Explore the professional background, aviation interests, technology, and projects of Connor Stonecash.",
    url: "https://connorstonecash.com",
    siteName: "Connor Stonecash",
    type: "website",
  },
  robots: {
    index: true,
    follow: true,
  },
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
