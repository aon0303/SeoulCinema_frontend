"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import SearchBar from "@/components/common/search-bar";
import MovieChart from "@/components/movie/movie-chart";
import MovieDetail from "@/components/movie/movie-detail";
import GuestBookingModal from "@/components/auth/guest-booking-modal";
import { useAuthStore } from "@/stores/authStore";
import type { Movie } from "@/types/movie/Movie";
import type { Review } from "@/types/movie/Review";

export default function HomePage() {
  const router = useRouter();
  const { user } = useAuthStore();
  const [movies, setMovies] = useState<Movie[]>([]);
  const [selectedMovie, setSelectedMovie] = useState<Movie | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [showGuestBookingModal, setShowGuestBookingModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedGenre, setSelectedGenre] = useState("전체");
  const [showUpcoming, setShowUpcoming] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingDetails, setIsLoadingDetails] = useState(false);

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

  const fetchMovieReviews = async (movieId: number) => {
    try {
      const token = user?.token;
      const headers: HeadersInit = {};
      if (token) {
        headers["Authorization"] = `Bearer ${token}`;
      }

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_BASE_URL}/api/reviews/movie/${movieId}`,
        { headers }
      );
      if (!res.ok) {
        // 리뷰가 없는 경우 404가 올 수 있으므로 에러를 던지지 않고 빈 배열 처리
        if (res.status === 404) {
          setReviews([]);
          return;
        }
        throw new Error("Failed to fetch movie reviews");
      }
      const data = await res.json();
      setReviews(data);
    } catch (error) {
      console.error("Error fetching movie reviews:", error);
      setReviews([]);
    }
  };

  const handleMovieClick = async (movie: Movie) => {
    setIsLoadingDetails(true);
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_BASE_URL}/api/movies/${movie.movieId}`
      );
      if (!res.ok) {
        throw new Error("Failed to fetch movie details");
      }
      const detailedMovie = await res.json();
      setSelectedMovie(detailedMovie);
      await fetchMovieReviews(movie.movieId);
    } catch (error) {
      console.error("Error fetching movie details:", error);
      alert("영화 상세 정보를 불러오는 데 실패했습니다.");
    } finally {
      setIsLoadingDetails(false);
    }
  };

  const handleBookingClick = (movie: Movie) => {
    if (isLoggedIn) {
      router.push(`/booking?movieId=${movie.movieId}`);
    } else {
      // 비회원은 비회원 예매 팝업 표시
      setSelectedMovie(movie);
      setShowGuestBookingModal(true);
    }
  };

  const handleGuestBooking = (guestData: any) => {
    // 실제로는 백엔드 API 호출
    console.log("비회원 예매:", guestData);
    // setShowGuestBookingModal(false);
    // 예매 페이지로 이동
  };

  const handleCloseDetail = () => {
    setSelectedMovie(null);
    setReviews([]);
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <SearchBar searchQuery={searchQuery} onSearchChange={setSearchQuery} />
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
          reviews={reviews}
          isLoggedIn={isLoggedIn}
          isLoading={isLoadingDetails}
          onClose={handleCloseDetail}
          onBookingClick={() => handleBookingClick(selectedMovie)}
          onLoginRequired={() => {
            setSelectedMovie(null);
          }}
          onReviewSubmit={() => fetchMovieReviews(selectedMovie.movieId)}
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
