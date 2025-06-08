"use client";

import type React from "react";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { X } from "lucide-react";
import type { Movie } from "@/types/movie/Movie";

interface GuestBookingModalProps {
  movie: Movie;
  onClose: () => void;
  onGuestBooking: (guestData: any) => void;
}

export default function GuestBookingModal({
  movie,
  onClose,
  onGuestBooking,
}: GuestBookingModalProps) {
  const [formData, setFormData] = useState({
    birthDate: "",
    carrier: "",
    phone: "",
    verificationCode: "",
    password: "",
    confirmPassword: "",
  });
  const [agreed, setAgreed] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isVerificationSent, setIsVerificationSent] = useState(false);

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: "" }));
    }
  };

  const sendVerificationCode = () => {
    if (!formData.carrier || !formData.phone) {
      setErrors((prev) => ({
        ...prev,
        phone: "통신사와 휴대폰 번호를 입력해주세요.",
      }));
      return;
    }

    // 실제로는 백엔드 API 호출
    setIsVerificationSent(true);
    alert("인증번호가 발송되었습니다.");
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!agreed) {
      newErrors.agreement = "개인정보 수집 및 이용에 동의해주세요.";
    }

    if (!formData.birthDate) {
      newErrors.birthDate = "생년월일을 입력해주세요.";
    } else if (
      formData.birthDate.length !== 8 ||
      !/^\d{8}$/.test(formData.birthDate)
    ) {
      newErrors.birthDate = "생년월일은 8자리 숫자로 입력해주세요.";
    }

    if (!formData.carrier) newErrors.carrier = "통신사를 선택해주세요.";
    if (!formData.phone) newErrors.phone = "휴대폰 번호를 입력해주세요.";
    if (!formData.verificationCode)
      newErrors.verificationCode = "인증번호를 입력해주세요.";

    if (!formData.password) {
      newErrors.password = "비밀번호를 입력해주세요.";
    } else if (formData.password.length < 4) {
      newErrors.password = "비밀번호는 4자 이상이어야 합니다.";
    }

    if (!formData.confirmPassword) {
      newErrors.confirmPassword = "비밀번호 확인을 입력해주세요.";
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = "비밀번호가 일치하지 않습니다.";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (validateForm()) {
      onGuestBooking({ ...formData, movieId: movie.movieId });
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
                alt={movie.title}
                className="w-12 h-16 object-cover rounded"
              />
              <div>
                <div className="font-medium">{movie.title}</div>
                <div className="text-sm text-gray-500">
                  {movie.viewRating} • {movie.runningTime}분
                </div>
              </div>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* 개인정보 동의 */}
            <div className="space-y-2">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="agreement"
                  checked={agreed}
                  onCheckedChange={(checked: boolean) => setAgreed(checked === true)}
                />
                <Label htmlFor="agreement" className="text-sm">
                  개인정보 수집 및 이용에 동의합니다 (필수)
                </Label>
              </div>
              {errors.agreement && (
                <div className="text-red-500 text-sm">{errors.agreement}</div>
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
              />
              {errors.birthDate && (
                <div className="text-red-500 text-sm mt-1">
                  {errors.birthDate}
                </div>
              )}
            </div>

            {/* 통신사 */}
            <div>
              <Label>통신사 *</Label>
              <Select
                value={formData.carrier}
                onValueChange={(value: string) => handleInputChange("carrier", value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="통신사를 선택하세요" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="skt">SKT</SelectItem>
                  <SelectItem value="kt">KT</SelectItem>
                  <SelectItem value="lg">LG U+</SelectItem>
                  <SelectItem value="mvno">알뜰폰</SelectItem>
                </SelectContent>
              </Select>
              {errors.carrier && (
                <div className="text-red-500 text-sm mt-1">
                  {errors.carrier}
                </div>
              )}
            </div>

            {/* 휴대폰 번호 */}
            <div>
              <Label htmlFor="phone">휴대폰 번호 *</Label>
              <div className="flex space-x-2">
                <Input
                  id="phone"
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => handleInputChange("phone", e.target.value)}
                  placeholder="010-1234-5678"
                  className="flex-1"
                />
                <Button
                  type="button"
                  variant="outline"
                  onClick={sendVerificationCode}
                  disabled={!formData.carrier || !formData.phone}
                >
                  인증번호
                </Button>
              </div>
              {errors.phone && (
                <div className="text-red-500 text-sm mt-1">{errors.phone}</div>
              )}
            </div>

            {/* 인증번호 */}
            <div>
              <Label htmlFor="verificationCode">인증번호 *</Label>
              <Input
                id="verificationCode"
                type="text"
                value={formData.verificationCode}
                onChange={(e) =>
                  handleInputChange("verificationCode", e.target.value)
                }
                placeholder="인증번호 6자리"
                disabled={!isVerificationSent}
              />
              {errors.verificationCode && (
                <div className="text-red-500 text-sm mt-1">
                  {errors.verificationCode}
                </div>
              )}
            </div>

            {/* 비밀번호 */}
            <div>
              <Label htmlFor="password">비밀번호 *</Label>
              <Input
                id="password"
                type="password"
                value={formData.password}
                onChange={(e) => handleInputChange("password", e.target.value)}
                placeholder="비밀번호 (4자 이상)"
              />
              {errors.password && (
                <div className="text-red-500 text-sm mt-1">
                  {errors.password}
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

            <Button type="submit" className="w-full">
              예매하기
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
