"use client";
//const [isLoggedIn, setIsLoggedIn] = useState(true); 이거 임의로 true로함.
import { useState, useEffect, useCallback } from "react";
import { useSearchParams } from "next/navigation";

import AllMoviesSchedule from "@/components/movie/all-movies-schedule";
import SeatSelection from "@/components/booking/seat-selection";
import PaymentPage from "@/components/booking/payment-page";
import LoginModal from "@/components/auth/login-modal";
import SignupModal from "@/components/auth/signup-modal";
import GuestBookingModal from "@/components/auth/guest-booking-modal";
import GuestBookingCheckModal from "@/components/auth/guest-booking-check-modal";
import type { Movie, Genre } from "@/types/movie/Movie";
import type { Schedule } from "@/types/theater/Schedule";
import type { Seat } from "@/types/theater/Seat";
import { useAuthStore } from "@/stores/authStore";
// import { sampleSchedules } from "@/types/theater/Schedule";
// import { sampleMovies } from "@/types/movie/Movie";

// const generateSeats = (totalSeats: number): Seat[] => {
//   const seats: Seat[] = [];
//   const rows = ["A", "B", "C", "D", "E", "F", "G", "H", "I", "J", "K", "L"];
//   const seatsPerRow = Math.ceil(totalSeats / rows.length);
//
//   for (let i = 0; i < rows.length; i++) {
//     const currentRowSeats = Math.min(seatsPerRow, totalSeats - seats.length);
//     if (currentRowSeats <= 0) break;
//
//     for (let j = 1; j <= currentRowSeats; j++) {
//       seats.push({
//         seatId: i * seatsPerRow + j,
//         rowNumber: i + 1,
//         columnNumber: j,
//         isBooked: Math.random() < 0.15 ? "Y" : "N",
//         isSelected: false,
//       });
//     }
//   }
//
//   return seats;
// };
//
// type MovieWithGenres = {
//   movie: Movie;
//   genres: Genre[];
// };

