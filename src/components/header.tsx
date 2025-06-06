"use client";

import { Button } from "@/components/ui/button";
import { User, LogIn, UserPlus, Film, Calendar, Gift } from "lucide-react";
import Link from "next/link";

interface HeaderProps {
  isLoggedIn: boolean;
  onLoginClick: () => void;
  onSignupClick: () => void;
  onLogout: () => void;
}

export default function Header({
  isLoggedIn,
  onLoginClick,
  onSignupClick,
  onLogout,
}: HeaderProps) {
  return (
    <header className="bg-background shadow-sm border-b border-border">
      <div className="container mx-auto px-4">
        {/* 상단 바 */}
        <div className="flex items-center justify-between h-16">
          {/* 로고 */}
          <Link href="/" className="text-2xl font-bold text-primary">
            CINEMA
          </Link>

          {/* 로그인/회원 메뉴 */}
          <div className="flex items-center space-x-2 md:space-x-4">
            {isLoggedIn ? (
              <>
                <Button variant="ghost" size="sm">
                  <User className="w-4 h-4 mr-2" />
                  마이페이지
                </Button>
                <Button variant="ghost" size="sm">
                  고객센터
                </Button>
                <Button variant="ghost" size="sm" onClick={onLogout}>
                  로그아웃
                </Button>
              </>
            ) : (
              <>
                <Button variant="ghost" size="sm" onClick={onLoginClick}>
                  <LogIn className="w-4 h-4 mr-2" />
                  로그인
                </Button>
                <Button variant="ghost" size="sm" onClick={onSignupClick}>
                  <UserPlus className="w-4 h-4 mr-2" />
                  회원가입
                </Button>
                <Button variant="ghost" size="sm">
                  <User className="w-4 h-4 mr-2" />
                  마이페이지
                </Button>
              </>
            )}
          </div>
        </div>

        {/* 하단 네비게이션 */}
        <nav className="flex items-center space-x-8 py-3 border-t border-border text-sm font-medium">
          <Link
            href="/"
            className="flex items-center space-x-2 text-foreground hover:text-primary transition-colors"
          >
            <Film className="w-4 h-4" />
            <span>영화</span>
          </Link>
          <Link
            href="/booking"
            className="flex items-center space-x-2 text-gray-700 hover:text-red-600"
          >
            <Calendar className="w-4 h-4" />
            <span>예매</span>
          </Link>
          <Link
            href="/benefits"
            className="flex items-center space-x-2 text-gray-700 hover:text-red-600"
          >
            <Gift className="w-4 h-4" />
            <span>혜택</span>
          </Link>
        </nav>
      </div>
    </header>
  );
}
