"use client";

import { useState, useEffect } from "react";
import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";
import type { Movie } from "@/types/movie/Movie";
import type { Genre } from "@/types/movie/Genre";

interface SearchBarProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  movies: Movie[];
}

export default function SearchBar({
  searchQuery,
  onSearchChange,
  movies,
}: SearchBarProps) {
  const [suggestions, setSuggestions] = useState<Movie[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);

  useEffect(() => {
    if (searchQuery.trim()) {
      const filtered = movies.filter((movie) =>
        movie.movieName.toLowerCase().includes(searchQuery.toLowerCase())
      );
      setSuggestions(filtered.slice(0, 5));
      setShowSuggestions(true);
    } else {
      setSuggestions([]);
      setShowSuggestions(false);
    }
  }, [searchQuery, movies]);

  const handleSuggestionClick = (movie: Movie) => {
            onSearchChange(movie.movieName);
    setShowSuggestions(false);
  };

  return (
    <div className="relative mb-8">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
        <Input
          type="text"
          placeholder="영화 제목을 검색하세요"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          className="pl-10 pr-4 py-3 text-lg"
          onFocus={() => searchQuery && setShowSuggestions(true)}
          onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
        />
      </div>

      {showSuggestions && suggestions.length > 0 && (
        <div className="absolute top-full left-0 right-0 bg-white border border-gray-200 rounded-md shadow-lg z-10 mt-1">
          {suggestions.map((movie) => (
            <div
              key={movie.movieId}
              className="px-4 py-3 hover:bg-gray-50 cursor-pointer border-b last:border-b-0"
              onClick={() => handleSuggestionClick(movie)}
            >
              <div className="flex items-center space-x-3">
                <img
                  src={movie.imageUrl || "/placeholder.svg"}
                  alt={movie.movieName}
                  className="w-10 h-14 object-cover rounded"
                />
                <div>
                  <div className="font-medium">{movie.movieName}</div>
                  <div className="text-sm text-gray-500">
                    {movie.releaseDate} • {movie.genres.join(", ")}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {showSuggestions && suggestions.length === 0 && searchQuery && (
        <div className="absolute top-full left-0 right-0 bg-white border border-gray-200 rounded-md shadow-lg z-10 mt-1">
          <div className="px-4 py-3 text-gray-500 text-center">
            검색 결과가 없습니다.
          </div>
        </div>
      )}
    </div>
  );
}
