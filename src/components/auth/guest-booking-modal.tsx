"use client";

import type React from "react";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { X } from "lucide-react";
import { guestSignup } from "@/lib/api/auth";
import { GuestSignupRequest } from "@/types/member/auth";
import { Movie } from "@/types/movie/Movie";

interface GuestBookingModalProps {
  movie: Movie;
  onClose: () => void;
  onGuestBooking: (guestData: any) => void;
  onLoginClick: () => void;
  onGuestBookingCheckClick: () => void;
}

export default function GuestBookingModal({
  movie,
  onClose,
  onGuestBooking,
  onLoginClick,
  onGuestBookingCheckClick,
}: GuestBookingModalProps) {
  const [formData, setFormData] = useState({
    customerName: "",
    birthDate: "",
    phone: "",
    customerPw: "",
    confirmPassword: "",
  });
  const [agreed, setAgreed] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(false);

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: "" }));
    }
  };

  // 전화번호 포맷팅 함수
  const formatPhoneNumber = (value: string) => {
    const phoneNumber = value.replace(/[^0-9]/g, "");
    let formattedPhone = phoneNumber;

    if (phoneNumber.length > 3 && phoneNumber.length <= 7) {
      formattedPhone = `${phoneNumber.slice(0, 3)}-${phoneNumber.slice(3)}`;
    } else if (phoneNumber.length > 7) {
      formattedPhone = `${phoneNumber.slice(0, 3)}-${phoneNumber.slice(
        3,
        7
      )}-${phoneNumber.slice(7, 11)}`;
    }

    return formattedPhone;
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!agreed) {
      newErrors.agreement = "개인정보 수집 및 이용에 동의해주세요.";
    }

    if (!formData.customerName) {
      newErrors.customerName = "이름을 입력해주세요.";
    } else if (formData.customerName.length < 2) {
      newErrors.customerName = "이름은 2자 이상이어야 합니다.";
    }

    if (!formData.birthDate) {
      newErrors.birthDate = "생년월일을 입력해주세요.";
    } else if (
      formData.birthDate.length !== 8 ||
      !/^\d{8}$/.test(formData.birthDate)
    ) {
      newErrors.birthDate =
        "생년월일은 8자리 숫자로 입력해주세요. (예: 19900101)";
    }

    if (!formData.phone) {
      newErrors.phone = "휴대폰 번호를 입력해주세요.";
    } else if (!/^\d{3}-\d{4}-\d{4}$/.test(formData.phone)) {
      newErrors.phone = "올바른 휴대폰 번호 형식이 아닙니다. (010-0000-0000)";
    }

    if (!formData.customerPw) {
      newErrors.customerPw = "비밀번호를 입력해주세요.";
    } else if (
      formData.customerPw.length < 4 ||
      formData.customerPw.length > 6
    ) {
      newErrors.customerPw = "비밀번호는 4-6자리 숫자여야 합니다.";
    } else if (!/^\d+$/.test(formData.customerPw)) {
      newErrors.customerPw = "비밀번호는 숫자만 입력 가능합니다.";
    }

    if (!formData.confirmPassword) {
      newErrors.confirmPassword = "비밀번호 확인을 입력해주세요.";
    } else if (formData.customerPw !== formData.confirmPassword) {
      newErrors.confirmPassword = "비밀번호가 일치하지 않습니다.";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) return;

    setIsLoading(true);

    try {
      // 백엔드 비회원 가입 API 호출
      const guestData: GuestSignupRequest = {
        customerName: formData.customerName,
        birthDate: `${formData.birthDate.slice(
          0,
          4
        )}-${formData.birthDate.slice(4, 6)}-${formData.birthDate.slice(6, 8)}`,
        phone: formData.phone,
        customerPw: formData.customerPw,
      };

      const response = await guestSignup(guestData);

      // 여기서 onGuestBooking 호출!
      onGuestBooking(guestData);
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "비회원 등록에 실패했습니다.";
      setErrors({ submit: errorMessage });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg w-full max-w-md max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-xl font-bold">비회원 예매</h2>
          <Button variant="ghost" size="sm" onClick={onClose}>
            <X className="w-4 h-4" />
          </Button>
        </div>

        <div className="p-6">
          <div className="mb-6 p-4 bg-gray-50 rounded-lg">
            <h3 className="font-medium mb-2">예매 영화</h3>
            <div className="flex items-center space-x-3">
              <img
                src={movie.imageUrl || "/placeholder.svg"}
                alt={movie.movieName}
                className="w-12 h-16 object-cover rounded"
              />
              <div>
                <div className="font-medium">{movie.movieName}</div>
                <div className="text-sm text-gray-500">
                  {movie.viewRating} • {movie.runningTime}분
                </div>
              </div>
            </div>
          </div>
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* 이름 */}
            <div>
              <Label htmlFor="customerName">이름 *</Label>
              <Input
                id="customerName"
                type="text"
                value={formData.customerName}
                onChange={(e) =>
                  handleInputChange("customerName", e.target.value)
                }
                placeholder="이름을 입력하세요"
                disabled={isLoading}
              />
              {errors.customerName && (
                <div className="text-red-500 text-sm mt-1">
                  {errors.customerName}
                </div>
              )}
            </div>

            {/* 생년월일 */}
            <div>
              <Label htmlFor="birthDate">법정생년월일 *</Label>
              <Input
                id="birthDate"
                type="text"
                value={formData.birthDate}
                onChange={(e) =>
                  handleInputChange(
                    "birthDate",
                    e.target.value.replace(/\D/g, "").slice(0, 8)
                  )
                }
                placeholder="19900101 (8자리 숫자)"
                maxLength={8}
                disabled={isLoading}
              />
              {errors.birthDate && (
                <div className="text-red-500 text-sm mt-1">
                  {errors.birthDate}
                </div>
              )}
            </div>

            {/* 휴대폰 번호 */}
            <div>
              <Label htmlFor="phone">휴대폰 번호 *</Label>
              <Input
                id="phone"
                type="tel"
                value={formData.phone}
                onChange={(e) =>
                  handleInputChange("phone", formatPhoneNumber(e.target.value))
                }
                placeholder="010-1234-5678"
                maxLength={13}
                disabled={isLoading}
              />
              <p className="text-xs text-gray-500 mt-1">
                숫자만 입력하시면 자동으로 형식이 적용됩니다.
              </p>
              {errors.phone && (
                <div className="text-red-500 text-sm mt-1">{errors.phone}</div>
              )}
            </div>

            {/* 비밀번호 */}
            <div>
              <Label htmlFor="customerPw">비밀번호 *</Label>
              <Input
                id="customerPw"
                type="password"
                value={formData.customerPw}
                onChange={(e) =>
                  handleInputChange(
                    "customerPw",
                    e.target.value.replace(/\D/g, "").slice(0, 6)
                  )
                }
                placeholder="4-6자리 숫자"
                maxLength={6}
                disabled={isLoading}
              />
              <p className="text-xs text-gray-500 mt-1">
                숫자 4-6자리로 입력하세요.
              </p>
              {errors.customerPw && (
                <div className="text-red-500 text-sm mt-1">
                  {errors.customerPw}
                </div>
              )}
            </div>

            {/* 비밀번호 확인 */}
            <div>
              <Label htmlFor="confirmPassword">비밀번호 확인 *</Label>
              <Input
                id="confirmPassword"
                type="password"
                value={formData.confirmPassword}
                onChange={(e) =>
                  handleInputChange(
                    "confirmPassword",
                    e.target.value.replace(/\D/g, "").slice(0, 6)
                  )
                }
                placeholder="비밀번호를 다시 입력하세요"
                maxLength={6}
                disabled={isLoading}
              />
              {errors.confirmPassword && (
                <div className="text-red-500 text-sm mt-1">
                  {errors.confirmPassword}
                </div>
              )}
            </div>

            {errors.submit && (
              <div className="text-red-500 text-sm bg-red-50 p-3 rounded">
                {errors.submit}
              </div>
            )}

            {/* 개인정보 동의 */}
            <div className="space-y-2">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="agreement"
                  checked={agreed}
                  onCheckedChange={(checked: boolean) =>
                    setAgreed(checked === true)
                  }
                />
                <Label htmlFor="agreement" className="text-sm">
                  개인정보 수집 및 이용에 동의합니다 (필수)
                </Label>
              </div>
              {errors.agreement && (
                <div className="text-red-500 text-sm">{errors.agreement}</div>
              )}
            </div>
            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading ? "등록 중..." : "비회원 등록하고 예매하기"}
            </Button>

            {/* 다른 옵션들 */}
            <div className="space-y-2 mt-4 pt-4 border-t">
              <p className="text-center text-sm text-muted-foreground">
                이미 회원이신가요?{" "}
                <Button
                  variant="link"
                  size="sm"
                  type="button"
                  onClick={onLoginClick}
                  className="text-primary"
                >
                  로그인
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
    </div>
  );
}
