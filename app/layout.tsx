import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Henry — Charge for what you create. Keep 95%.",
  description: "The simplest way to offer paid memberships and gate your content. Just 5% platform fee.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased font-sans">
        {children}
      </body>
    </html>
  );
}
