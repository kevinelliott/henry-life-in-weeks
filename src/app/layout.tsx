import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Life in Weeks | Your Entire Life Visualized",
  description: "See your life as weeks. Every week you've lived, every week ahead. A beautiful memento mori.",
  openGraph: {
    title: "Life in Weeks",
    description: "Your entire life, visualized in weeks. Memento mori meets beautiful design.",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Life in Weeks",
    description: "Your entire life, visualized in weeks. Every week matters.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
