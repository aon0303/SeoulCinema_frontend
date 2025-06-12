"use client";

import { useState } from "react";
import SearchBar from "@/components/common/search-bar";
import MovieChart from "@/components/movie/movie-chart";
import MovieDetail from "@/components/movie/movie-detail";
import GuestBookingModal from "@/components/auth/guest-booking-modal";
import { useAuthStore } from "@/stores/authStore";
import type { Movie } from "@/types/movie/Movie";
import { sampleMovies } from "@/types/movie/Movie";

export default function HomePage() {
  const { user } = useAuthStore();
  const [selectedMovie, setSelectedMovie] = useState<Movie | null>(null);
  const [showGuestBookingModal, setShowGuestBookingModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedGenre, setSelectedGenre] = useState("전체");
  const [showUpcoming, setShowUpcoming] = useState(false);
  
  const isLoggedIn = !!user;

  const handleMovieClick = (movie: Movie) => {
    setSelectedMovie(movie);
  };

  const handleBookingClick = (movie: Movie) => {
    if (isLoggedIn) {
      // 로그인된 사용자는 바로 예매 페이지로
      console.log("예매 페이지로 이동:", movie.movieName);
    } else {
      // 비회원은 비회원 예매 팝업 표시
      setSelectedMovie(movie);
      setShowGuestBookingModal(true);
    }
  };

  const handleGuestBooking = (guestData: any) => {
    // 실제로는 백엔드 API 호출
    console.log("비회원 예매:", guestData);
    setShowGuestBookingModal(false);
    // 예매 페이지로 이동
  };

  return (
    <div className="container mx-auto px-4 py-8">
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

      {selectedMovie && !showGuestBookingModal && (
        <MovieDetail
          movie={selectedMovie}
          reviews={[]} // 실제로는 리뷰 데이터를 가져와야 함
          isLoggedIn={isLoggedIn}
          onClose={() => setSelectedMovie(null)}
          onBookingClick={() => handleBookingClick(selectedMovie)}
          onLoginRequired={() => {
            setSelectedMovie(null);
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
