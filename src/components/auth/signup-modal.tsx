"use client";

import type React from "react";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { X } from "lucide-react";
import { signup, checkUsername } from "@/lib/api/auth";
import { SignupRequest } from "@/types/member/auth";

interface SignupModalProps {
  onClose: () => void;
  onSignup: (userData: any) => void;
  onLoginClick: () => void;
}

export default function SignupModal({
  onClose,
  onLoginClick,
}: SignupModalProps) {
  const [formData, setFormData] = useState({
    customerInputId: "",
    customerName: "",
    customerPw: "",
    confirmPassword: "",
    birthDate: "",
    phone: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isUsernameChecked, setIsUsernameChecked] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: "" }));
    }
    if (field === "customerInputId") {
      setIsUsernameChecked(false);
    }
  };

  const checkUsernameDuplicate = async () => {
    if (!formData.customerInputId) {
      setErrors((prev) => ({
        ...prev,
        customerInputId: "아이디를 입력해주세요.",
      }));
      return;
    }

    try {
      const response = await checkUsername(formData.customerInputId);

      if (response.available) {
        setErrors((prev) => ({ ...prev, customerInputId: "" }));
        setIsUsernameChecked(true);
        alert("사용 가능한 아이디입니다.");
      } else {
        setErrors((prev) => ({
          ...prev,
          customerInputId: "이미 사용 중인 아이디입니다.",
        }));
        setIsUsernameChecked(false);
      }
    } catch (error) {
      const errorMessage =
        error instanceof Error
          ? error.message
          : "아이디 중복 확인에 실패했습니다.";
      setErrors((prev) => ({ ...prev, customerInputId: errorMessage }));
      setIsUsernameChecked(false);
    }
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.customerInputId)
      newErrors.customerInputId = "아이디를 입력해주세요.";
    else if (formData.customerInputId.length < 4)
      newErrors.customerInputId = "아이디는 4자 이상이어야 합니다.";
    else if (!isUsernameChecked)
      newErrors.customerInputId = "아이디 중복 확인을 해주세요.";

    if (!formData.customerPw) newErrors.customerPw = "비밀번호를 입력해주세요.";
    else if (formData.customerPw.length < 8)
      newErrors.customerPw = "비밀번호는 8자 이상이어야 합니다.";

    if (!formData.confirmPassword)
      newErrors.confirmPassword = "비밀번호 확인을 입력해주세요.";
    else if (formData.customerPw !== formData.confirmPassword)
      newErrors.confirmPassword = "비밀번호가 일치하지 않습니다.";

    if (!formData.customerName) newErrors.customerName = "이름을 입력해주세요.";
    else if (formData.customerName.length < 2)
      newErrors.customerName = "이름은 2자 이상이어야 합니다.";

    if (!formData.birthDate) newErrors.birthDate = "생년월일을 입력해주세요.";

    if (!formData.phone) newErrors.phone = "휴대폰 번호를 입력해주세요.";
    else if (!/^\d{3}-\d{4}-\d{4}$/.test(formData.phone))
      newErrors.phone = "올바른 휴대폰 번호 형식이 아닙니다. (010-0000-0000)";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) return;

    setIsLoading(true);

    try {
      const signupData: SignupRequest = {
        customerInputId: formData.customerInputId,
        customerName: formData.customerName,
        customerPw: formData.customerPw,
        birthDate: formData.birthDate,
        phone: formData.phone,
      };

      await signup(signupData);

      alert("회원가입이 완료되었습니다!");
      onClose();
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "회원가입에 실패했습니다.";
      setErrors({ submit: errorMessage });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg w-full max-w-md max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-xl font-bold">회원가입</h2>
          <Button variant="ghost" size="sm" onClick={onClose}>
            <X className="w-4 h-4" />
          </Button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <Label htmlFor="customerInputId">아이디 *</Label>
            <div className="flex space-x-2">
              <Input
                id="customerInputId"
                type="text"
                value={formData.customerInputId}
                onChange={(e) =>
                  handleInputChange("customerInputId", e.target.value)
                }
                placeholder="아이디를 입력하세요 (4자 이상)"
                className="flex-1"
                disabled={isLoading}
              />
              <Button
                type="button"
                variant="outline"
                onClick={checkUsernameDuplicate}
                disabled={!formData.customerInputId || isLoading}
              >
                중복확인
              </Button>
            </div>
            {errors.customerInputId && (
              <div className="text-red-500 text-sm mt-1">
                {errors.customerInputId}
              </div>
            )}
          </div>

          <div>
            <Label htmlFor="customerPw">비밀번호 *</Label>
            <Input
              id="customerPw"
              type="password"
              value={formData.customerPw}
              onChange={(e) => handleInputChange("customerPw", e.target.value)}
              placeholder="비밀번호를 입력하세요 (8자 이상)"
              disabled={isLoading}
            />
            {errors.customerPw && (
              <div className="text-red-500 text-sm mt-1">
                {errors.customerPw}
              </div>
            )}
          </div>

          <div>
            <Label htmlFor="confirmPassword">비밀번호 확인 *</Label>
            <Input
              id="confirmPassword"
              type="password"
              value={formData.confirmPassword}
              onChange={(e) =>
                handleInputChange("confirmPassword", e.target.value)
              }
              placeholder="비밀번호를 다시 입력하세요"
              disabled={isLoading}
            />
            {errors.confirmPassword && (
              <div className="text-red-500 text-sm mt-1">
                {errors.confirmPassword}
              </div>
            )}
          </div>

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

          <div>
            <Label htmlFor="birthDate">생년월일 *</Label>
            <Input
              id="birthDate"
              type="date"
              value={formData.birthDate}
              onChange={(e) => handleInputChange("birthDate", e.target.value)}
              disabled={isLoading}
            />
            {errors.birthDate && (
              <div className="text-red-500 text-sm mt-1">
                {errors.birthDate}
              </div>
            )}
          </div>

          <div>
            <Label htmlFor="phone">휴대폰 번호 *</Label>
            <Input
              id="phone"
              type="tel"
              value={formData.phone}
              onChange={(e) => handleInputChange("phone", e.target.value)}
              placeholder="010-1234-5678"
              disabled={isLoading}
            />
            <p className="text-xs text-gray-500 mt-1">
              010-0000-0000 형식으로 입력하세요.
            </p>
            {errors.phone && (
              <div className="text-red-500 text-sm mt-1">{errors.phone}</div>
            )}
          </div>

          {errors.submit && (
            <div className="text-red-500 text-sm bg-red-50 p-3 rounded">
              {errors.submit}
            </div>
          )}

          <Button type="submit" className="w-full" disabled={isLoading}>
            {isLoading ? "가입 중..." : "회원가입"}
          </Button>

          <div className="text-center text-sm text-gray-600">
            이미 회원이신가요?{" "}
            <Button variant="link" size="sm" onClick={onLoginClick}>
              로그인
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
