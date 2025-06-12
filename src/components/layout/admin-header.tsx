"use client"

import { Button } from "@/components/ui/button"
import { Shield, LogOut, Home } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useAuthStore } from "@/stores/authStore"
import { removeAdminToken } from "@/lib/api/auth"

export default function AdminHeader() {
  const router = useRouter();
  const { logout } = useAuthStore();

  const handleLogout = () => {
    removeAdminToken(); // 관리자 토큰 제거
    logout(); // 전체 로그아웃
    router.push('/'); // 메인 페이지로 리다이렉트
  };

  return (
    <header className="bg-gray-900 text-white shadow-lg">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* 로고 */}
          <div className="flex items-center space-x-4">
            <Shield className="w-8 h-8 text-red-500" />
            <div>
              <h1 className="text-xl font-bold">CINEMA 관리자</h1>
              <p className="text-xs text-gray-400">Administrator Dashboard</p>
            </div>
          </div>

          {/* 네비게이션 */}
          <nav className="hidden md:flex items-center space-x-6">
            <Link href="/admin" className="hover:text-red-400 transition-colors">
              대시보드
            </Link>
            <Link href="/admin/movies" className="hover:text-red-400 transition-colors">
              영화 관리
            </Link>
            <Link href="/admin/actors" className="hover:text-red-400 transition-colors">
              배우 관리
            </Link>
            <Link href="/admin/genres" className="hover:text-red-400 transition-colors">
              장르 관리
            </Link>
            <Link href="/admin/theaters" className="hover:text-red-400 transition-colors">
              상영관 관리
            </Link>
            <Link href="/admin/schedules" className="hover:text-red-400 transition-colors">
              상영일정
            </Link>
            <Link href="/admin/coupons" className="hover:text-red-400 transition-colors">
              쿠폰 관리
            </Link>
            <Link href="/admin/users" className="hover:text-red-400 transition-colors">
              회원 관리
            </Link>
          </nav>

          {/* 우측 메뉴 */}
          <div className="flex items-center space-x-4">
            <Link href="/">
              <Button variant="ghost" size="sm" className="text-white hover:text-red-400">
                <Home className="w-4 h-4 mr-2" />
                사용자 페이지
              </Button>
            </Link>
            <Button variant="ghost" size="sm" onClick={handleLogout} className="text-white hover:text-red-400">
              <LogOut className="w-4 h-4 mr-2" />
              로그아웃
            </Button>
          </div>
        </div>
      </div>
    </header>
  )
}
