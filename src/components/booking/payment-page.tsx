"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { CreditCard, Smartphone, Building } from "lucide-react";
import type { Movie } from "@/types/movie/Movie";
import type { Schedule } from "@/types/theater/Schedule";
import type { Seat } from "@/types/theater/Seat";

interface PaymentPageProps {
  movie: Movie;
  schedule: Schedule;
  selectedSeats: Seat[];
  ticketCounts: { adult: number; teen: number; child: number };
  isLoggedIn: boolean;
  onPaymentComplete: () => void;
  onBack: () => void;
}

// 샘플 쿠폰 데이터
const availableCoupons = [
  { id: 1, name: "영화 관람료 20% 할인", discount: 0.2, maxDiscount: 5000 },
  { id: 2, name: "3000원 할인 쿠폰", discount: 3000, maxDiscount: 3000 },
];

export default function PaymentPage({
  movie,
  schedule,
  selectedSeats,
  ticketCounts,
  isLoggedIn,
  onPaymentComplete,
  onBack,
}: PaymentPageProps) {
  const [selectedCoupon, setSelectedCoupon] = useState<string>("");
  const [usePoints, setUsePoints] = useState(0);
  const [paymentMethod, setPaymentMethod] = useState<string>("");
  const [cardNumber, setCardNumber] = useState("");
  const [showPaymentModal, setShowPaymentModal] = useState(false);

  const userPoints = 15420; // 샘플 포인트

  const originalPrice =
    ticketCounts.adult * schedule.price.adult +
    ticketCounts.teen * schedule.price.teen +
    ticketCounts.child * schedule.price.child;

  // 쿠폰 할인 계산
  const couponDiscount = selectedCoupon
    ? (() => {
        const coupon = availableCoupons.find(
          (c) => c.id.toString() === selectedCoupon
        );
        if (!coupon) return 0;

        if (coupon.discount < 1) {
          // 퍼센트 할인
          return Math.min(originalPrice * coupon.discount, coupon.maxDiscount);
        } else {
          // 고정 할인
          return Math.min(coupon.discount, originalPrice);
        }
      })()
    : 0;

  const pointsDiscount = Math.min(usePoints, originalPrice - couponDiscount);
  const totalDiscount = couponDiscount + pointsDiscount;
  const finalPrice = originalPrice - totalDiscount;

  const handlePayment = () => {
    if (!paymentMethod) {
      alert("결제 수단을 선택해주세요.");
      return;
    }

    // 관람등급 확인 (임시로 성인으로 가정)
    const userAge = 25; // 실제로는 사용자 생년월일에서 계산
    const movieAgeLimit =
      Number.parseInt(movie.viewRating.replace(/[^0-9]/g, "")) || 0;

    if (userAge < movieAgeLimit) {
      alert(`${movie.viewRating} 영화입니다. 관람이 제한됩니다.`);
      return;
    }

    setShowPaymentModal(true);
  };

  const processPayment = () => {
    if (!cardNumber || cardNumber.length < 16) {
      alert("올바른 카드번호를 입력해주세요.");
      return;
    }

    // 결제 처리 로직
    console.log("결제 처리:", {
              movie: movie.movieName,
      schedule,
      seats: selectedSeats.map((s) => s.seatId),
      totalPrice: finalPrice,
      paymentMethod,
      cardNumber: cardNumber.slice(-4),
    });

    setShowPaymentModal(false);
    onPaymentComplete();
  };

  return (
    <div className="space-y-6">
      {/* 예매 정보 요약 */}
      <Card>
        <CardHeader>
          <CardTitle>예매 정보</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-start space-x-4">
            <img
              src={movie.imageUrl || "/placeholder.svg"}
              alt={movie.movieName}
              className="w-20 h-28 object-cover rounded"
            />
            <div className="flex-1">
              <h3 className="font-semibold text-lg mb-2">{movie.movieName}</h3>
              <div className="space-y-1 text-sm text-gray-600">
                <div>
                  {schedule.scheduleDate} {schedule.scheduleStartTime} |{" "}
                  {schedule.theaterName}
                </div>
                <div>
                  좌석:{" "}
                  {selectedSeats
                    .map((s) => `${s.rowNumber}행 ${s.columnNumber}열`)
                    .join(", ")}
                </div>
                <div>
                  인원: 일반 {ticketCounts.adult}명, 청소년 {ticketCounts.teen}
                  명, 어린이 {ticketCounts.child}명
                </div>
              </div>
            </div>
            <Button variant="outline" onClick={onBack}>
              이전 단계
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* 할인 및 결제 수단 */}
        <div className="space-y-6">
          {isLoggedIn && (
            <>
              {/* 쿠폰 선택 */}
              <Card>
                <CardHeader>
                  <CardTitle>할인 쿠폰</CardTitle>
                </CardHeader>
                <CardContent>
                  <Select
                    value={selectedCoupon}
                    onValueChange={setSelectedCoupon}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="사용할 쿠폰을 선택하세요" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">쿠폰 사용 안함</SelectItem>
                      {availableCoupons.map((coupon) => (
                        <SelectItem
                          key={coupon.id}
                          value={coupon.id.toString()}
                        >
                          {coupon.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </CardContent>
              </Card>

              {/* 포인트 사용 */}
              <Card>
                <CardHeader>
                  <CardTitle>포인트 사용</CardTitle>
                  <div className="text-sm text-gray-600">
                    보유 포인트: {userPoints.toLocaleString()}P
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="flex space-x-2">
                    <Input
                      type="number"
                      placeholder="사용할 포인트"
                      value={usePoints || ""}
                      onChange={(e) => {
                        const points = Number.parseInt(e.target.value) || 0;
                        setUsePoints(
                          Math.min(
                            points,
                            userPoints,
                            originalPrice - couponDiscount
                          )
                        );
                      }}
                      max={Math.min(userPoints, originalPrice - couponDiscount)}
                    />
                    <Button
                      variant="outline"
                      onClick={() =>
                        setUsePoints(
                          Math.min(userPoints, originalPrice - couponDiscount)
                        )
                      }
                    >
                      전액사용
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </>
          )}

          {/* 결제 수단 */}
          <Card>
            <CardHeader>
              <CardTitle>결제 수단</CardTitle>
            </CardHeader>
            <CardContent>
              <RadioGroup
                value={paymentMethod}
                onValueChange={setPaymentMethod}
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="card" id="card" />
                  <Label htmlFor="card" className="flex items-center space-x-2">
                    <CreditCard className="w-4 h-4" />
                    <span>신용카드</span>
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="kakao" id="kakao" />
                  <Label
                    htmlFor="kakao"
                    className="flex items-center space-x-2"
                  >
                    <Smartphone className="w-4 h-4" />
                    <span>카카오페이</span>
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="bank" id="bank" />
                  <Label htmlFor="bank" className="flex items-center space-x-2">
                    <Building className="w-4 h-4" />
                    <span>계좌이체</span>
                  </Label>
                </div>
              </RadioGroup>
            </CardContent>
          </Card>
        </div>

        {/* 결제 금액 */}
        <Card>
          <CardHeader>
            <CardTitle>결제 금액</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <div className="flex justify-between">
                <span>영화 관람료</span>
                <span>{originalPrice.toLocaleString()}원</span>
              </div>

              {couponDiscount > 0 && (
                <div className="flex justify-between text-red-600">
                  <span>쿠폰 할인</span>
                  <span>-{couponDiscount.toLocaleString()}원</span>
                </div>
              )}

              {pointsDiscount > 0 && (
                <div className="flex justify-between text-red-600">
                  <span>포인트 사용</span>
                  <span>-{pointsDiscount.toLocaleString()}원</span>
                </div>
              )}

              {totalDiscount > 0 && (
                <div className="flex justify-between text-sm text-gray-600 pt-2 border-t">
                  <span>총 할인금액</span>
                  <span>-{totalDiscount.toLocaleString()}원</span>
                </div>
              )}
            </div>

            <div className="flex justify-between text-lg font-bold pt-4 border-t">
              <span>최종 결제금액</span>
              <span className="text-red-600">
                {finalPrice.toLocaleString()}원
              </span>
            </div>

            <Button
              className="w-full"
              size="lg"
              onClick={handlePayment}
              disabled={!paymentMethod || finalPrice <= 0}
            >
              {finalPrice.toLocaleString()}원 결제하기
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* 결제 모달 */}
      {showPaymentModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <Card className="w-full max-w-md">
            <CardHeader>
              <CardTitle>결제 정보 입력</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="cardNumber">카드번호</Label>
                <Input
                  id="cardNumber"
                  type="text"
                  placeholder="1234-5678-9012-3456"
                  value={cardNumber}
                  onChange={(e) =>
                    setCardNumber(e.target.value.replace(/\D/g, ""))
                  }
                  maxLength={16}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="expiry">유효기간</Label>
                  <Input id="expiry" placeholder="MM/YY" />
                </div>
                <div>
                  <Label htmlFor="cvc">CVC</Label>
                  <Input id="cvc" placeholder="123" maxLength={3} />
                </div>
              </div>

              <div className="flex space-x-2">
                <Button className="flex-1" onClick={processPayment}>
                  결제하기
                </Button>
                <Button
                  variant="outline"
                  onClick={() => setShowPaymentModal(false)}
                >
                  취소
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
