"use client";

import type React from "react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Calendar, CreditCard, Receipt, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { bookingAPI } from "@/lib/api/profile";
import { TabsContent } from "@radix-ui/react-tabs";
import { Card, CardContent } from "../ui/card";
import { useAuthStore } from "@/stores/authStore";

interface Booking {
  id: number;
  movieTitle: string;
  poster: string;
  showDate: string;
  showTime: string;
  theater: string;
  seats: string[];
  totalPrice: number;
  paymentMethod: string;
  cardNumber: string;
  status: string;
  bookingDate: string;
  bookingNumber: string;
  discountAmount: number;
  pointsUsed: number;
}

interface GuestBookingCheckModalProps {
  onClose: () => void;
  onGuestBookingCheck: (guestData: any) => void;
  onLoginClick: () => void;
  onGuestBookingClick: () => void;
}

export default function GuestBookingCheckModal({
  onClose,
  onGuestBookingCheck,
  onLoginClick,
  onGuestBookingClick,
}: GuestBookingCheckModalProps) {

  const { guestLogin } = useAuthStore();

  const [formData, setFormData] = useState({
    birthDate: "",
    phone: "",
    customerPw: ""
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(false);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [checked, setChecked] = useState<Boolean>();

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

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleCancelBooking = async (bookingId: number) => {
    if (confirm("예매를 취소하시겠습니까? 취소 수수료가 발생할 수 있습니다.")) {

      try {
        // 비회원도 JWT 토큰을 사용하므로 기존 bookingAPI.cancelBooking 사용
        await bookingAPI.cancelBooking(bookingId);
        
        // 성공 시 예매 목록에서 해당 예매 제거 또는 상태 업데이트
        setBookings(prevBookings => 
          prevBookings.map(booking => 
            booking.id === bookingId 
              ? { ...booking, status: "취소완료" }
              : booking
          )
        );
        
        alert("예매가 취소되었습니다.");
      } catch (error) {
        console.error("예매 취소 실패:", error);
        const errorMessage = error instanceof Error ? error.message : "예매 취소에 실패했습니다.";
        alert(errorMessage);
      }

      console.log("예매 취소:", bookingId);
      alert("예매가 취소되었습니다.");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) return;

    setIsLoading(true);

    try {
      // 백엔드 비회원 예매 확인 API 호출
      const checkData = {
        birthDate: `${formData.birthDate.slice(
          0,
          4
        )}-${formData.birthDate.slice(4, 6)}-${formData.birthDate.slice(6, 8)}`,
        phone: formData.phone,
        customerPw: formData.customerPw,
      };

      // TODO: 실제 API 호출

      const result = await guestLogin({
        phone: checkData.phone,
        password: checkData.customerPw
      });

      // const token = localStorage.getItem("token");

      const bookingData = await bookingAPI.getMyBookings();
      console.log(bookingData);
      // const response = await checkGuestBooking(checkData);

      const transformedBookings: Booking[] = bookingData.map((booking) => ({
        id: booking.bookingId,
        movieTitle: booking.movieTitle,
        poster: booking.imageUrl, // TODO: 실제 포스터 URL 연결
        showDate: booking.showDate,
        showTime: booking.showTime,
        theater: booking.theater,
        seats: [booking.seatNumber], // 단일 좌석을 배열로 변환
        totalPrice: booking.totalPrice,
        paymentMethod: booking.paymentMethod,
        cardNumber: "", // API에서 제공하지 않음
        status: booking.status,
        bookingDate: booking.bookingDate,
        bookingNumber: booking.bookingNumber,
        discountAmount: 0, // API에서 제공하지 않음
        pointsUsed: 0, // API에서 제공하지 않음
      }));

      setBookings(transformedBookings);
      setChecked(true);

      // 임시로 성공 처리
      // console.log("비회원 예매 확인:", checkData);
      onGuestBookingCheck(checkData);

    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "예매 확인에 실패했습니다.";
      setErrors({ submit: errorMessage });
    } finally {

      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div
        className={`bg-white rounded-lg w-full transition-all duration-300 ${
          checked ? 'max-w-4xl' : 'max-w-md'
        }`}
      >
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-xl font-bold">비회원 예매 확인</h2>
          <Button variant="ghost" size="sm" onClick={onClose}>
            <X className="w-4 h-4" />
          </Button>
        </div>

        {
          !checked && (
            <div className="p-6">
              <form onSubmit={handleSubmit} className="space-y-4">
                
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
                    예매 시 입력했던 숫자 4-6자리 비밀번호를 입력하세요.
                  </p>
                  {errors.customerPw && (
                    <div className="text-red-500 text-sm mt-1">
                      {errors.customerPw}
                    </div>
                  )}
                </div>

                {errors.submit && (
                  <div className="text-red-500 text-sm bg-red-50 p-3 rounded">
                    {errors.submit}
                  </div>
                )}

                <Button type="submit" className="w-full" disabled={isLoading}>
                  {isLoading ? "확인 중..." : "예매 내역 확인"}
                </Button>

                {/* 다른 옵션들 */}

                <div className="space-y-1">
                  <p className="text-center text-sm text-muted-foreground">
                    회원이신가요?{" "}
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
                    비회원으로 예매하시겠습니까?{" "}
                    <Button
                      variant="link"
                      size="sm"
                      type="button"
                      onClick={onGuestBookingClick}
                      className="text-primary"
                    >
                      비회원 예매
                    </Button>
                  </p>
                </div>
              </form>
            </div>
          )
        }

        {
          checked && (
              <div>
                {/* <h2 className="text-xl font-semibold mb-4">나의 예매내역</h2> */}
                <div className="space-y-4">
                  {bookings.length === 0 ? (
                    <p className="text-center py-8 text-gray-500">
                      예매 내역이 없습니다.
                    </p>
                  ) : (
                    bookings.map((booking) => (
                      <Card key={booking.id}>
                        <CardContent className="p-6">
                          <div className="flex items-start space-x-4">
                            <img
                              src={booking.poster || "/placeholder.svg"}
                              alt={booking.movieTitle}
                              className="w-20 h-28 object-cover rounded"
                            />
                            <div className="flex-1">
                              <div className="flex items-start justify-between">
                                <div>
                                  <h3 className="font-semibold text-lg mb-2">
                                    {booking.movieTitle}
                                  </h3>
                                  <div className="space-y-1 text-sm text-gray-600">
                                    <div className="flex items-center space-x-2">
                                      <Calendar className="w-4 h-4" />
                                      <span>
                                        {booking.showDate} {booking.showTime}
                                      </span>
                                    </div>
                                    <div>상영관: {booking.theater}</div>
                                    <div>좌석: {booking.seats.join(", ")}</div>
                                    <div>예매번호: {booking.bookingNumber}</div>
                                    <div className="flex items-center space-x-2">
                                      <CreditCard className="w-4 h-4" />
                                      <span>{booking.paymentMethod}</span>
                                      {booking.cardNumber && (
                                        <span>({booking.cardNumber})</span>
                                      )}
                                    </div>
                                  </div>
                                </div>
                                <div className="text-right">
                                  <Badge
                                    variant={
                                      booking.status === "예매완료"
                                        ? "default"
                                        : "secondary"
                                    }
                                  >
                                    {booking.status}
                                  </Badge>
                                  <div className="mt-2">
                                    <div className="text-lg font-semibold">
                                      {booking.totalPrice.toLocaleString()}원
                                    </div>
                                    {booking.discountAmount > 0 && (
                                      <div className="text-sm text-red-600">
                                        할인: -
                                        {booking.discountAmount.toLocaleString()}
                                        원
                                      </div>
                                    )}
                                    {booking.pointsUsed > 0 && (
                                      <div className="text-sm text-blue-600">
                                        포인트: -
                                        {booking.pointsUsed.toLocaleString()}P
                                      </div>
                                    )}
                                  </div>
                                  <div className="mt-4 space-y-2">
                                    {booking.status === "예매완료" && (
                                      <div className="flex space-x-2">
                                        <Button
                                          size="sm"
                                          variant="destructive"
                                          onClick={() =>
                                            handleCancelBooking(booking.id)
                                          }
                                        >
                                          예매취소
                                        </Button>
                                      </div>
                                    )}
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))
                  )}
                </div>
              </div>
          )
        }

      </div>
    </div>
  );
}
