"use client";

import "@/styles/globals.css";
import Header from "@/components/layout/header";
import { usePathname } from "next/navigation";

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const isAdminPage = pathname?.startsWith('/admin');

  return (
    <html lang="ko">
      <head>
        <title>CINEMA - 영화 예매 서비스</title>
        <meta name="description" content="최고의 영화 예매 서비스" />
      </head>
      <body className="bg-gray-50 text-foreground antialiased">
        {!isAdminPage && <Header />}
        <main className="min-h-screen">
          {children}
        </main>
      </body>
    </html>
  );
}
