"use client";

import { useState, useEffect } from "react";
import Header from "@/components/layout/header";
import AllMoviesSchedule from "@/components/movie/all-movies-schedule";
import SeatSelection from "@/components/booking/seat-selection";
import PaymentPage from "@/components/booking/payment-page";
import type { Movie } from "@/types/movie/Movie";
import type { Schedule } from "@/types/theater/Schedule";
import type {
  Seat,
  Seat_Available,
  SeatWithStatus,
} from "@/types/theater/Seat";
import LoginModal from "@/components/auth/login-modal";
import SignupModal from "@/components/auth/signup-modal";

export const sampleMovies: Movie[] = [
  {
    movieId: 1,
    title: "인셉션",
    director: "크리스토퍼 놀란",
    imageUrl: "https://image.tmdb.org/t/p/w500/qmDpIHrmpJINaRKAfWQfftjCdyi.jpg",
    description:
      "꿈속에서 꿈을 꾸는 놀라운 세계. 현실과 환상의 경계를 넘나드는 SF 액션.",
    viewRating: "15세 이상 관람가",
    releaseDate: "2010-07-16",
    runningTime: 148,
    coo: "미국",
    genres: ["SF", "액션", "스릴러"],
    actors: ["레오나르도 디카프리오", "조셉 고든 레빗", "엘렌 페이지"],
  },
  {
    movieId: 2,
    title: "라라랜드",
    director: "데이미언 셔젤",
    imageUrl: "https://image.tmdb.org/t/p/w500/uDO8zWDhfWwoFdKS4fzkUJt0Rf0.jpg",
    description:
      "꿈을 좇는 두 사람의 만남과 사랑, 그리고 선택을 그린 뮤지컬 로맨스.",
    viewRating: "12세 이상 관람가",
    releaseDate: "2016-12-09",
    runningTime: 128,
    coo: "미국",
    genres: ["뮤지컬", "로맨스", "드라마"],
    actors: ["라이언 고슬링", "엠마 스톤", "존 레전드"],
  },
  {
    movieId: 3,
    title: "기생충",
    director: "봉준호",
    imageUrl: "https://image.tmdb.org/t/p/w500/7IiTTgloJzvGI1TAYymCfbfl3vT.jpg",
    description:
      "두 가족의 만남과 계층 간의 긴장감. 사회를 관통하는 블랙코미디 스릴러.",
    viewRating: "15세 이상 관람가",
    releaseDate: "2019-05-30",
    runningTime: 132,
    coo: "한국",
    genres: ["드라마", "스릴러", "블랙코미디"],
    actors: ["송강호", "이선균", "조여정"],
  },
  {
    movieId: 4,
    title: "어벤져스: 엔드게임",
    director: "앤서니 루소, 조 루소",
    imageUrl: "https://image.tmdb.org/t/p/w500/ulzhLuWrPK07P1YkdWQLZnQh1JL.jpg",
    description:
      "히어로들이 마지막 전투를 위해 다시 모였다. 마블 대서사시의 클라이맥스!",
    viewRating: "12세 이상 관람가",
    releaseDate: "2019-04-24",
    runningTime: 181,
    coo: "미국",
    genres: ["액션", "모험", "SF"],
    actors: [
      "로버트 다우니 주니어",
      "크리스 에반스",
      "마크 러팔로",
      "스칼렛 요한슨",
    ],
  },
  {
    movieId: 5,
    title: "이터널 선샤인",
    director: "미셸 공드리",
    imageUrl: "https://image.tmdb.org/t/p/w500/5MwkWH9tYHv3mV9OdYTMR5qreIz.jpg",
    description: "기억을 지우는 과정을 통해 사랑의 의미를 되새기는 감성 멜로.",
    viewRating: "15세 이상 관람가",
    releaseDate: "2004-03-19",
    runningTime: 108,
    coo: "미국",
    genres: ["멜로", "SF", "드라마"],
    actors: ["짐 캐리", "케이트 윈슬렛", "엘리엇 구르텔"],
  },
];

