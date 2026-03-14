import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Hestia'26 Admin Portal",
  description: "Admin dashboard and API backend for Hestia college tech fest events.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-slate-100 text-slate-900 antialiased">
        {children}
      </body>
    </html>
  );
}
