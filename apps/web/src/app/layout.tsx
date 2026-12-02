
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "شاهدانه | سامانه مدیریت کسب‌وکار",
  description: "سامانه مدیریت کسب‌وکار آجیل و خشکبار شاهدانه",
  applicationName: "شاهدانه",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fa" dir="rtl">
      <body>{children}</body>
    </html>
  );
}
