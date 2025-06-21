"use client";

import { useState, useEffect } from "react";
import SearchBar from "@/components/common/search-bar";
import MovieChart from "@/components/movie/movie-chart";
import MovieDetail from "@/components/movie/movie-detail";
import GuestBookingModal from "@/components/auth/guest-booking-modal";
import { useAuthStore } from "@/stores/authStore";
import type { Movie } from "@/types/movie/Movie";

export default function HomePage() {
  const { user } = useAuthStore();
  const [movies, setMovies] = useState<Movie[]>([]);
  const [selectedMovie, setSelectedMovie] = useState<Movie | null>(null);
  const [showGuestBookingModal, setShowGuestBookingModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedGenre, setSelectedGenre] = useState("전체");
  const [showUpcoming, setShowUpcoming] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const isLoggedIn = !!user;

  useEffect(() => {
    const fetchMovies = async () => {
      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_BASE_URL}/api/movies/recent`
        );

        if (!res.ok) throw new Error("Failed to fetch movies");

        const data = await res.json();
        setMovies(data);
        console.log("영화 데이터:", data);
      } catch (error) {
        console.error("Error fetching movies:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchMovies();
  }, []);

  const handleMovieClick = async (movie: Movie) => {
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_BASE_URL}/api/movies/${movie.movieId}`
      );
      if (!res.ok) {
        throw new Error("Failed to fetch movie details");
      }
      const detailedMovie = await res.json();
      setSelectedMovie(detailedMovie);
    } catch (error) {
      console.error("Error fetching movie details:", error);
      // 사용자에게 에러를 알리는 로직을 추가할 수 있습니다.
      alert("영화 상세 정보를 불러오는 데 실패했습니다.");
    }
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
        movies={movies}
      />
      {isLoading ? (
        <div className="flex justify-center items-center h-screen">
          <div className="animate-spin rounded-full h-24 w-24 border-t-2 border-b-2 border-gray-900"></div>
        </div>
      ) : (
        <MovieChart
          movies={movies}
          searchQuery={searchQuery}
          selectedGenre={selectedGenre}
          showUpcoming={showUpcoming}
          onGenreChange={setSelectedGenre}
          onUpcomingToggle={setShowUpcoming}
          onMovieClick={handleMovieClick}
          onBookingClick={handleBookingClick}
        />
      )}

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
          onClose={() => {
            setShowGuestBookingModal(false);
            setSelectedMovie(null);
          }}
          onGuestBooking={handleGuestBooking}
          onLoginClick={() => {
            setShowGuestBookingModal(false);
            setSelectedMovie(null);
          }}
          onGuestBookingCheckClick={() => {
            setShowGuestBookingModal(false);
            setSelectedMovie(null);
          }}
        />
      )}
    </div>
  );
}
