"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import type { Movie, Genre } from "@/types/movie/Movie";
import MovieCard from "./movie-card";
import { isCurrentlyShowing } from "@/utils/isCurrentlyShowing";

interface MovieChartProps {
  movies: Movie[];
  searchQuery: string;
  selectedGenre: string;
  showUpcoming: boolean;
  onGenreChange: (genre: string) => void;
  onUpcomingToggle: (show: boolean) => void;
  onMovieClick: (movie: Movie) => void;
  onBookingClick: (movie: Movie) => void;
}

export default function MovieChart({
  movies,
  searchQuery,
  selectedGenre,
  showUpcoming,
  onGenreChange,
  onUpcomingToggle,
  onMovieClick,
  onBookingClick,
}: MovieChartProps) {
  const [genres, setGenres] = useState<Genre[]>([]);

  useEffect(() => {
    const fetchGenres = async () => {
      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_BASE_URL}/api/genres`
        );
        if (!res.ok) {
          throw new Error("Failed to fetch genres");
        }
        const data = await res.json();
        setGenres(data);
      } catch (error) {
        console.error("Error fetching genres:", error);
      }
    };
    fetchGenres();
  }, []);

  const filteredMovies = movies
    .filter((movie) => {
      // 검색어 필터
      if (
        searchQuery &&
        !movie.title.toLowerCase().includes(searchQuery.toLowerCase())
      ) {
        return false;
      }

      // 장르 필터
      if (
        selectedGenre !== "전체" &&
        !movie.genres?.some((g) => g.genreName === selectedGenre)
      ) {
        return false;
      }

      // 상영 상태 필터
      if (!showUpcoming && !isCurrentlyShowing(movie.releaseDate)) {
        return false;
      }

      return true;
    })
    .sort(
      (a, b) =>
        new Date(b.releaseDate).getTime() - new Date(a.releaseDate).getTime()
    );

  return (
    <div className="space-y-6">
      {/* 제목과 토글 */}
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">무비 차트</h2>
        <div className="flex items-center space-x-2">
          <Switch
            id="upcoming-toggle"
            checked={showUpcoming}
            onCheckedChange={onUpcomingToggle}
          />
          <Label htmlFor="upcoming-toggle">상영예정작 함께 보기</Label>
        </div>
      </div>

      {/* 장르 필터 탭 */}
      <div className="flex space-x-2 overflow-x-auto pb-2">
        <Button
          key="전체"
          variant={selectedGenre === "전체" ? "default" : "outline"}
          size="sm"
          onClick={() => onGenreChange("전체")}
          className="whitespace-nowrap"
        >
          전체
        </Button>
        {genres.map((genre) => (
          <Button
            key={genre.genreId}
            variant={selectedGenre === genre.genreName ? "default" : "outline"}
            size="sm"
            onClick={() => onGenreChange(genre.genreName)}
            className="whitespace-nowrap"
          >
            {genre.genreName}
          </Button>
        ))}
      </div>

      {/* 영화 목록 */}
      {filteredMovies.length > 0 ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
          {filteredMovies.map((movie) => (
            <MovieCard
              key={movie.movieId}
              movie={movie}
              onMovieClick={onMovieClick}
              onBookingClick={onBookingClick}
            />
          ))}
        </div>
      ) : (
        <div className="text-center py-12">
          <p className="text-gray-500 text-lg">검색 결과가 없습니다.</p>
          <p className="text-gray-400 mt-2">
            다른 검색어나 필터를 시도해보세요.
          </p>
        </div>
      )}
    </div>
  );
}
