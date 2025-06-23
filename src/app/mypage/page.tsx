"use client";

import { useState, useEffect } from "react";
import { useAuthStore } from "@/stores/authStore";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

import {
  User,
  Star,
  Calendar,
  CreditCard,
  Edit,
  Trash2,
} from "lucide-react";
import {
  CustomerProfile,
  CustomerUpdateRequest,
  Coupon,
  Review,
  Booking as ApiBooking,
  WatchedMovie as ApiWatchedMovie,
} from "@/types/member/profile";
import {
  profileAPI,
  couponAPI,
  reviewAPI,
  bookingAPI,
  movieLogAPI,
} from "@/lib/api/profile";

// 예매 타입은 기존 그대로 유지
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

// 관람 영화 타입
interface WatchedMovie {
  id: number;
  movieName: string;
  poster: string;
  watchDate: string;
  rating: number;
  review: string;
  theater: string;
  genre: string;
  reviewId?: number;
  starRating?: number;
  reviewContent?: string;
  hasReview: boolean;
}

export default function MyPage() {
  const { user, isLoggedIn, logout, checkAuthStatus, updateUserInfo } =
    useAuthStore();
  const [profile, setProfile] = useState<CustomerProfile | null>(null);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [watchedMovies, setWatchedMovies] = useState<WatchedMovie[]>([]);
  const [apiWatchedMovies, setApiWatchedMovies] = useState<ApiWatchedMovie[]>(
    []
  );
  const [loading, setLoading] = useState(true);
  const [editingReview, setEditingReview] = useState<number | null>(null);
  const [editReviewText, setEditReviewText] = useState("");
  const [editRating, setEditRating] = useState(0);

  // 무비로그 리뷰 모달 상태
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [currentMovie, setCurrentMovie] = useState<WatchedMovie | null>(null);
  const [modalRating, setModalRating] = useState(0);
  const [modalReviewText, setModalReviewText] = useState("");

  // 컴포넌트 마운트 시 인증 상태 확인
  useEffect(() => {
    checkAuthStatus();
    console.log("MyPage - Auth status:", { user, isLoggedIn }); // 디버깅용
  }, []);

  const [profileForm, setProfileForm] = useState<CustomerUpdateRequest>({
    currentPassword: "",
    newPassword: "",
    customerName: "",
    phone: "",
    birthDate: "",
  });

  const [confirmPassword, setConfirmPassword] = useState("");

  // API 호출 함수들
  const fetchProfile = async () => {
    try {
      console.log("프로필 API 호출 시작...");
      const profileData = await profileAPI.getProfile();
      console.log("프로필 데이터 받음:", profileData);
      setProfile(profileData);
      setProfileForm((prev) => ({
        ...prev,
        customerName: profileData.customerName,
        phone: profileData.phone,
        birthDate: profileData.birthDate,
      }));
    } catch (error) {
      console.error("프로필 조회 실패:", error);

      // 토큰 확인
      const token = localStorage.getItem("token");
      console.log("현재 토큰:", token ? "있음" : "없음");

      // 프로필 로딩 실패 시 에러 처리 (로그아웃하지 않음)
      console.error("프로필 로딩 실패:", error);
      // 401 인증 오류인 경우에만 로그아웃
      const errorMessage =
        error instanceof Error ? error.message : String(error);
      if (errorMessage.includes("401")) {
        logout();
        alert("로그인 정보가 만료되었습니다. 다시 로그인해주세요.");
      } else {
        // 다른 오류인 경우 에러 상태만 표시
        alert(
          "프로필 정보를 불러오는데 실패했습니다. 페이지를 새로고침해주세요."
        );
      }
    }
  };

  const fetchBookings = async () => {
    try {
      console.log("예매내역 API 호출 시작...");
      const token = localStorage.getItem("token");
      console.log("현재 토큰:", token ? "있음" : "없음");

      const bookingData = await bookingAPI.getMyBookings();
      console.log("예매내역 데이터 받음:", bookingData);

      // API 데이터를 UI 형식에 맞게 변환
      const transformedBookings: Booking[] = bookingData.map((booking) => ({
        id: booking.bookingId,
        movieTitle: booking.movieTitle,
        poster: "/placeholder.svg?height=100&width=75", // TODO: 실제 포스터 URL 연결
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
    } catch (error) {
      console.error("예매 내역 조회 실패:", error);
      setBookings([]); // 실패 시 빈 배열
    }
  };

  const fetchCoupons = async () => {
    try {
      console.log("쿠폰 API 호출 시작...");
      const token = localStorage.getItem("token");
      console.log("현재 토큰:", token ? "있음" : "없음");

      const couponData = await couponAPI.getMyCoupons();
      console.log("쿠폰 데이터 받음:", couponData);
      console.log("쿠폰 개수:", couponData.length);
      setCoupons(couponData);
    } catch (error) {
      console.error("쿠폰 조회 실패:", error);
      const errorMessage =
        error instanceof Error ? error.message : String(error);
      console.error("쿠폰 API 에러 메시지:", errorMessage);
      setCoupons([]);
    }
  };

  const fetchMyReviews = async () => {
    try {
      const reviewData = await reviewAPI.getMyReviews();
      setReviews(reviewData);
    } catch (error) {
      console.error("리뷰 조회 실패:", error);
      setReviews([]); // 실패 시 빈 배열
    }
  };

  const fetchWatchedMovies = async () => {
    try {
      console.log("무비로그 API 호출 시작...");
      const token = localStorage.getItem("token");
      console.log("현재 토큰:", token ? "있음" : "없음");

      const watchedData = await movieLogAPI.getWatchedMovies();
      console.log("무비로그 데이터 받음:", watchedData);
      setApiWatchedMovies(watchedData);

      // API 데이터를 UI 형식에 맞게 변환
      const transformedWatched: WatchedMovie[] = watchedData.map((movie) => ({
        id: movie.movieId,
        movieName: movie.title,
        poster: movie.poster,
        watchDate: movie.watchDate,
        rating: movie.starRating || 0,
        review: movie.reviewContent || "",
        theater: movie.theater,
        genre: movie.genre,
        reviewId: movie.reviewId,
        starRating: movie.starRating,
        reviewContent: movie.reviewContent,
        hasReview: movie.hasReview,
      }));

      setWatchedMovies(transformedWatched);
    } catch (error) {
      console.error("무비로그 조회 실패:", error);
      setWatchedMovies([]); // 실패 시 빈 배열
    }
  };

  useEffect(() => {
    if (!isLoggedIn) {
      return;
    }

    const loadData = async () => {
      setLoading(true);
      try {
        await Promise.all([
          fetchProfile(),
          fetchBookings(),
          fetchCoupons(),
          fetchMyReviews(),
          fetchWatchedMovies(),
        ]);
      } catch (error) {
        console.error("데이터 로딩 실패:", error);
        // 프로필 로딩에 실패하면 에러 상태 표시
      }
      setLoading(false);
    };

    loadData();
  }, [isLoggedIn]);

  const handleEditReview = (
    reviewId: number,
    currentReview: string,
    currentRating: number
  ) => {
    setEditingReview(reviewId);
    setEditReviewText(currentReview);
    setEditRating(currentRating);
  };

  const handleSaveReview = async () => {
    if (!editingReview) return;

    try {
      await reviewAPI.updateReview(editingReview, editRating, editReviewText);

      // 내 평점과 무비로그 모두 다시 불러오기
      await Promise.all([
        fetchMyReviews(),
        fetchWatchedMovies()
      ]);

      setEditingReview(null);
      setEditReviewText("");
      setEditRating(0);

      alert("리뷰가 수정되었습니다.");
    } catch (error) {
      console.error("리뷰 수정 실패:", error);
      alert("리뷰 수정에 실패했습니다.");
    }
  };

  const handleDeleteReview = async (reviewId: number) => {
    if (!confirm("정말로 이 리뷰를 삭제하시겠습니까?")) {
      return;
    }

    try {
      await reviewAPI.deleteReview(reviewId);
      // 내 평점과 무비로그 모두 다시 불러오기
      await Promise.all([
        fetchMyReviews(),
        fetchWatchedMovies()
      ]);
      alert("리뷰가 삭제되었습니다.");
    } catch (error) {
      console.error("리뷰 삭제 실패:", error);
      alert("리뷰 삭제에 실패했습니다.");
    }
  };

  const handleCancelBooking = async (bookingId: number) => {
    if (confirm("예매를 취소하시겠습니까? 취소 수수료가 발생할 수 있습니다.")) {
      try {
        // bookingId는 실제로는 paymentId입니다 (백엔드 구조상)
        await bookingAPI.cancelBooking(bookingId);
        alert("예매가 취소되었습니다.");
        
        // 예매 내역 다시 불러오기
        await fetchBookings();
      } catch (error) {
        console.error("예매 취소 실패:", error);
        alert(error instanceof Error ? error.message : "예매 취소에 실패했습니다.");
      }
    }
  };

  // 무비로그 리뷰 관련 핸들러
  const handleOpenReviewModal = (movie: WatchedMovie) => {
    setCurrentMovie(movie);
    setModalRating(movie.starRating || 0);
    setModalReviewText(movie.reviewContent || "");
    setShowReviewModal(true);
  };

  const handleCloseReviewModal = () => {
    setShowReviewModal(false);
    setCurrentMovie(null);
    setModalRating(0);
    setModalReviewText("");
  };

  const handleSaveMovieReview = async () => {
    if (!currentMovie || !profile) return;

    try {
      if (currentMovie.hasReview && currentMovie.reviewId) {
        // 리뷰 수정
        await reviewAPI.updateReview(currentMovie.reviewId, modalRating, modalReviewText);
      } else {
        // 리뷰 작성
        await reviewAPI.createMovieReview(currentMovie.id, profile.customerId, modalRating, modalReviewText);
      }
      
      // 무비로그와 내 평점 모두 다시 불러오기
      await Promise.all([
        fetchWatchedMovies(),
        fetchMyReviews()
      ]);
      handleCloseReviewModal();
      alert(currentMovie.hasReview ? "리뷰가 수정되었습니다." : "리뷰가 작성되었습니다.");
    } catch (error) {
      console.error("리뷰 저장 실패:", error);
      alert("리뷰 저장에 실패했습니다.");
    }
  };

  const handleDeleteMovieReview = async (movie: WatchedMovie) => {
    if (!movie.reviewId || !confirm("정말로 이 리뷰를 삭제하시겠습니까?")) {
      return;
    }

    try {
      await reviewAPI.deleteReview(movie.reviewId);
      // 무비로그와 내 평점 모두 다시 불러오기
      await Promise.all([
        fetchWatchedMovies(),
        fetchMyReviews()
      ]);
      alert("리뷰가 삭제되었습니다.");
    } catch (error) {
      console.error("리뷰 삭제 실패:", error);
      alert("리뷰 삭제에 실패했습니다.");
    }
  };

  const handleProfileUpdate = async () => {
    // 폼 검증
    if (
      profileForm.newPassword &&
      profileForm.newPassword !== confirmPassword
    ) {
      alert("새 비밀번호가 일치하지 않습니다.");
      return;
    }

    try {
      await profileAPI.updateProfile(profileForm);
      alert("회원정보가 성공적으로 수정되었습니다.");
      // 수정 후 최신 프로필 다시 불러오기
      await fetchProfile();

      // 헤더의 사용자 이름 즉시 업데이트
      if (profileForm.customerName) {
        // Zustand 스토어 업데이트
        updateUserInfo({ customerName: profileForm.customerName });

        // localStorage의 사용자 정보도 업데이트
        const currentUser = JSON.parse(localStorage.getItem("user") || "{}");
        const updatedUser = {
          ...currentUser,
          customerName: profileForm.customerName,
        };
        localStorage.setItem("user", JSON.stringify(updatedUser));
      }
    } catch (error) {
      console.error("회원정보 수정 실패:", error);
      alert(
        error instanceof Error ? error.message : "회원정보 수정에 실패했습니다."
      );
    }
  };



  if (!isLoggedIn) {
    console.log(
      "MyPage - Not logged in, user:",
      user,
      "isLoggedIn:",
      isLoggedIn
    ); // 디버깅용
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <h1 className="text-2xl font-bold mb-4">로그인이 필요합니다</h1>
        <p className="text-gray-600 mb-4">
          마이페이지를 이용하려면 로그인해주세요.
        </p>
        <div className="space-x-4">
          <Button onClick={() => (window.location.href = "/")}>
            홈으로 가기
          </Button>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="animate-spin rounded-full h-24 w-24 border-t-2 border-b-2 border-gray-900"></div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <h1 className="text-2xl font-bold mb-4">프로필을 불러올 수 없습니다</h1>
        <Button onClick={() => (window.location.href = "/")}>
          홈으로 가기
        </Button>
      </div>
    );
  }

  // 영화 정보를 계산 (실제로는 백엔드에서 제공해야 함)
  const movieCount = reviews.length + watchedMovies.length;
  const totalSpent = bookings.reduce(
    (sum, booking) => sum + booking.totalPrice,
    0
  );

  return (
    <div className="min-h-screen bg-gray-50">
      <main className="container mx-auto px-4 py-8">
        {/* 사용자 정보 헤더 */}
        <Card className="mb-8 bg-gradient-to-r from-red-500 to-red-600 text-white">
          <CardHeader>
            <div className="flex items-center space-x-6">
              <div className="w-20 h-20 bg-white/20 rounded-full flex items-center justify-center">
                <User className="w-10 h-10 text-white" />
              </div>
              <div className="flex-1">
                <CardTitle className="text-3xl mb-2">
                  {profile.customerName}님
                </CardTitle>
                <div className="flex items-center space-x-4 text-red-100">
                  <Badge
                    variant="secondary"
                    className="bg-white/20 text-white border-white/30"
                  >
                    {profile.levelName} 회원
                  </Badge>
                  <span>
                    보유 포인트: {profile.points?.toLocaleString() || 0}P
                  </span>
                </div>
                <div className="mt-2 text-sm text-red-100">
                  가입일: {new Date(profile.joinDate).toLocaleDateString()} | 총
                  관람 영화: {movieCount}편 | 총 이용금액:{" "}
                  {totalSpent.toLocaleString()}원
                </div>
              </div>
            </div>
          </CardHeader>
        </Card>

        <Tabs defaultValue="bookings" className="space-y-6">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="bookings">나의 예매내역</TabsTrigger>
            <TabsTrigger value="profile">회원정보수정</TabsTrigger>
            <TabsTrigger value="coupons">보유 쿠폰</TabsTrigger>
            <TabsTrigger value="watched">무비로그</TabsTrigger>
            <TabsTrigger value="reviews">내 평점</TabsTrigger>
          </TabsList>

          {/* 회원정보수정 탭 */}
          <TabsContent value="profile" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>회원정보 수정</CardTitle>
                <CardDescription>
                  개인정보 및 비밀번호를 변경할 수 있습니다.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* 기본 정보 변경 */}
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold">기본 정보</h3>
                  <div className="grid gap-4">
                    <div>
                      <Label htmlFor="customerName">이름</Label>
                      <Input
                        id="customerName"
                        value={profileForm.customerName || ""}
                        onChange={(e) =>
                          setProfileForm((prev) => ({
                            ...prev,
                            customerName: e.target.value,
                          }))
                        }
                        placeholder="이름을 입력하세요"
                      />
                    </div>
                    <div>
                      <Label htmlFor="birthDate">생년월일</Label>
                      <Input
                        id="birthDate"
                        type="date"
                        value={profileForm.birthDate || ""}
                        onChange={(e) =>
                          setProfileForm((prev) => ({
                            ...prev,
                            birthDate: e.target.value,
                          }))
                        }
                      />
                    </div>
                  </div>
                </div>

                {/* 비밀번호 변경 */}
                <div className="space-y-4 border-t pt-6">
                  <h3 className="text-lg font-semibold">비밀번호 변경</h3>
                  <div className="grid gap-4">
                    <div>
                      <Label htmlFor="currentPassword">현재 비밀번호</Label>
                      <Input
                        id="currentPassword"
                        type="password"
                        value={profileForm.currentPassword || ""}
                        onChange={(e) =>
                          setProfileForm((prev) => ({
                            ...prev,
                            currentPassword: e.target.value,
                          }))
                        }
                        placeholder="비밀번호 변경 시 입력"
                      />
                    </div>
                    <div>
                      <Label htmlFor="newPassword">새 비밀번호</Label>
                      <Input
                        id="newPassword"
                        type="password"
                        value={profileForm.newPassword || ""}
                        onChange={(e) =>
                          setProfileForm((prev) => ({
                            ...prev,
                            newPassword: e.target.value,
                          }))
                        }
                        placeholder="새 비밀번호 입력"
                      />
                    </div>
                    <div>
                      <Label htmlFor="confirmPassword">새 비밀번호 확인</Label>
                      <Input
                        id="confirmPassword"
                        type="password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="새 비밀번호 다시 입력"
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
                        value={profileForm.phone || ""}
                        onChange={(e) =>
                          setProfileForm((prev) => ({
                            ...prev,
                            phone: e.target.value,
                          }))
                        }
                        placeholder="010-1234-5678"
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
                                <div className="mt-4">
                                  {booking.status === "예매완료" && (
                                    <Button
                                      size="sm"
                                      variant="destructive"
                                      onClick={() =>
                                        handleCancelBooking(booking.id)
                                      }
                                    >
                                      예매취소
                                    </Button>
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
                  {coupons.filter(
                    (coupon) => new Date(coupon.endDate) >= new Date()
                  ).length === 0 ? (
                    <p className="text-center py-8 text-gray-500">
                      사용 가능한 쿠폰이 없습니다.
                    </p>
                  ) : (
                    coupons
                      .filter(
                        (coupon) => new Date(coupon.endDate) >= new Date()
                      )
                      .map((coupon) => (
                        <Card
                          key={coupon.couponId}
                          className="border-green-200 bg-green-50"
                        >
                          <CardHeader>
                            <div className="flex items-center justify-between">
                              <CardTitle className="text-lg">
                                {coupon.couponName}
                              </CardTitle>
                              <Badge variant="default" className="bg-green-600">
                                사용가능
                              </Badge>
                            </div>
                            <CardDescription>
                              {coupon.couponDescription}
                            </CardDescription>
                          </CardHeader>
                          <CardContent>
                            <div className="flex items-center justify-between">
                              <div className="text-sm text-gray-600">
                                <div>
                                  발급일:{" "}
                                  {new Date(
                                    coupon.startDate
                                  ).toLocaleDateString()}
                                </div>
                                <div>
                                  유효기간:{" "}
                                  {new Date(
                                    coupon.endDate
                                  ).toLocaleDateString()}
                                  까지
                                </div>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      ))
                  )}
                </div>
              </div>

              {/* 사용 완료된 쿠폰 */}
              <div>
                <h3 className="text-lg font-medium mb-4">만료된 쿠폰</h3>
                <div className="grid gap-4">
                  {coupons.filter(
                    (coupon) => new Date(coupon.endDate) < new Date()
                  ).length === 0 ? (
                    <p className="text-center py-8 text-gray-500">
                      만료된 쿠폰이 없습니다.
                    </p>
                  ) : (
                    coupons
                      .filter((coupon) => new Date(coupon.endDate) < new Date())
                      .map((coupon) => (
                        <Card
                          key={coupon.couponId}
                          className="opacity-60 border-gray-200 bg-gray-50"
                        >
                          <CardHeader>
                            <div className="flex items-center justify-between">
                              <CardTitle className="text-lg">
                                {coupon.couponName}
                              </CardTitle>
                              <Badge variant="outline">만료</Badge>
                            </div>
                            <CardDescription>
                              {coupon.couponDescription}
                            </CardDescription>
                          </CardHeader>
                          <CardContent>
                            <div className="text-sm text-gray-600">
                              <div>
                                발급일:{" "}
                                {new Date(
                                  coupon.startDate
                                ).toLocaleDateString()}
                              </div>
                              <div>
                                만료일:{" "}
                                {new Date(coupon.endDate).toLocaleDateString()}
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      ))
                  )}
                </div>
              </div>
            </div>
          </TabsContent>

          {/* 무비로그 탭 */}
          <TabsContent value="watched" className="space-y-6">
            <div>
              <h2 className="text-xl font-semibold mb-4">
                관람한 영화 ({watchedMovies.length}편)
              </h2>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {watchedMovies.map((movie) => (
                  <Card key={movie.id} className="overflow-hidden">
                    <div className="relative">
                      <img
                        src={movie.poster || "/placeholder.svg"}
                        alt={movie.movieName}
                        className="w-full h-64 object-cover"
                      />
                      <div className="absolute top-2 right-2">
                        <Badge
                          variant="secondary"
                          className="bg-black/70 text-white"
                        >
                          {movie.genre}
                        </Badge>
                      </div>
                    </div>
                    <CardContent className="p-4">
                      <h3 className="font-semibold mb-2 line-clamp-2">
                        {movie.movieName}
                      </h3>
                      
                      {movie.hasReview ? (
                        <div className="mb-3">
                          <div className="flex justify-center mb-2">
                            {[1, 2, 3, 4, 5].map((star) => (
                              <Star
                                key={star}
                                className={`w-4 h-4 ${
                                  star <= (movie.starRating || 0)
                                    ? "fill-yellow-400 text-yellow-400"
                                    : "text-gray-300"
                                }`}
                              />
                            ))}
                          </div>
                          {movie.reviewContent && (
                            <p className="text-xs text-gray-600 text-center line-clamp-2 mb-2">
                              {movie.reviewContent}
                            </p>
                          )}
                          <div className="flex justify-center gap-2">
                            <button
                              onClick={() => handleOpenReviewModal(movie)}
                              className="text-xs text-blue-600 hover:text-blue-800"
                            >
                              수정
                            </button>
                            <button
                              onClick={() => handleDeleteMovieReview(movie)}
                              className="text-xs text-red-600 hover:text-red-800"
                            >
                              삭제
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="mb-3 text-center">
                          <div className="flex justify-center mb-2">
                            {[1, 2, 3, 4, 5].map((star) => (
                              <Star key={star} className="w-4 h-4 text-gray-300" />
                            ))}
                          </div>
                          <button
                            onClick={() => handleOpenReviewModal(movie)}
                            className="text-sm text-blue-600 hover:text-blue-800 font-medium"
                          >
                            리뷰 작성하기
                          </button>
                        </div>
                      )}
                      
                      <div className="text-sm text-gray-600 text-center">
                        <div>{movie.theater}</div>
                        <div>{movie.watchDate}</div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
                {watchedMovies.length === 0 && (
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
              <h2 className="text-xl font-semibold mb-4">
                내가 작성한 평점 ({reviews.length}개)
              </h2>
              <div className="space-y-4">
                {reviews.length === 0 ? (
                  <p className="text-center py-8 text-gray-500">
                    작성한 리뷰가 없습니다.
                  </p>
                ) : (
                  reviews.map((review) => (
                    <Card key={review.reviewId}>
                      <CardContent className="p-6">
                        <div className="flex items-start space-x-4">
                          <img
                            src="/placeholder.svg"
                            alt={review.movieName}
                            className="w-20 h-28 object-cover rounded"
                          />
                          <div className="flex-1">
                            <div className="flex items-start justify-between mb-3">
                              <div>
                                <h3 className="font-semibold text-lg">
                                  {review.movieName}
                                </h3>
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
                                            : star <= review.starRating
                                            ? "fill-yellow-400 text-yellow-400"
                                            : "text-gray-300"
                                        }`}
                                        onClick={() =>
                                          editingReview === review.reviewId &&
                                          setEditRating(star)
                                        }
                                      />
                                    ))}
                                  </div>
                                  <span className="text-sm text-gray-500">
                                    {new Date(
                                      review.dateCreated
                                    ).toLocaleDateString()}
                                  </span>
                                  <Badge variant="outline">영화</Badge>
                                </div>
                              </div>
                              <div className="flex space-x-2">
                                {editingReview === review.reviewId ? (
                                  <>
                                    <Button
                                      size="sm"
                                      onClick={handleSaveReview}
                                    >
                                      저장
                                    </Button>
                                    <Button
                                      size="sm"
                                      variant="outline"
                                      onClick={() => setEditingReview(null)}
                                    >
                                      취소
                                    </Button>
                                  </>
                                ) : (
                                  <>
                                    <Button
                                      size="sm"
                                      variant="outline"
                                      onClick={() =>
                                        handleEditReview(
                                          review.reviewId,
                                          review.contentDesc,
                                          review.starRating
                                        )
                                      }
                                    >
                                      <Edit className="w-4 h-4" />
                                    </Button>
                                    <Button
                                      size="sm"
                                      variant="outline"
                                      onClick={() =>
                                        handleDeleteReview(review.reviewId)
                                      }
                                    >
                                      <Trash2 className="w-4 h-4" />
                                    </Button>
                                  </>
                                )}
                              </div>
                            </div>
                            {editingReview === review.reviewId ? (
                              <Textarea
                                value={editReviewText}
                                onChange={(e) =>
                                  setEditReviewText(e.target.value)
                                }
                                rows={3}
                                placeholder="영화에 대한 감상을 작성해주세요..."
                              />
                            ) : (
                              <p className="text-gray-700">
                                {review.contentDesc}
                              </p>
                            )}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))
                )}
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </main>

      {/* 리뷰 작성/수정 모달 */}
      {showReviewModal && currentMovie && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">
                {currentMovie.hasReview ? "리뷰 수정" : "리뷰 작성"}
              </h3>
              <button
                onClick={handleCloseReviewModal}
                className="text-gray-400 hover:text-gray-600"
              >
                ✕
              </button>
            </div>
            
            <div className="mb-4">
              <h4 className="font-medium mb-2">{currentMovie.movieName}</h4>
              <div className="text-sm text-gray-600">
                {currentMovie.watchDate} • {currentMovie.theater}
              </div>
            </div>

            <div className="mb-4">
              <label className="block text-sm font-medium mb-2">별점</label>
              <div className="flex justify-center gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    onClick={() => setModalRating(star)}
                    className="focus:outline-none"
                  >
                    <Star
                      className={`w-8 h-8 transition-colors ${
                        star <= modalRating
                          ? "fill-yellow-400 text-yellow-400"
                          : "text-gray-300 hover:text-yellow-200"
                      }`}
                    />
                  </button>
                ))}
              </div>
              <div className="text-center mt-1 text-sm text-gray-600">
                {modalRating}/5
              </div>
            </div>

            <div className="mb-6">
              <label className="block text-sm font-medium mb-2">리뷰</label>
              <Textarea
                value={modalReviewText}
                onChange={(e) => setModalReviewText(e.target.value)}
                placeholder="영화에 대한 감상을 작성해주세요..."
                rows={4}
                className="w-full"
              />
            </div>

            <div className="flex gap-3">
              <Button
                onClick={handleSaveMovieReview}
                disabled={modalRating === 0}
                className="flex-1"
              >
                {currentMovie.hasReview ? "수정" : "작성"}
              </Button>
              <Button
                onClick={handleCloseReviewModal}
                variant="outline"
                className="flex-1"
              >
                취소
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