export default function BookingPage() {
  const { user } = useAuthStore();
  const searchParams = useSearchParams();

  const [isLoggedIn, setIsLoggedIn] = useState(true);
  const [moviesWithGenres, setMoviesWithGenres] = useState<Movie[]>([]);
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMovies = async () => {
      try {
        setLoading(true);
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_BASE_URL}/schedule/now-showing`
        );
        const data: { movie: Movie; genres: Genre[] }[] = await res.json();
        const movie_list = data.map((item) => {
          item.movie.genres = item.genres;
          return item.movie;
        });
        console.log("////////");
        console.log(movie_list);
        console.log("///////////");
        setMoviesWithGenres(movie_list);
        /**
         * data는 리스트
         * {movie, genre[]}
         * ->
         * movie << 요기 안에 genre를 삽입
         */
        console.log("받은 영화 리스트:", data);
        console.log("//////");
        console.log("asdf", schedules);
      } catch (error) {
        console.error("영화 목록 로드 실패:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchMovies();
  }, []);

  useEffect(() => {
    setIsLoggedIn(!!user);
  }, [user])

  const fetchScheduleForMovie = useCallback(async (movieId: number) => {
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_BASE_URL}/schedule/available-schedule?movieId=${movieId}`
      );
      const data = await res.json(); // Schedule[] 형태라고 가정
      setSchedules(data);
      console.log(`영화 ID ${movieId}의 스케줄:`, data);
      console.log("////");
      console.log(data[0]);
    } catch (err) {
      console.error("스케줄 조회 실패:", err);
    }
  }, []);

  // useEffect(() => {
  //   fetchScheduleForMovie(1); // movieId = 1 테스트
  // }, []);
  // useEffect(() => {
  //   console.log("🔄 스케줄 상태 변경됨:", schedules);
  // }, [schedules]);

  const [currentStep, setCurrentStep] = useState<
    "datetime" | "seats" | "payment"
  >("datetime");
  const [selectedShowTime, setSelectedShowTime] = useState<Schedule | null>(
    null
  );
  const [selectedMovie, setSelectedMovie] = useState<Movie | null>(null);
  const [selectedSeats, setSelectedSeats] = useState<Seat[]>([]);
  const [ticketCounts, setTicketCounts] = useState({
    adult: 0,
    child: 0,
  });
  const [ticektId, setTicketId] = useState<number[]>([]);
  const [seats, setSeats] = useState<Seat[]>([]);
  // 임의로 true로 변경
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [showSignupModal, setShowSignupModal] = useState(false);
  const [showGuestBookingModal, setShowGuestBookingModal] = useState(false);
  const [showGuestBookingCheckModal, setShowGuestBookingCheckModal] =
    useState(false);

  const fetchAvailableSeats = async () => {
    if (!selectedShowTime) return;

    try {
      // 좌석 API 호출
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_BASE_URL}/schedule/${selectedShowTime.scheduleId}/available-seats`
      );
      const data = await res.json();

      // 좌석 생성 (예: data.availableSeatCount가 있다고 가정)
      console.log("===시트===");
      console.log(data);
      console.log("===시트===");
      setSeats(data);

      // 필요하면 추가적으로 영화 리스트 처리 로직 유지
      // const movie_list = data.map((item) => {
      //   item.movie.genres = item.genres;
      //   return item.movie;
      // });
      // setMoviesWithGenres(movie_list);

      console.log("가져온 좌석 정보:", data);
    } catch (error) {
      console.error("좌석 정보 로드 실패:", error);
    }
  };

  useEffect(() => {
    fetchAvailableSeats();
  }, [selectedShowTime]);

  const handleShowTimeSelect = (showTime: Schedule, movie: Movie) => {
    setSelectedShowTime(showTime);
    setSelectedMovie(movie);
    setCurrentStep("seats");
  };

  const handleSeatClick = (clickedSeat: Seat) => {
    if (clickedSeat.isBooked === "Y") return;

    const newSeats = seats.map((seat) => {
      if (seat.seatId === clickedSeat.seatId) {
        return { ...seat, isSelected: !seat.isSelected };
      }
      return seat;
    });

    const newSelectedSeats = newSeats.filter((seat) => seat.isSelected);
    setSeats(newSeats);
    setSelectedSeats(newSelectedSeats);
  };

  const handleSeatConfirm = async (
    seats: Seat[],
    counts: { adult: number; child: number }
  ) => {
    setSelectedSeats(seats);
    setTicketCounts(counts);
    //const [ticektId, setTicketId] = useState<number[]>([]);
    try {
      const token = localStorage.getItem("token");

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_BASE_URL}/ticketing/create-temporal-ticket`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            customerId: 1,
            scheduleId: selectedShowTime?.scheduleId,
            seatIds: seats.map((seat) => seat.seatId),
            adultNumber: counts.adult,
          }),
        }
      );

      if (!response.ok) {
        throw new Error(`서버 응답 오류: ${response.status}`);
      }

      const result: {
        ticketId: number;
        seatId: number;
        audienceType: string;
        bookingDatetime: string;
        scheduleId: number;
        paymentId: number;
      }[] = await response.json();

      // ticketId만 추출해서 상태 업데이트
      const ids = result.map((ticket) => ticket.ticketId);
      setTicketId(ids);

      console.log("임시 티켓 생성 성공:", result);
      console.log("티켓 ID 목록:", ids);
      setCurrentStep("payment");
    } catch (error) {
      console.error("임시 티켓 생성 실패:", error);
      fetchAvailableSeats();
      alert("다시 시도해주세요.");
    }
  };

  const handlePaymentComplete = () => {
    alert("예매가 완료되었습니다!");
    // 예매 완료 후 마이페이지로 이동
  };

  const handleBackToDateTime = () => {
    setCurrentStep("datetime");
    setSelectedShowTime(null);
    setSelectedMovie(null);
  };

  const handleBackToSeats = async () => {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_API_BASE_URL}/ticketing/delete-temporary-tickets`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ ticketIds: ticektId }),
      }
    );
    setTicketId([]);
    setCurrentStep("seats");
  };

  const handleLogin = (email: string, password: string) => {
    console.log("로그인 시도:", email, password);
    setIsLoggedIn(true);
    setShowLoginModal(false);
  };

  const handleSignup = (userData: any) => {
    console.log("회원가입 시도:", userData);
    setShowSignupModal(false);
    setShowLoginModal(true);
  };

  const handleGuestBooking = (guestData: any) => {
    console.log("비회원 예매:", guestData);
    setIsLoggedIn(true);
    setShowGuestBookingModal(false);
  };

  const handleGuestBookingCheck = (guestData: any) => {
    console.log("비회원 예매 확인:", guestData);
    // setShowGuestBookingCheckModal(false);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <main className="container mx-auto px-4 py-8">
        {loading ? (
          <div className="flex justify-center items-center h-screen">
            <div className="animate-spin rounded-full h-24 w-24 border-t-2 border-b-2 border-gray-900"></div>
          </div>
        ) : (
          <>
            {/* 진행 단계 표시 */}
            <div className="mb-8">
              <div className="flex items-center justify-center space-x-4">
                <div
                  className={`flex items-center space-x-2 ${
                    currentStep === "datetime"
                      ? "text-red-600"
                      : "text-gray-400"
                  }`}
                >
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center ${
                      currentStep === "datetime"
                        ? "bg-red-600 text-white"
                        : "bg-gray-300"
                    }`}
                  >
                    1
                  </div>
                  <span>날짜/시간</span>
                </div>
                <div className="w-8 h-px bg-gray-300" />
                <div
                  className={`flex items-center space-x-2 ${
                    currentStep === "seats" ? "text-red-600" : "text-gray-400"
                  }`}
                >
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center ${
                      currentStep === "seats"
                        ? "bg-red-600 text-white"
                        : "bg-gray-300"
                    }`}
                  >
                    2
                  </div>
                  <span>좌석선택</span>
                </div>
                <div className="w-8 h-px bg-gray-300" />
                <div
                  className={`flex items-center space-x-2 ${
                    currentStep === "payment" ? "text-red-600" : "text-gray-400"
                  }`}
                >
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center ${
                      currentStep === "payment"
                        ? "bg-red-600 text-white"
                        : "bg-gray-300"
                    }`}
                  >
                    3
                  </div>
                  <span>결제</span>
                </div>
              </div>
            </div>

            {currentStep === "datetime" && (
              <AllMoviesSchedule
                movies={moviesWithGenres}
                schedule={schedules}
                onShowTimeSelect={handleShowTimeSelect}
                onMovieSelect={fetchScheduleForMovie}
                initialMovieId={
                  Number(searchParams.get("movieId")) || undefined
                }
              />
            )}

            {currentStep === "seats" && selectedShowTime && selectedMovie && (
              <SeatSelection
                movie={selectedMovie}
                schedule={selectedShowTime}
                seats={seats}
                onConfirm={handleSeatConfirm}
                onBack={handleBackToDateTime}
                onSeatClick={handleSeatClick}
                isLoggedIn={isLoggedIn}
                onShowLoginModal={() => {
                  setShowLoginModal(true);
                }}
              />
            )}

            {currentStep === "payment" && selectedShowTime && selectedMovie && (
              <PaymentPage
                movie={selectedMovie}
                schedule={selectedShowTime}
                selectedSeats={selectedSeats}
                ticketCounts={ticketCounts}
                ticketId={ticektId}
                isLoggedIn={isLoggedIn}
                onPaymentComplete={handlePaymentComplete}
                onBack={handleBackToSeats}
              />
            )}
          </>
        )}

        {/* 모달들 */}
        {showLoginModal && (
          <LoginModal
            onClose={() => setShowLoginModal(false)}
            onLogin={handleLogin}
            onSignupClick={() => {
              setShowLoginModal(false);
              setShowSignupModal(true);
            }}
            onGuestBookingClick={() => {
              setShowLoginModal(false);
              setShowGuestBookingModal(true);
            }}
            onGuestBookingCheckClick={() => {
              setShowLoginModal(false);
              setShowGuestBookingCheckModal(true);
            }}
          />
        )}

        {showSignupModal && (
          <SignupModal
            onClose={() => setShowSignupModal(false)}
            onSignup={handleSignup}
            onLoginClick={() => {
              setShowSignupModal(false);
              setShowLoginModal(true);
            }}
          />
        )}

        {showGuestBookingModal && (
          <GuestBookingModal
            onClose={() => setShowGuestBookingModal(false)}
            onGuestBooking={handleGuestBooking}
            onLoginClick={() => {
              setShowGuestBookingModal(false);
              setShowLoginModal(true);
            }}
            onGuestBookingCheckClick={() => {
              setShowGuestBookingModal(false);
              setShowGuestBookingCheckModal(true);
            }}
          />
        )}

        {showGuestBookingCheckModal && (
          <GuestBookingCheckModal
            onClose={() => setShowGuestBookingCheckModal(false)}
            onGuestBookingCheck={handleGuestBookingCheck}
            onLoginClick={() => {
              setShowGuestBookingCheckModal(false);
              setShowLoginModal(true);
            }}
            onGuestBookingClick={() => {
              setShowGuestBookingCheckModal(false);
              setShowGuestBookingModal(true);
            }}
          />
        )}
      </main>
    </div>
  );
}
