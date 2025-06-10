"use client";

import { useState, useEffect } from "react";

import AllMoviesSchedule from "@/components/movie/all-movies-schedule";
import SeatSelection from "@/components/booking/seat-selection";
import PaymentPage from "@/components/booking/payment-page";
import LoginModal from "@/components/auth/login-modal";
import SignupModal from "@/components/auth/signup-modal";
import GuestBookingModal from "@/components/auth/guest-booking-modal";
import GuestBookingCheckModal from "@/components/auth/guest-booking-check-modal";
import type { Movie } from "@/types/movie/Movie";
import type { Schedule } from "@/types/theater/Schedule";
import type { Seat } from "@/types/theater/Seat";
import { sampleSchedules } from "@/types/theater/Schedule";
import { sampleMovies } from "@/types/movie/Movie";

const generateSeats = (totalSeats: number): Seat[] => {
  const seats: Seat[] = [];
  const rows = ["A", "B", "C", "D", "E", "F", "G", "H", "I", "J", "K", "L"];
  const seatsPerRow = Math.ceil(totalSeats / rows.length);

  for (let i = 0; i < rows.length; i++) {
    const currentRowSeats = Math.min(seatsPerRow, totalSeats - seats.length);
    if (currentRowSeats <= 0) break;

    for (let j = 1; j <= currentRowSeats; j++) {
      seats.push({
        seatId: i * seatsPerRow + j,
        rowNumber: i + 1,
        columnNumber: j,
        isBooked: Math.random() < 0.15 ? "Y" : "N",
        isSelected: false,
      });
    }
  }

  return seats;
};

export default function BookingPage() {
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
    teen: 0,
    child: 0,
  });
  const [seats, setSeats] = useState<Seat[]>([]);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [showSignupModal, setShowSignupModal] = useState(false);
  const [showGuestBookingModal, setShowGuestBookingModal] = useState(false);
  const [showGuestBookingCheckModal, setShowGuestBookingCheckModal] =
    useState(false);

  useEffect(() => {
    if (selectedShowTime) {
      setSeats(generateSeats(selectedShowTime.availableSeatCount));
    }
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

  const handleSeatConfirm = (
    seats: Seat[],
    counts: { adult: number; teen: number; child: number }
  ) => {
    setSelectedSeats(seats);
    setTicketCounts(counts);
    setCurrentStep("payment");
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

  const handleBackToSeats = () => {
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
    setShowGuestBookingModal(false);
  };

  const handleGuestBookingCheck = (guestData: any) => {
    console.log("비회원 예매 확인:", guestData);
    setShowGuestBookingCheckModal(false);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <main className="container mx-auto px-4 py-8">
        {/* 진행 단계 표시 */}
        <div className="mb-8">
          <div className="flex items-center justify-center space-x-4">
            <div
              className={`flex items-center space-x-2 ${
                currentStep === "datetime" ? "text-red-600" : "text-gray-400"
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
            movies={sampleMovies}
            schedule={sampleSchedules}
            onShowTimeSelect={handleShowTimeSelect}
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
            isLoggedIn={isLoggedIn}
            onPaymentComplete={handlePaymentComplete}
            onBack={handleBackToSeats}
          />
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
