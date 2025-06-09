"use client";

import { Button } from "@/components/ui/button";
import { User, LogIn, UserPlus, Film, Calendar, Gift } from "lucide-react";
import Link from "next/link";
import { useAuthStore } from "@/stores/authStore";
import { useState } from "react";
import LoginModal from "@/components/auth/login-modal";
import SignupModal from "@/components/auth/signup-modal";

export default function Header() {
  const { user, logout } = useAuthStore();
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [showSignupModal, setShowSignupModal] = useState(false);
  
  const isLoggedIn = !!user;
  return (
    <header className="bg-background shadow-sm border-b border-border">
      <div className="container mx-auto px-4">
        {/* 상단 바 */}
        <div className="flex items-center justify-between h-16">
          {/* 로고 */}
          <div className="flex items-center space-x-8">
            <Link href="/" className="text-2xl font-bold text-primary">
              CINEMA
            </Link>
          </div>

          {/* 로그인/회원 메뉴 */}
          <div className="flex items-center space-x-2 md:space-x-4">
            {isLoggedIn ? (
              <>
                <Button variant="ghost" size="sm" onClick={logout}>
                  로그아웃
                </Button>
                <Link href="/mypage">
                  <Button variant="ghost" size="sm">
                    <User className="w-4 h-4 mr-2" />
                    마이페이지 ({user?.customerName || user?.customerInputId})
                  </Button>
                </Link>
              </>
            ) : (
              <>
                <Button variant="ghost" size="sm" onClick={() => setShowLoginModal(true)}>
                  <LogIn className="w-4 h-4 mr-2" />
                  로그인
                </Button>
                <Button variant="ghost" size="sm" onClick={() => setShowSignupModal(true)}>
                  <UserPlus className="w-4 h-4 mr-2" />
                  회원가입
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
            className="flex items-center space-x-2 text-gray-700 hover:text-primary"
          >
            <Calendar className="w-4 h-4" />
            <span>예매</span>
          </Link>
          <Link
            href="/benefits"
            className="flex items-center space-x-2 text-gray-700 hover:text-primary"
          >
            <Gift className="w-4 h-4" />
            <span>혜택</span>
          </Link>
        </nav>
      </div>

      {/* 로그인 모달 */}
      {showLoginModal && (
        <LoginModal
          onClose={() => setShowLoginModal(false)}
          onSignupClick={() => {
            setShowLoginModal(false);
            setShowSignupModal(true);
          }}
        />
      )}

      {/* 회원가입 모달 */}
      {showSignupModal && (
        <SignupModal
          onClose={() => setShowSignupModal(false)}
          onLoginClick={() => {
            setShowSignupModal(false);
            setShowLoginModal(true);
          }}
        />
      )}
    </header>
  );
}
