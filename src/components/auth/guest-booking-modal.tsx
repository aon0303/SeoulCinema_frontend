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
import { useAuthStore } from "@/stores/authStore";

interface GuestBookingModalProps {
  onClose: () => void;
  onGuestBooking: (guestData: any) => void;
  onLoginClick: () => void;
  onGuestBookingCheckClick: () => void;
}

export default function GuestBookingModal({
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
  const [phonePrefix, setPhonePrefix] = useState("010");
  const [authCode, setAuthCode] = useState("");
  const [isAuthSent, setIsAuthSent] = useState(false);
  const [isAuthVerified, setIsAuthVerified] = useState(false);

  const { guestLogin, error, clearError } = useAuthStore();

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

      const result = await guestLogin({
        phone: guestData.phone,
        password: guestData.customerPw
      });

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
          {/* STEP 1 개인정보 동의 */}
          <div className="mb-6 p-4 bg-gray-50 rounded-lg border">
            <h3 className="font-semibold mb-2 text-red-600">
              STEP 1 개인정보 수집 및 이용동의
            </h3>
            <div className="text-xs text-gray-700 mb-2">
              비회원 예매 고객께서는 먼저 개인정보 수집 및 이용 동의 정책에
              동의해 주셔야 합니다.
              <br />
              <span className="font-bold">
                법정생년월일, 휴대폰번호, 비밀번호
              </span>
              는 비회원 예매서비스 제공 및 본인확인, 예매내역 확인/취소 등에
              사용됩니다.
              <br />
              보유기간: 수집일로부터 5년
            </div>
            <div className="flex items-center space-x-2 mt-2">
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
              <div className="text-red-500 text-sm mt-1">
                {errors.agreement}
              </div>
            )}
          </div>

          {/* STEP 2 개인정보 입력 */}
          <h3 className="font-semibold mb-2 text-red-600">
            STEP 2 개인정보 입력
          </h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* 이름 */}
            <div>
              <Label htmlFor="customerName">이름 *</Label>
              <Input
                id="customerName"
                type="text"
                value={formData.customerName}
                onChange={(e) =>
                  handleInputChange(
                    "customerName",
                    e.target.value
                  )
                }
                placeholder="홍길동"
                disabled={isLoading}
              />
              {errors.customerName && (
                <div className="text-red-500 text-sm mt-1">
                  {errors.customerName}
                </div>
              )}
            </div>
            
            {/* 법정생년월일 */}
            <div>
              <Label htmlFor="birthDate">법정생년월일(8자리) *</Label>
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
            {/* 휴대폰번호 */}
            <div>
              <Label htmlFor="phone">휴대폰 번호 *</Label>
              <div className="flex space-x-2">
                <select
                  className="border rounded px-2 py-1 text-sm"
                  value={phonePrefix}
                  onChange={(e) => setPhonePrefix(e.target.value)}
                  disabled={isLoading}
                >
                  <option value="010">010</option>
                  <option value="011">011</option>
                  <option value="016">016</option>
                  <option value="017">017</option>
                  <option value="018">018</option>
                  <option value="019">019</option>
                </select>
                <Input
                  type="text"
                  value={formData.phone.split("-")[1] || ""}
                  onChange={(e) => {
                    const mid = e.target.value.replace(/\D/g, "").slice(0, 4);
                    const parts = formData.phone.split("-");
                    handleInputChange(
                      "phone",
                      `${phonePrefix}-${mid}-${parts[2] || ""}`
                    );
                  }}
                  placeholder="1234"
                  maxLength={4}
                  className="w-20"
                  disabled={isLoading}
                />
                <Input
                  type="text"
                  value={formData.phone.split("-")[2] || ""}
                  onChange={(e) => {
                    const last = e.target.value.replace(/\D/g, "").slice(0, 4);
                    const parts = formData.phone.split("-");
                    handleInputChange(
                      "phone",
                      `${phonePrefix}-${parts[1] || ""}-${last}`
                    );
                  }}
                  placeholder="5678"
                  maxLength={4}
                  className="w-20"
                  disabled={isLoading}
                />
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => setIsAuthSent(true)}
                  disabled={
                    isLoading || !formData.phone.match(/^\d{3}-\d{3,4}-\d{4}$/)
                  }
                >
                  인증번호받기
                </Button>
              </div>
              <p className="text-xs text-gray-500 mt-1">
                숫자만 입력하시면 자동으로 형식이 적용됩니다.
              </p>
              {errors.phone && (
                <div className="text-red-500 text-sm mt-1">{errors.phone}</div>
              )}
            </div>
            {/* 인증번호 */}
            {isAuthSent && (
              <div>
                <Label htmlFor="authCode">인증번호(4자리)</Label>
                <div className="flex space-x-2">
                  <Input
                    id="authCode"
                    type="text"
                    value={authCode}
                    onChange={(e) =>
                      setAuthCode(e.target.value.replace(/\D/g, "").slice(0, 4))
                    }
                    placeholder="4자리"
                    maxLength={4}
                    className="w-24"
                    disabled={isLoading}
                  />
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => setIsAuthVerified(true)}
                    disabled={isLoading || authCode.length !== 4}
                  >
                    인증확인
                  </Button>
                </div>
              </div>
            )}
            {/* 비밀번호 */}
            <div>
              <Label htmlFor="customerPw">비밀번호(4자리) *</Label>
              <Input
                id="customerPw"
                type="password"
                value={formData.customerPw}
                onChange={(e) =>
                  handleInputChange(
                    "customerPw",
                    e.target.value.replace(/\D/g, "").slice(0, 4)
                  )
                }
                placeholder="4자리 숫자"
                maxLength={4}
                disabled={isLoading}
              />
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
                    e.target.value.replace(/\D/g, "").slice(0, 4)
                  )
                }
                placeholder="비밀번호를 다시 입력하세요"
                maxLength={4}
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
            <Button
              type="submit"
              className="w-full mt-4"
              disabled={isLoading || !agreed}
            >
              {isLoading ? "등록 중..." : "예매하기"}
            </Button>
            {/* 기타 옵션 */}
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
