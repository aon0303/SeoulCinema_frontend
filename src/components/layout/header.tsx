"use client";

import { Button } from "@/components/ui/button";
import {
  User,
  LogIn,
  UserPlus,
  Film,
  Calendar,
  Gift,
  Shield,
} from "lucide-react";
import Link from "next/link";
import { useAuthStore } from "@/stores/authStore";
import { useState, useEffect } from "react";
import LoginModal from "@/components/auth/login-modal";
import SignupModal from "@/components/auth/signup-modal";
import GuestBookingModal from "@/components/auth/guest-booking-modal";
import GuestBookingCheckModal from "@/components/auth/guest-booking-check-modal";
import { usePathname } from "next/navigation";

export default function Header() {
  const { user, logout, checkAuthStatus } = useAuthStore();
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [showSignupModal, setShowSignupModal] = useState(false);
  const [showGuestBookingModal, setShowGuestBookingModal] = useState(false);
  const [showGuestBookingCheckModal, setShowGuestBookingCheckModal] =
    useState(false);
  const [isClient, setIsClient] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    // 클라이언트에서만 실행되도록 설정
    setIsClient(true);

    // 컴포넌트 마운트 시 최초 1회 실행
    checkAuthStatus();

    // 탭 전환 등 focus가 돌아왔을 때 상태를 다시 확인
    const handleFocus = () => checkAuthStatus();
    window.addEventListener("focus", handleFocus);

    // cleanup 함수
    return () => {
      window.removeEventListener("focus", handleFocus);
    };
  }, [checkAuthStatus]);

  const isLoggedIn = !!user;
  const isAdmin = user?.authority === "ADMIN";

  const handleLogout = () => {
    logout();
  };

  // 클라이언트에서만 렌더링되고, admin 페이지인 경우 헤더 숨김
  if (!isClient || pathname.startsWith("/admin")) return null;

  return (
    <header className="bg-background shadow-sm border-b border-border">
      <div className="container mx-auto px-4">
        {/* 상단 바 */}
        <div className="flex items-center justify-between h-16">
          {/* 로고 */}
          <div className="flex items-center space-x-8">
            <Link href="/" className="text-2xl font-bold text-red-600">
              CINEMA
            </Link>
          </div>

          {/* 로그인/회원 메뉴 */}
          <div className="flex items-center space-x-4">
            {isLoggedIn ? (
              <div className="flex items-center space-x-4">
                <span className="text-sm">
                  {isAdmin ? (
                    <span className="flex items-center space-x-1 text-red-600 font-medium">
                      <Shield className="w-4 h-4" />
                      <span>관리자</span>
                    </span>
                  ) : (
                    `${user.customerName}님`
                  )}
                </span>

                {isAdmin && (
                  <Link href="/admin">
                    <Button variant="outline" size="sm">
                      <Shield className="w-4 h-4 mr-2" />
                      관리자 페이지
                    </Button>
                  </Link>
                )}

                {!isAdmin && (
                  <Link href="/mypage">
                    <Button variant="outline" size="sm">
                      <User className="w-4 h-4 mr-2" />
                      마이페이지
                    </Button>
                  </Link>
                )}

                <Button variant="outline" size="sm" onClick={handleLogout}>
                  <LogIn className="w-4 h-4 mr-2" />
                  로그아웃
                </Button>
              </div>
            ) : (
              <div className="flex items-center space-x-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowLoginModal(true)}
                >
                  <LogIn className="w-4 h-4 mr-2" />
                  로그인
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowSignupModal(true)}
                >
                  <UserPlus className="w-4 h-4 mr-2" />
                  회원가입
                </Button>
              </div>
            )}
          </div>
        </div>

        {/* 네비게이션 */}
        <nav className="border-t border-border">
          <div className="flex items-center justify-between py-4">
            <div className="flex items-center space-x-8">
              <Link
                href="/"
                className="text-sm font-medium hover:text-red-600 transition-colors"
              >
                <Film className="w-4 h-4 inline mr-1" />
                영화
              </Link>
              <Link
                href="/booking"
                className="text-sm font-medium hover:text-red-600 transition-colors"
              >
                <Calendar className="w-4 h-4 inline mr-1" />
                예매
              </Link>
              <Link
                href="/benefits"
                className="text-sm font-medium hover:text-red-600 transition-colors"
              >
                <Gift className="w-4 h-4 inline mr-1" />
                혜택
              </Link>
            </div>
          </div>
        </nav>
      </div>

      {/* 모달들 */}
      {showLoginModal && (
        <LoginModal
          onClose={() => setShowLoginModal(false)}
          onLogin={() => {}}
          onSignupClick={() => {
            setShowLoginModal(false);
            setShowSignupModal(true);
          }}
          onGuestBookingClick={() => {
            setShowLoginModal(false);
            setShowGuestBookingModal(true);
          }}
          onGuestBookingCheckClick={() => {
            setShowLoginModal(false);
            setShowGuestBookingCheckModal(true);
          }}
        />
      )}

      {showSignupModal && (
        <SignupModal
          onClose={() => setShowSignupModal(false)}
          onSignup={() => {}}
          onLoginClick={() => {
            setShowSignupModal(false);
            setShowLoginModal(true);
          }}
        />
      )}
      {showGuestBookingModal && (
        <GuestBookingModal
          onClose={() => setShowGuestBookingModal(false)}
          onGuestBooking={() => {
            console.log("비회원 예매");
            setShowGuestBookingModal(false);
          }}
          onLoginClick={() => {
            setShowGuestBookingModal(false);
            setShowLoginModal(true);
          }}
          onGuestBookingCheckClick={() => {
            setShowGuestBookingModal(false);
            setShowGuestBookingCheckModal(true);
          }}
        />
      )}
      {showGuestBookingCheckModal && (
        <GuestBookingCheckModal
          onClose={() => setShowGuestBookingCheckModal(false)}
          onGuestBookingCheck={() => {
            console.log("비회원 예매 확인 완료");
            // setShowGuestBookingCheckModal(false);
          }}
          onLoginClick={() => {
            setShowGuestBookingCheckModal(false);
            setShowLoginModal(true);
          }}
          onGuestBookingClick={() => {
            setShowGuestBookingCheckModal(false);
            setShowGuestBookingModal(true);
          }}
        />
      )}
    </header>
  );
}
