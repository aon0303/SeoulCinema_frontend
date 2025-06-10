"use client";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { Movie } from "@/types/movie/Movie";
import { isCurrentlyShowing } from "@/utils/isCurrentlyShowing";

interface MovieCardProps {
  movie: Movie;
  onMovieClick: (movie: Movie) => void;
  onBookingClick: (movie: Movie) => void;
}


export default function MovieCard({
  movie,
  onMovieClick,
  onBookingClick,
}: MovieCardProps) {
  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow">
      <div className="relative">
        <img
          src={movie.imageUrl || "/placeholder.svg"}
          alt={movie.movieName}
          className="w-full h-80 object-cover cursor-pointer"
          onClick={() => onMovieClick(movie)}
        />
        <div className="absolute top-2 left-2">
          <Badge
            variant={
              isCurrentlyShowing(movie.releaseDate) ? "default" : "secondary"
            }
          >
            {isCurrentlyShowing(movie.releaseDate) ? "상영중" : "상영예정"}
          </Badge>
        </div>
        <div className="absolute top-2 right-2">
          <Badge variant="outline" className="bg-white">
            {movie.viewRating}
          </Badge>
        </div>
      </div>

      <div className="p-4">
        <h3
          className="font-semibold text-lg mb-2 cursor-pointer hover:text-red-600 line-clamp-2"
          onClick={() => onMovieClick(movie)}
        >
          {movie.movieName}
        </h3>
        <p className="text-gray-600 text-sm mb-1">
          개봉일: {movie.releaseDate}
        </p>
        <p className="text-gray-600 text-sm mb-4">
          {movie.genres.join(", ")} • {movie.runningTime}분
        </p>

        <Button
          className="w-full"
          onClick={(e) => {
            e.stopPropagation();
            onBookingClick(movie);
          }}
          disabled={!isCurrentlyShowing(movie.releaseDate)}
        >
          {isCurrentlyShowing(movie.releaseDate) ? "예매하기" : "상영예정"}
        </Button>
      </div>
    </div>
  );
}
