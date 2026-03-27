import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "TubePulse — YouTube Channel Analytics",
  description: "Instantly see which YouTube videos are performing best. Analyze views, likes, trends.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="bg-gray-950">
      <body className="antialiased min-h-screen bg-gray-950 text-gray-100">
        {children}
      </body>
    </html>
  );
}
