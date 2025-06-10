"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { isAdmin, getAdminToken } from "@/lib/api/auth";
import { Loader2 } from "lucide-react";

interface AdminAuthGuardProps {
  children: React.ReactNode;
}

export default function AdminAuthGuard({ children }: AdminAuthGuardProps) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthorized, setIsAuthorized] = useState(false);

  useEffect(() => {
    const checkAdminAuth = () => {
      const adminToken = getAdminToken();
      const hasAdminAccess = isAdmin();
      
      console.log('Admin auth check:', { adminToken: !!adminToken, hasAdminAccess });
      
      if (!adminToken || !hasAdminAccess) {
        console.log('Admin access denied, redirecting to login...');
        router.push('/?login=admin');
        return;
      }
      
      setIsAuthorized(true);
      setIsLoading(false);
    };

    checkAdminAuth();
  }, [router]);

  // 로딩 중일 때 표시
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">권한을 확인하는 중...</p>
        </div>
      </div>
    );
  }

  // 권한이 있을 때만 자식 컴포넌트 렌더링
  if (isAuthorized) {
    return <>{children}</>;
  }

  // 권한이 없으면 빈 화면 (리다이렉트 중)
  return null;
} 