"use client";

import type React from "react";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { X } from "lucide-react";
import { useAuthStore } from "@/stores/authStore";
import { AuthRequest } from "@/types/member/auth";

interface LoginModalProps {
  onClose: () => void;
  onLogin: (email: string, password: string) => void;
  onSignupClick: () => void;
  onGuestBookingClick: () => void;
  onGuestBookingCheckClick: () => void;
}

export default function LoginModal({
  onClose,
  onLogin,
  onSignupClick,
  onGuestBookingClick,
  onGuestBookingCheckClick,
}: LoginModalProps) {
  const router = useRouter();
  const [formData, setFormData] = useState<AuthRequest>({
    customerInputId: "",
    customerPw: "",
  });
  const [localError, setLocalError] = useState("");

  const { login, isLoading, error, clearError } = useAuthStore();

  const handleInputChange = (field: keyof AuthRequest, value: string) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));

    // 입력 시 에러 클리어
    if (localError) setLocalError("");
    if (error) clearError();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.customerInputId || !formData.customerPw) {
      setLocalError("아이디와 비밀번호를 모두 입력해주세요.");
      return;
    }

    try {
      const result = await login(formData);
      
      // 로그인 성공 시 모달 닫기
      setFormData({ customerInputId: "", customerPw: "" });
      onLogin(formData.customerInputId, formData.customerPw)
      onClose();
      
      // 관리자인 경우 관리자 페이지로 리다이렉트
      if (result.isAdmin) {
        console.log('Admin login successful, redirecting to admin page...');
        router.push('/admin');
      } else {
        // 일반 사용자인 경우는 현재 페이지에 머물기
        console.log('User login successful');
      }
      
    } catch (error) {
      // 에러는 스토어에서 처리됨
      console.error("Login failed:", error);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-md rounded-lg bg-background shadow-xl">
        {/* 헤더 */}
        <div className="flex items-center justify-between border-b border-border p-6">
          <h2 className="text-xl font-semibold text-foreground">로그인</h2>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <X className="w-4 h-4" />
          </Button>
        </div>

        {/* 폼 */}
        <form onSubmit={handleSubmit} className="space-y-4 p-6">
          <div>
            <Label htmlFor="customerInputId">아이디</Label>
            <Input
              id="customerInputId"
              type="text"
              value={formData.customerInputId}
              onChange={(e) =>
                handleInputChange("customerInputId", e.target.value)
              }
              placeholder="아이디를 입력하세요"
              autoComplete="username"
              required
              disabled={isLoading}
            />
          </div>

          <div>
            <Label htmlFor="customerPw">비밀번호</Label>
            <Input
              id="customerPw"
              type="password"
              value={formData.customerPw}
              onChange={(e) => handleInputChange("customerPw", e.target.value)}
              placeholder="비밀번호를 입력하세요"
              autoComplete="current-password"
              required
              disabled={isLoading}
            />
          </div>

          {(localError || error) && (
            <p className="text-sm text-destructive">{localError || error}</p>
          )}

          <Button
            type="submit"
            className="w-full"
            disabled={
              !formData.customerInputId || !formData.customerPw || isLoading
            }
          >
            {isLoading ? "로그인 중..." : "로그인"}
          </Button>

          <div className="space-y-1">
            <p className="text-center text-sm text-muted-foreground ">
              아직 회원이 아니신가요?{" "}
              <Button
                variant="link"
                size="sm"
                type="button"
                onClick={() => {
                  console.log("회원가입");
                  onSignupClick();
                }}
                className="text-primary"
              >
                회원가입
              </Button>
            </p>
            <p className="text-center text-sm text-muted-foreground">
              비회원으로 예매하시겠습니까?{" "}
              <Button
                variant="link"
                size="sm"
                type="button"
                onClick={() => {
                  console.log("비회원 예매1");
                  onGuestBookingClick();
                }}
                className="text-primary"
              >
                비회원 예매
              </Button>
            </p>
            <p className="text-center text-sm text-muted-foreground">
              비회원 예매를 확인하시겠습니까?{" "}
              <Button
                variant="link"
                size="sm"
                type="button"
                onClick={onGuestBookingCheckClick}
                className="text-primary"
              >
                비회원 예매확인
              </Button>
            </p>
          </div>
        </form>
      </div>
    </div>
  );
}
