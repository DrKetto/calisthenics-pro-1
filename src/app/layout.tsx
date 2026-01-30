import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Calisthenics PRO - Training Management",
  description: "Training management for coaches and athletes",
  icons: {
    icon: "/favicon.ico",
    apple: "/apple-icon.png",
  },
};

export const viewport = {
  themeColor: "#14b8a6",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="h-full">
      <body className="min-h-screen antialiased">
        {children}
      </body>
    </html>
  );
}