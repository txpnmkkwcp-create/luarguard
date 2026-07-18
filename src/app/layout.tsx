import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/sonner";

const inter = Inter({
  variable: "--app-font-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "LuarGuard Dashboard",
  description:
    "LuarGuard — protect, monetize and manage your Lua scripts with HWID lock and Discord integration.",
  icons: {
    icon: "/luarguard-logo.png",
  },
  openGraph: {
    title: "LuarGuard Dashboard",
    description:
      "LuarGuard — protect, monetize and manage your Lua scripts with HWID lock and Discord integration.",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "LuarGuard Dashboard",
    description:
      "LuarGuard — protect, monetize and manage your Lua scripts with HWID lock and Discord integration.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <body className={`${inter.variable} antialiased bg-background text-foreground`}>
        {children}
        <Toaster theme="dark" position="top-right" richColors />
      </body>
    </html>
  );
}