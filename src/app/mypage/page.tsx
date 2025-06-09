"use client"

import { useState, useEffect } from "react"
import { useAuthStore } from "@/stores/authStore"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
// Dialog component not available - using simple button instead
import { User, Star, Calendar, CreditCard, Edit, Trash2, Receipt, Download } from "lucide-react"

// 타입 정의
interface UserProfile {
  id: number;
  name: string;
  customerInputId: string;
  phone: string;
  birthDate: string;
  grade: string;
  points: number;
  joinDate: string;
  totalSpent: number;
  movieCount: number;
}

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

interface Coupon {
  issuedCouponId: number;
  couponName: string;
  couponDescription: string;
  discountType: string;
  discountValue: number;
  minOrderAmount: number;
  maxDiscountAmount: number;
  expiryDate: string;
  issueDate: string;
  usedDate: string | null;
}

interface Review {
  reviewId: number;
  movieId: number;
  customerId: number;
  rating: number;
  content: string;
  createdAt: string;
  updatedAt: string;
  movieTitle?: string;
  moviePoster?: string;
}

export default function MyPage() {
  const { user, isLoggedIn, logout } = useAuthStore()
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [bookings, setBookings] = useState<Booking[]>([])
  const [coupons, setCoupons] = useState<Coupon[]>([])
  const [reviews, setReviews] = useState<Review[]>([])
  const [loading, setLoading] = useState(true)
  const [editingReview, setEditingReview] = useState<number | null>(null)
  const [editReviewText, setEditReviewText] = useState("")
  const [editRating, setEditRating] = useState(0)
  const [selectedReceipt, setSelectedReceipt] = useState<Booking | null>(null)

  const [profileForm, setProfileForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
    phone: "",
    email: "",
  })

  // API 호출 함수들
  const fetchProfile = async () => {
    try {
      // TODO: 실제 사용자 프로필 API 연결 필요
      // 현재는 샘플 데이터 사용
      const sampleProfile: UserProfile = {
        id: 1,
        name: user?.customerInputId || "사용자",
        customerInputId: user?.customerInputId || "",
        phone: "010-1234-5678",
        birthDate: "1990-01-01",
        grade: "골드",
        points: 15420,
        joinDate: "2023-01-15",
        totalSpent: 450000,
        movieCount: 28,
      }
      setProfile(sampleProfile)
      setProfileForm(prev => ({
        ...prev,
        phone: sampleProfile.phone,
      }))
    } catch (error) {
      console.error('프로필 조회 실패:', error)
    }
  }

  const fetchBookings = async () => {
    try {
      // TODO: 실제 예매 내역 API 연결 필요
      const sampleBookings: Booking[] = [
        {
          id: 1,
          movieTitle: "아바타: 물의 길",
          poster: "/placeholder.svg?height=100&width=75",
          showDate: "2024-01-25",
          showTime: "14:30",
          theater: "CGV 강남점 1관",
          seats: ["A1", "A2"],
          totalPrice: 28000,
          paymentMethod: "신용카드",
          cardNumber: "****-****-****-1234",
          status: "예매완료",
          bookingDate: "2024-01-18",
          bookingNumber: "CGV240118001",
          discountAmount: 2800,
          pointsUsed: 0,
        },
      ]
      setBookings(sampleBookings)
    } catch (error) {
      console.error('예매 내역 조회 실패:', error)
    }
  }

  const fetchCoupons = async () => {
    try {
      const token = localStorage.getItem('token')
      if (!token) {
        console.log('토큰이 없어서 샘플 데이터를 사용합니다')
        return
      }

      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/coupons/my-coupons`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      })

      if (!response.ok) {
        throw new Error(`쿠폰 조회 실패: ${response.status}`)
      }

      const couponData = await response.json()
      console.log('쿠폰 데이터:', couponData)
      setCoupons(couponData)
    } catch (error) {
      console.error('쿠폰 조회 실패:', error)
      // 실패 시 샘플 데이터 사용
      setCoupons([])
    }
  }

  const fetchMyReviews = async () => {
    try {
      // TODO: /api/reviews/my API를 사용하여 내 리뷰 조회
      // 현재는 customerId가 필요한데, 실제로는 JWT 토큰에서 추출하거나 API 수정 필요
      const sampleReviews: Review[] = [
        {
          reviewId: 1,
          movieId: 1,
          customerId: 1,
          rating: 5,
          content: "정말 재미있었습니다. 액션 시퀀스가 훌륭했어요!",
          createdAt: "2024-01-15T10:30:00",
          updatedAt: "2024-01-15T10:30:00",
          movieTitle: "탑건: 매버릭",
          moviePoster: "/placeholder.svg?height=150&width=100",
        },
      ]
      setReviews(sampleReviews)
    } catch (error) {
      console.error('리뷰 조회 실패:', error)
    }
  }

  useEffect(() => {
    if (!isLoggedIn) {
      return
    }

    const loadData = async () => {
      setLoading(true)
      try {
        await Promise.all([
          fetchProfile(),
          fetchBookings(),
          fetchCoupons(),
          fetchMyReviews(),
        ])
      } finally {
        setLoading(false)
      }
    }

    loadData()
  }, [isLoggedIn])

  // 핸들러 함수들
  const handleEditReview = (reviewId: number, currentReview: string, currentRating: number) => {
    setEditingReview(reviewId)
    setEditReviewText(currentReview)
    setEditRating(currentRating)
  }

  const handleSaveReview = async () => {
    try {
      const token = localStorage.getItem('token')
      if (!token) throw new Error('토큰이 없습니다')

      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/reviews/${editingReview}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          content: editReviewText,
          rating: editRating,
        }),
      })

      if (!response.ok) {
        throw new Error('리뷰 수정 실패')
      }

      setEditingReview(null)
      alert("리뷰가 수정되었습니다.")
      await fetchMyReviews() // 리뷰 목록 새로고침
    } catch (error) {
      console.error('리뷰 수정 실패:', error)
      alert("리뷰 수정에 실패했습니다.")
    }
  }

  const handleDeleteReview = async (reviewId: number) => {
    if (!confirm("리뷰를 삭제하시겠습니까?")) return

    try {
      const token = localStorage.getItem('token')
      if (!token) throw new Error('토큰이 없습니다')

      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/reviews/${reviewId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      })

      if (!response.ok) {
        throw new Error('리뷰 삭제 실패')
      }

      alert("리뷰가 삭제되었습니다.")
      await fetchMyReviews() // 리뷰 목록 새로고침
    } catch (error) {
      console.error('리뷰 삭제 실패:', error)
      alert("리뷰 삭제에 실패했습니다.")
    }
  }

  const handleCancelBooking = (bookingId: number) => {
    if (confirm("예매를 취소하시겠습니까? 취소 수수료가 발생할 수 있습니다.")) {
      console.log("예매 취소:", bookingId)
      alert("예매가 취소되었습니다.")
    }
  }

  const handleChangeBooking = (bookingId: number) => {
    console.log("예매 변경:", bookingId)
    alert("예매 변경 페이지로 이동합니다.")
  }

  const handleProfileUpdate = () => {
    if (profileForm.newPassword && profileForm.newPassword !== profileForm.confirmPassword) {
      alert("새 비밀번호가 일치하지 않습니다.")
      return
    }
    console.log("회원정보 수정:", profileForm)
    alert("회원정보가 수정되었습니다.")
  }

  const downloadReceipt = (booking: Booking) => {
    console.log("영수증 다운로드:", booking.bookingNumber)
    alert("영수증이 다운로드됩니다.")
  }

  if (!isLoggedIn) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <h1 className="text-2xl font-bold mb-4">로그인이 필요합니다</h1>
        <Button onClick={() => window.location.href = '/'}>홈으로 가기</Button>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <h1 className="text-2xl font-bold mb-4">로딩 중...</h1>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* 사용자 정보 헤더 */}
      <Card className="mb-8 bg-gradient-to-r from-red-500 to-red-600 text-white">
        <CardHeader>
          <div className="flex items-center space-x-6">
            <div className="w-20 h-20 bg-white/20 rounded-full flex items-center justify-center">
              <User className="w-10 h-10 text-white" />
            </div>
            <div className="flex-1">
              <CardTitle className="text-3xl mb-2">{profile?.name}님</CardTitle>
              <div className="flex items-center space-x-4 text-red-100">
                <Badge variant="secondary" className="bg-white/20 text-white border-white/30">
                  {profile?.grade} 회원
                </Badge>
                <span>보유 포인트: {profile?.points.toLocaleString()}P</span>
              </div>
              <div className="mt-2 text-sm text-red-100">
                가입일: {profile?.joinDate} | 총 관람 영화: {profile?.movieCount}편 | 총 이용금액:{" "}
                {profile?.totalSpent.toLocaleString()}원
              </div>
            </div>
          </div>
        </CardHeader>
      </Card>

      <Tabs defaultValue="profile" className="space-y-6">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="profile">회원정보수정</TabsTrigger>
          <TabsTrigger value="bookings">나의 예매내역</TabsTrigger>
          <TabsTrigger value="coupons">보유 쿠폰</TabsTrigger>
          <TabsTrigger value="watched">무비로그</TabsTrigger>
          <TabsTrigger value="reviews">내 평점</TabsTrigger>
        </TabsList>

        {/* 회원정보수정 탭 */}
        <TabsContent value="profile" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>회원정보 수정</CardTitle>
              <CardDescription>개인정보 및 비밀번호를 변경할 수 있습니다.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* 비밀번호 변경 */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold">비밀번호 변경</h3>
                <div className="grid gap-4">
                  <div>
                    <Label htmlFor="currentPassword">현재 비밀번호</Label>
                    <Input
                      id="currentPassword"
                      type="password"
                      value={profileForm.currentPassword}
                      onChange={(e) => setProfileForm((prev) => ({ ...prev, currentPassword: e.target.value }))}
                    />
                  </div>
                  <div>
                    <Label htmlFor="newPassword">새 비밀번호</Label>
                    <Input
                      id="newPassword"
                      type="password"
                      value={profileForm.newPassword}
                      onChange={(e) => setProfileForm((prev) => ({ ...prev, newPassword: e.target.value }))}
                    />
                  </div>
                  <div>
                    <Label htmlFor="confirmPassword">새 비밀번호 확인</Label>
                    <Input
                      id="confirmPassword"
                      type="password"
                      value={profileForm.confirmPassword}
                      onChange={(e) => setProfileForm((prev) => ({ ...prev, confirmPassword: e.target.value }))}
                    />
                  </div>
                </div>
              </div>

              {/* 연락처 정보 변경 */}
              <div className="space-y-4 border-t pt-6">
                <h3 className="text-lg font-semibold">연락처 정보 변경</h3>
                <div className="grid gap-4">
                  <div>
                    <Label htmlFor="phone">휴대폰 번호</Label>
                    <Input
                      id="phone"
                      value={profileForm.phone}
                      onChange={(e) => setProfileForm((prev) => ({ ...prev, phone: e.target.value }))}
                    />
                  </div>
                </div>
              </div>

              <Button onClick={handleProfileUpdate} className="w-full">
                정보 수정
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* 나의 예매내역 탭 */}
        <TabsContent value="bookings" className="space-y-6">
          <div>
            <h2 className="text-xl font-semibold mb-4">나의 예매내역</h2>
            <div className="space-y-4">
              {bookings.length === 0 ? (
                <p className="text-center py-8 text-gray-500">예매 내역이 없습니다.</p>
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
                              <h3 className="font-semibold text-lg mb-2">{booking.movieTitle}</h3>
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
                                  {booking.cardNumber && <span>({booking.cardNumber})</span>}
                                </div>
                              </div>
                            </div>
                            <div className="text-right">
                              <Badge variant={booking.status === "예매완료" ? "default" : "secondary"}>
                                {booking.status}
                              </Badge>
                              <div className="mt-2">
                                <div className="text-lg font-semibold">{booking.totalPrice.toLocaleString()}원</div>
                                {booking.discountAmount > 0 && (
                                  <div className="text-sm text-red-600">
                                    할인: -{booking.discountAmount.toLocaleString()}원
                                  </div>
                                )}
                                {booking.pointsUsed > 0 && (
                                  <div className="text-sm text-blue-600">
                                    포인트: -{booking.pointsUsed.toLocaleString()}P
                                  </div>
                                )}
                              </div>
                              <div className="mt-4 space-y-2">
                                <div className="flex space-x-2">
                                  <Button size="sm" variant="outline" onClick={() => downloadReceipt(booking)}>
                                    <Receipt className="w-4 h-4 mr-1" />
                                    영수증
                                  </Button>
                                </div>
                                {booking.status === "예매완료" && (
                                  <div className="flex space-x-2">
                                    <Button size="sm" variant="outline" onClick={() => handleChangeBooking(booking.id)}>
                                      예매변경
                                    </Button>
                                    <Button
                                      size="sm"
                                      variant="destructive"
                                      onClick={() => handleCancelBooking(booking.id)}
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
        </TabsContent>

        {/* 보유 쿠폰 탭 */}
        <TabsContent value="coupons" className="space-y-6">
          <div>
            <h2 className="text-xl font-semibold mb-4">보유 쿠폰</h2>

            {/* 사용 가능한 쿠폰 */}
            <div className="mb-8">
              <h3 className="text-lg font-medium mb-4">사용 가능한 쿠폰</h3>
              <div className="grid gap-4">
                {coupons
                  .filter((coupon) => !coupon.usedDate)
                  .map((coupon) => (
                    <Card key={coupon.issuedCouponId} className="border-green-200 bg-green-50">
                      <CardHeader>
                        <div className="flex items-center justify-between">
                          <CardTitle className="text-lg">{coupon.couponName}</CardTitle>
                          <Badge variant="default" className="bg-green-600">
                            {coupon.discountType === 'PERCENTAGE' ? `${coupon.discountValue}%` : `${coupon.discountValue}원`}
                          </Badge>
                        </div>
                        <CardDescription>{coupon.couponDescription}</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="flex items-center justify-between">
                          <div className="text-sm text-gray-600">
                            <div>발급일: {coupon.issueDate}</div>
                            <div>유효기간: {coupon.expiryDate}까지</div>
                            {coupon.minOrderAmount > 0 && <div>최소 주문금액: {coupon.minOrderAmount.toLocaleString()}원</div>}
                          </div>
                          <Button size="sm" onClick={() => console.log("쿠폰 사용:", coupon.issuedCouponId)}>
                            사용하기
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                {coupons.filter((coupon) => !coupon.usedDate).length === 0 && (
                  <p className="text-center py-8 text-gray-500">사용 가능한 쿠폰이 없습니다.</p>
                )}
              </div>
            </div>

            {/* 사용 완료된 쿠폰 */}
            <div>
              <h3 className="text-lg font-medium mb-4">사용 완료된 쿠폰</h3>
              <div className="grid gap-4">
                {coupons
                  .filter((coupon) => coupon.usedDate)
                  .map((coupon) => (
                    <Card key={coupon.issuedCouponId} className="opacity-60 border-gray-200 bg-gray-50">
                      <CardHeader>
                        <div className="flex items-center justify-between">
                          <CardTitle className="text-lg">{coupon.couponName}</CardTitle>
                          <Badge variant="outline">사용완료</Badge>
                        </div>
                        <CardDescription>{coupon.couponDescription}</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="text-sm text-gray-600">
                          <div>발급일: {coupon.issueDate}</div>
                          <div>사용일: {coupon.usedDate}</div>
                          <div>유효기간: {coupon.expiryDate}까지</div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                {coupons.filter((coupon) => coupon.usedDate).length === 0 && (
                  <p className="text-center py-8 text-gray-500">사용 완료된 쿠폰이 없습니다.</p>
                )}
              </div>
            </div>
          </div>
        </TabsContent>

        {/* 무비로그 탭 */}
        <TabsContent value="watched" className="space-y-6">
          <div>
            <h2 className="text-xl font-semibold mb-4">관람한 영화 ({reviews.length}편)</h2>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {reviews.map((review) => (
                <Card key={review.reviewId} className="overflow-hidden">
                  <div className="relative">
                    <img
                      src={review.moviePoster || "/placeholder.svg"}
                      alt={review.movieTitle}
                      className="w-full h-64 object-cover"
                    />
                    <div className="absolute top-2 right-2">
                      <Badge variant="secondary" className="bg-black/70 text-white">
                        액션
                      </Badge>
                    </div>
                  </div>
                  <CardContent className="p-4">
                    <h3 className="font-semibold mb-2 line-clamp-2">{review.movieTitle}</h3>
                    <div className="flex justify-center mb-2">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star
                          key={star}
                          className={`w-4 h-4 ${
                            star <= review.rating ? "fill-yellow-400 text-yellow-400" : "text-gray-300"
                          }`}
                        />
                      ))}
                    </div>
                    <div className="text-sm text-gray-600 text-center">
                      <div>서울 시네마</div>
                      <div>{new Date(review.createdAt).toLocaleDateString()}</div>
                    </div>
                  </CardContent>
                </Card>
              ))}
              {reviews.length === 0 && (
                <div className="col-span-full text-center py-8 text-gray-500">
                  관람한 영화가 없습니다.
                </div>
              )}
            </div>
          </div>
        </TabsContent>

        {/* 내 평점 탭 */}
        <TabsContent value="reviews" className="space-y-6">
          <div>
            <h2 className="text-xl font-semibold mb-4">내가 작성한 평점 ({reviews.length}개)</h2>
            <div className="space-y-4">
              {reviews.map((review) => (
                <Card key={review.reviewId}>
                  <CardContent className="p-6">
                    <div className="flex items-start space-x-4">
                      <img
                        src={review.moviePoster || "/placeholder.svg"}
                        alt={review.movieTitle}
                        className="w-20 h-28 object-cover rounded"
                      />
                      <div className="flex-1">
                        <div className="flex items-start justify-between mb-3">
                          <div>
                            <h3 className="font-semibold text-lg">{review.movieTitle}</h3>
                            <div className="flex items-center space-x-2 mt-1">
                              <div className="flex">
                                {[1, 2, 3, 4, 5].map((star) => (
                                  <Star
                                    key={star}
                                    className={`w-4 h-4 ${
                                      editingReview === review.reviewId
                                        ? star <= editRating
                                          ? "fill-yellow-400 text-yellow-400 cursor-pointer"
                                          : "text-gray-300 cursor-pointer"
                                        : star <= review.rating
                                          ? "fill-yellow-400 text-yellow-400"
                                          : "text-gray-300"
                                    }`}
                                    onClick={() => editingReview === review.reviewId && setEditRating(star)}
                                  />
                                ))}
                              </div>
                              <span className="text-sm text-gray-500">{new Date(review.createdAt).toLocaleDateString()}</span>
                              <Badge variant="outline">액션</Badge>
                            </div>
                          </div>
                          <div className="flex space-x-2">
                            {editingReview === review.reviewId ? (
                              <>
                                <Button size="sm" onClick={handleSaveReview}>
                                  저장
                                </Button>
                                <Button size="sm" variant="outline" onClick={() => setEditingReview(null)}>
                                  취소
                                </Button>
                              </>
                            ) : (
                              <>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => handleEditReview(review.reviewId, review.content, review.rating)}
                                >
                                  <Edit className="w-4 h-4" />
                                </Button>
                                <Button size="sm" variant="outline" onClick={() => handleDeleteReview(review.reviewId)}>
                                  <Trash2 className="w-4 h-4" />
                                </Button>
                              </>
                            )}
                          </div>
                        </div>
                        {editingReview === review.reviewId ? (
                          <Textarea
                            value={editReviewText}
                            onChange={(e) => setEditReviewText(e.target.value)}
                            rows={3}
                            placeholder="영화에 대한 감상을 작성해주세요..."
                          />
                        ) : (
                          <p className="text-gray-700">{review.content}</p>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
              {reviews.length === 0 && (
                <p className="text-center py-8 text-gray-500">작성한 리뷰가 없습니다.</p>
              )}
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
} 