// 샘플 상영시간 데이터 (모든 영화)
const sampleShowTimes: ShowTime[] = [
  // 아바타: 물의 길
  {
    id: 1,
    movieId: 1,
    date: "2024-01-20",
    time: "10:30",
    endTime: "13:02",
    theater: "1관",
    totalSeats: 182,
    availableSeats: 177,
    price: { adult: 14000, youth: 11000, child: 8000 },
  },
  {
    id: 2,
    movieId: 1,
    date: "2024-01-20",
    time: "16:10",
    endTime: "18:42",
    theater: "2관",
    totalSeats: 150,
    availableSeats: 143,
    price: { adult: 16000, youth: 13000, child: 10000 },
  },
  {
    id: 3,
    movieId: 1,
    date: "2024-01-21",
    time: "09:00",
    endTime: "11:32",
    theater: "1관",
    totalSeats: 182,
    availableSeats: 165,
    price: { adult: 12000, youth: 9000, child: 6000 },
  },
  // 탑건: 매버릭
  {
    id: 4,
    movieId: 2,
    date: "2024-01-20",
    time: "11:20",
    endTime: "13:31",
    theater: "3관",
    totalSeats: 120,
    availableSeats: 115,
    price: { adult: 14000, youth: 11000, child: 8000 },
  },
  {
    id: 5,
    movieId: 2,
    date: "2024-01-20",
    time: "14:40",
    endTime: "16:51",
    theater: "4관",
    totalSeats: 200,
    availableSeats: 188,
    price: { adult: 16000, youth: 13000, child: 10000 },
  },
  {
    id: 6,
    movieId: 2,
    date: "2024-01-21",
    time: "19:30",
    endTime: "21:41",
    theater: "2관",
    totalSeats: 150,
    availableSeats: 142,
    price: { adult: 18000, youth: 15000, child: 12000 },
  },
  // 미니언즈
  {
    id: 7,
    movieId: 3,
    date: "2024-01-20",
    time: "10:00",
    endTime: "11:27",
    theater: "5관",
    totalSeats: 100,
    availableSeats: 95,
    price: { adult: 12000, youth: 9000, child: 6000 },
  },
  {
    id: 8,
    movieId: 3,
    date: "2024-01-20",
    time: "15:30",
    endTime: "16:57",
    theater: "5관",
    totalSeats: 100,
    availableSeats: 88,
    price: { adult: 14000, youth: 11000, child: 8000 },
  },
  // 블랙 팬서
  {
    id: 9,
    movieId: 4,
    date: "2024-01-20",
    time: "13:00",
    endTime: "15:41",
    theater: "6관",
    totalSeats: 180,
    availableSeats: 172,
    price: { adult: 15000, youth: 12000, child: 9000 },
  },
  {
    id: 10,
    movieId: 4,
    date: "2024-01-21",
    time: "20:00",
    endTime: "22:41",
    theater: "1관",
    totalSeats: 182,
    availableSeats: 165,
    price: { adult: 18000, youth: 15000, child: 12000 },
  },
];

// 샘플 좌석 데이터 생성
const generateSeats = (totalSeats: number): Seat[] => {
  const seats: Seat[] = [];
  const rows = ["A", "B", "C", "D", "E", "F", "G", "H", "I", "J", "K", "L"];
  const seatsPerRow = Math.ceil(totalSeats / rows.length);

  for (let i = 0; i < rows.length; i++) {
    const currentRowSeats = Math.min(seatsPerRow, totalSeats - seats.length);
    if (currentRowSeats <= 0) break;

    for (let j = 1; j <= currentRowSeats; j++) {
      const seatNumber = `${rows[i]}${j}`;
      const isOccupied = Math.random() < 0.15; // 15% 확률로 예약됨

      seats.push({
        id: `${rows[i]}-${j}`,
        row: rows[i],
        number: j,
        seatNumber,
        isOccupied,
        isSelected: false,
        type: "standard",
      });
    }
  }

  return seats;
};

export default function BookingPage() {
  const [currentStep, setCurrentStep] = useState<
    "datetime" | "seats" | "payment"
  >("datetime");
  const [selectedShowTime, setSelectedShowTime] = useState<ShowTime | null>(
    null
  );
  const [selectedMovie, setSelectedMovie] = useState<Movie | null>(null);
  const [selectedSeats, setSelectedSeats] = useState<Seat[]>([]);
  const [ticketCounts, setTicketCounts] = useState({
    adult: 0,
    youth: 0,
    child: 0,
  });
  const [seats, setSeats] = useState<Seat[]>([]);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [showSignupModal, setShowSignupModal] = useState(false);

  useEffect(() => {
    if (selectedShowTime) {
      setSeats(generateSeats(selectedShowTime.totalSeats));
    }
  }, [selectedShowTime]);

  const handleShowTimeSelect = (showTime: ShowTime, movie: Movie) => {
    setSelectedShowTime(showTime);
    setSelectedMovie(movie);
    setCurrentStep("seats");
  };

  const handleSeatConfirm = (seats: Seat[], counts: typeof ticketCounts) => {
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

  return (
    <div className="min-h-screen bg-gray-50">
      <Header
        isLoggedIn={isLoggedIn}
        onLoginClick={() => setShowLoginModal(true)}
        onSignupClick={() => setShowSignupModal(true)}
        onLogout={() => setIsLoggedIn(false)}
      />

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
            showTimes={sampleShowTimes}
            onShowTimeSelect={handleShowTimeSelect}
          />
        )}

        {currentStep === "seats" && selectedShowTime && selectedMovie && (
          <SeatSelection
            movie={selectedMovie}
            showTime={selectedShowTime}
            seats={seats}
            onConfirm={handleSeatConfirm}
            onBack={handleBackToDateTime}
          />
        )}

        {currentStep === "payment" && selectedShowTime && selectedMovie && (
          <PaymentPage
            movie={selectedMovie}
            showTime={selectedShowTime}
            selectedSeats={selectedSeats}
            ticketCounts={ticketCounts}
            isLoggedIn={isLoggedIn}
            onPaymentComplete={handlePaymentComplete}
            onBack={handleBackToSeats}
          />
        )}
        {showLoginModal && (
          <LoginModal
            onClose={() => setShowLoginModal(false)}
            onLogin={handleLogin}
            onSignupClick={() => {
              setShowLoginModal(false);
              setShowSignupModal(true);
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
      </main>
    </div>
  );
}
