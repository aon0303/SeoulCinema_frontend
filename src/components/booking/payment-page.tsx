"use client";

import { useEffect, useRef, useState } from "react";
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
  ticketCounts: { adult: number; child: number };
  ticketId: number[];
  isLoggedIn: boolean;
  onPaymentComplete: () => void;
  onBack: () => void;
}

type Coupon = {
  id: number;
  name: string;
  discount: number;
  maxDiscount: number;
};

type Payment = {
  paymentId: number;
  paymentAmount: number;
  paymentMethod: string;
  approvalNumber: number;
  paymentStatus: string;
  paymentDate: string;
  discountAmount: number;
  usedPoints: number;
  paymentKey: string;
};

//const res = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/schedule/now-showing`);
/**http://localhost:8081/coupons/my-coupons/usable get요청시 다음과 같이 반환환
 * [
  {
    "issueId": 1,
    "couponId": 2,
    "couponName": "신규가입쿠폰",
    "couponDescription": "신규 회원가입 환영 쿠폰",
    "startDate": "2025-06-12",
    "endDate": "2025-09-12",
    "customerInputId": "tlsdla1235",
    "customerName": "홍길동",
    "issuedAt": "2025-06-12T12:35:09.321192",
    "isUsed": false,
    "usedAt": null,
    "isUsable": true
  }
]
 */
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
  ticketId,
  isLoggedIn,
  onPaymentComplete,
  onBack,
}: PaymentPageProps) {
  const [availableCoupons, setAvailableCoupons] = useState<Coupon[]>([]);
  const [selectedCoupon, setSelectedCoupon] = useState<string>("");
  const [totalPoints, setTotalPoints] = useState(0);
  const [usePoints, setUsePoints] = useState(0);
  const [paymentInfo, setPaymentInfo] = useState<Payment>({
    paymentId: 0,
    paymentAmount: 0,
    paymentMethod: "",
    approvalNumber: 0,
    paymentStatus: "",
    paymentDate: "",
    discountAmount: 0,
    usedPoints: 0,
    paymentKey: "",
  });

  const [paymentMethod, setPaymentMethod] = useState<string>("");
  const [cardNumber, setCardNumber] = useState("");
  const [showPaymentModal, setShowPaymentModal] = useState(false);

  //포인트 갱신
  //http://localhost:8081/api/customer/profile
  /**
 * {
  "customerId": 1,
  "customerInputId": "tlsdla1235",
  "customerName": "홍길동",
  "birthDate": "1990-01-01",
  "phone": "010-1234-5678",
  "joinDate": "2025-06-12",
  "points": 0,
  "levelId": 1,
  "levelName": "BASIC",
  "rewardRate": 0
}
 */
  // http://localhost:8081/coupons/temp

  const token = localStorage.getItem("token");
  const clientKey = "test_ck_LlDJaYngroGedo5KEp9KrezGdRpX"; // 발급받은 키
  const tossPaymentsRef = useRef<any>(null);

  const originalPrice = ticketCounts.adult * 10000 + ticketCounts.child * 8000;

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

  useEffect(() => {
    const script = document.createElement("script");
    script.src = "https://js.tosspayments.com/v1";
    script.async = true;
    script.onload = () => {
      tossPaymentsRef.current = (window as any).TossPayments(clientKey);
    };

    document.body.appendChild(script);

    const fetchCoupons = async () => {
      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_BASE_URL}/coupons/my-coupons/usable`,
          {
            method: "GET",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
          }
        );
        const data = await res.json();

        // console.log("쿠폰 데이터")
        // console.log(data)

        const coupon_list = data.map((item) => {
          const coupon: Coupon = {
            id: item.couponId,
            name: item.couponName,
            discount: item.discountAmount,
            maxDiscount: 5000,
          };

          return coupon;
        });

        setAvailableCoupons(coupon_list);
        // console.log("받은 쿠폰 리스트:", coupon_list);
      } catch (error) {
        console.error("쿠폰 받기 실패:", error);
      }
    };

    const fetchPoints = async () => {
      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_BASE_URL}/api/customer/profile`,
          {
            method: "GET",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
          }
        );
        const data = await res.json();

        console.log("프로필");
        console.log(data);

        setTotalPoints(data.points);
        // setTotalPoints(1000);

        console.log("받은 포인트:", data.points);
      } catch (error) {
        console.error("포인트 받기 실패:", error);
      }
    };

    fetchCoupons();
    fetchPoints();
  }, []);

  const handlePayment = async () => {
    // setShowPaymentModal(true);

    const token = localStorage.getItem("token");
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_API_BASE_URL}/ticketing/create-payment`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          ticketIds: ticketId,
          cardId: 0,
          usePoint: usePoints,
          discountAmout: couponDiscount,
        }),
      }
    );

    const data = await res.json();

    setPaymentInfo(data);
    //http://localhost:3000
    console.log("주문 정보");
    console.log(data);
    tossPaymentsRef.current
      .requestPayment("카드", {
        amount: data.paymentAmount,
        orderId: `paymentT${data.paymentId}`, // 백엔드에서 만든 orderId 사용
        orderName: "영화 티켓",
        customerName: "홍길동",
        successUrl: `http://localhost:3000/bridge/success?couponId=${
          selectedCoupon === "none" || !selectedCoupon ? "0" : selectedCoupon
        }`,
        failUrl: `http://localhost:3000/bridge/fail`,
      })
      .catch((error: any) => {
        if (error.code === "USER_CANCEL") {
          alert("결제가 취소되었습니다.");
        } else {
          alert("에러 발생: " + error.message);
        }
      });
  };
  // 원래 프론트와 백 <-> 통신은 엔드포인트간에 ResponseEntity로 해야함.
  //근데 현재상황 -> successUrl이 백으로 가버림 백은 여기서 반환을 redirect해도됨? 3000번 포트로 << 빌드해서 통합하면 문제 안되나?
  const processPayment = () => {
    if (!cardNumber || cardNumber.length < 16) {
      alert("올바른 카드번호를 입력해주세요.");
      return;
    }

    // 결제 처리 로직
    console.log("결제 처리:", {
      movie: movie.title,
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
              alt={movie.title}
              className="w-20 h-28 object-cover rounded"
            />
            <div className="flex-1">
              <h3 className="font-semibold text-lg mb-2">{movie.title}</h3>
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
                  인원: 일반 {ticketCounts.adult}명, 어린이 {ticketCounts.child}
                  명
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
                    보유 포인트: {totalPoints.toLocaleString()}P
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
                            totalPoints,
                            originalPrice - couponDiscount
                          )
                        );
                      }}
                      max={Math.min(
                        totalPoints,
                        originalPrice - couponDiscount
                      )}
                    />
                    <Button
                      variant="outline"
                      onClick={() =>
                        setUsePoints(
                          Math.min(totalPoints, originalPrice - couponDiscount)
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
          {/* <Card>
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
          </Card> */}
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
              // disabled={!paymentMethod || finalPrice <= 0}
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

// <!DOCTYPE html>
// <html>
// <head>
//     <meta charset="UTF-8">
//     <title>TossPayments Test</title>
//     <script src="https://js.tosspayments.com/v1"></script>
// </head>
// <body>
// <h2>테스트 결제</h2>
// <button id="payment-button">결제하기</button>

// <script>
//     const clientKey = 'test_ck_LlDJaYngroGedo5KEp9KrezGdRpX'; // 발급받은 클라이언트 키 입력

//     const tossPayments = TossPayments(clientKey);

//     document.getElementById('payment-button').addEventListener('click', function () {
//         tossPayments.requestPayment('카드', {
//             amount: 18000,
//             orderId: 'paymenttttt2', // 백엔드에서 만든 orderId 사용
//             orderName: '영화 티켓',
//             customerName: '홍길동',
//             successUrl: 'http://localhost:8081/payment/success',
//             failUrl: 'http://localhost:8081/fail'
//         }).catch(function (error) {
//             if (error.code === 'USER_CANCEL') {
//                 alert('결제가 취소되었습니다.');
//             } else {
//                 alert('에러 발생: ' + error.message);
//             }
//         });
//     });
// </script>
// </body>
// </html>
