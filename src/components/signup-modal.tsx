"use client";

import type React from "react";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { X } from "lucide-react";

interface SignupModalProps {
  onClose: () => void;
  onSignup: (userData: any) => void;
  onLoginClick: () => void;
}

export default function SignupModal({
  onClose,
  onSignup,
  onLoginClick,
}: SignupModalProps) {
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    confirmPassword: "",
    name: "",
    birthDate: "",
    phone: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isEmailChecked, setIsEmailChecked] = useState(false);

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: "" }));
    }
    if (field === "email") {
      setIsEmailChecked(false);
    }
  };

  const checkEmailDuplicate = () => {
    // 실제로는 백엔드 API 호출
    const isDuplicate = formData.email === "test@test.com"; // 임시

    if (isDuplicate) {
      setErrors((prev) => ({ ...prev, email: "이미 사용 중인 이메일입니다." }));
    } else {
      setErrors((prev) => ({ ...prev, email: "" }));
      setIsEmailChecked(true);
      alert("사용 가능한 이메일입니다.");
    }
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.email) newErrors.email = "이메일을 입력해주세요.";
    else if (!formData.email.includes("@"))
      newErrors.email = "올바른 이메일 형식을 입력해주세요.";
    else if (!isEmailChecked) newErrors.email = "이메일 중복 확인을 해주세요.";

    if (!formData.password) newErrors.password = "비밀번호를 입력해주세요.";
    else if (formData.password.length < 8)
      newErrors.password = "비밀번호는 8자 이상이어야 합니다.";

    if (!formData.confirmPassword)
      newErrors.confirmPassword = "비밀번호 확인을 입력해주세요.";
    else if (formData.password !== formData.confirmPassword)
      newErrors.confirmPassword = "비밀번호가 일치하지 않습니다.";

    if (!formData.name) newErrors.name = "이름을 입력해주세요.";
    if (!formData.birthDate) newErrors.birthDate = "생년월일을 입력해주세요.";
    if (!formData.phone) newErrors.phone = "휴대폰 번호를 입력해주세요.";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (validateForm()) {
      onSignup(formData);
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
            <Label htmlFor="email">이메일 *</Label>
            <div className="flex space-x-2">
              <Input
                id="email"
                type="email"
                value={formData.email}
                onChange={(e) => handleInputChange("email", e.target.value)}
                placeholder="이메일을 입력하세요"
                className="flex-1"
              />
              <Button
                type="button"
                variant="outline"
                onClick={checkEmailDuplicate}
                disabled={!formData.email}
              >
                중복확인
              </Button>
            </div>
            {errors.email && (
              <div className="text-red-500 text-sm mt-1">{errors.email}</div>
            )}
          </div>

          <div>
            <Label htmlFor="password">비밀번호 *</Label>
            <Input
              id="password"
              type="password"
              value={formData.password}
              onChange={(e) => handleInputChange("password", e.target.value)}
              placeholder="비밀번호를 입력하세요 (8자 이상)"
            />
            {errors.password && (
              <div className="text-red-500 text-sm mt-1">{errors.password}</div>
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
            />
            {errors.confirmPassword && (
              <div className="text-red-500 text-sm mt-1">
                {errors.confirmPassword}
              </div>
            )}
          </div>

          <div>
            <Label htmlFor="name">이름 *</Label>
            <Input
              id="name"
              type="text"
              value={formData.name}
              onChange={(e) => handleInputChange("name", e.target.value)}
              placeholder="이름을 입력하세요"
            />
            {errors.name && (
              <div className="text-red-500 text-sm mt-1">{errors.name}</div>
            )}
          </div>

          <div>
            <Label htmlFor="birthDate">생년월일 *</Label>
            <Input
              id="birthDate"
              type="date"
              value={formData.birthDate}
              onChange={(e) => handleInputChange("birthDate", e.target.value)}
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
            />
            {errors.phone && (
              <div className="text-red-500 text-sm mt-1">{errors.phone}</div>
            )}
          </div>

          <Button type="submit" className="w-full">
            회원가입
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
