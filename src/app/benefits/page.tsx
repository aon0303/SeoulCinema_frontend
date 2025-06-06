"use client";

import Header from "@/components/header";

export default function BenefitsPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <main className="container mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold mb-4">혜택 페이지</h1>
        <p className="text-muted-foreground">
          이곳에서 포인트, 쿠폰 등의 혜택 정보를 확인할 수 있습니다.
        </p>
      </main>
    </div>
  );
}
