"use client";

import { useState } from "react";
import Header from "@/components/header";
import SearchBar from "@/components/search-bar";
import MovieChart from "@/components/movie-chart";
import MovieDetail from "@/components/movie-detail";
import LoginModal from "@/components/login-modal";
import SignupModal from "@/components/signup-modal";
import GuestBookingModal from "@/components/guest-booking-modal";

import type { Movie } from "@/types/movie/Movie";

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

export default function HomePage() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [selectedMovie, setSelectedMovie] = useState<Movie | null>(null);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [showSignupModal, setShowSignupModal] = useState(false);
  const [showGuestBookingModal, setShowGuestBookingModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedGenre, setSelectedGenre] = useState("전체");
  const [showUpcoming, setShowUpcoming] = useState(false);

  const handleMovieClick = (movie: Movie) => {
    setSelectedMovie(movie);
  };

  const handleBookingClick = (movie: Movie) => {
    if (isLoggedIn) {
      // 로그인된 사용자는 바로 예매 페이지로
      console.log("예매 페이지로 이동:", movie.title);
    } else {
      // 비회원은 비회원 예매 팝업 표시
      setSelectedMovie(movie);
      setShowGuestBookingModal(true);
    }
  };

  const handleLogin = (email: string, password: string) => {
    // 실제로는 백엔드 API 호출
    console.log("로그인 시도:", email, password);
    setIsLoggedIn(true);
    setShowLoginModal(false);
  };

  const handleSignup = (userData: any) => {
    // 실제로는 백엔드 API 호출
    console.log("회원가입 시도:", userData);
    setShowSignupModal(false);
    setShowLoginModal(true);
  };

  const handleGuestBooking = (guestData: any) => {
    // 실제로는 백엔드 API 호출
    console.log("비회원 예매:", guestData);
    setShowGuestBookingModal(false);
    // 예매 페이지로 이동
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
        <SearchBar
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          movies={sampleMovies}
        />

        <MovieChart
          movies={sampleMovies}
          searchQuery={searchQuery}
          selectedGenre={selectedGenre}
          showUpcoming={showUpcoming}
          onGenreChange={setSelectedGenre}
          onUpcomingToggle={setShowUpcoming}
          onMovieClick={handleMovieClick}
          onBookingClick={handleBookingClick}
        />
      </main>

      {selectedMovie && !showGuestBookingModal && (
        <MovieDetail
          movie={selectedMovie}
          reviews={[]} // 실제로는 리뷰 데이터를 가져와야 함
          isLoggedIn={isLoggedIn}
          onClose={() => setSelectedMovie(null)}
          onBookingClick={() => handleBookingClick(selectedMovie)}
          onLoginRequired={() => {
            setSelectedMovie(null);
            setShowLoginModal(true);
          }}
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

      {showGuestBookingModal && selectedMovie && (
        <GuestBookingModal
          movie={selectedMovie}
          onClose={() => {
            setShowGuestBookingModal(false);
            setSelectedMovie(null);
          }}
          onGuestBooking={handleGuestBooking}
        />
      )}
    </div>
  );
}
