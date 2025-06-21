"use client";

import { useState, useEffect } from "react";
import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";
import type { Movie } from "@/types/movie/Movie";

interface SearchBarProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
}

export default function SearchBar({
  searchQuery,
  onSearchChange,
}: SearchBarProps) {
  const [suggestions, setSuggestions] = useState<Movie[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchQuery.trim()) {
        const fetchSuggestions = async () => {
          setIsLoading(true);
          try {
            const res = await fetch(
              `${process.env.NEXT_PUBLIC_API_BASE_URL}/api/movies/search?keyword=${searchQuery}`
            );
            if (!res.ok) {
              throw new Error("Failed to fetch search results");
            }
            const data = await res.json();
            setSuggestions(data);
          } catch (error) {
            console.error("Error fetching search suggestions:", error);
            setSuggestions([]);
          } finally {
            setIsLoading(false);
          }
        };
        fetchSuggestions();
        setShowSuggestions(true);
      } else {
        setSuggestions([]);
        setShowSuggestions(false);
      }
    }, 300); // 300ms delay

    return () => clearTimeout(timer);
  }, [searchQuery]);

  const handleSuggestionClick = (movie: Movie) => {
    onSearchChange(movie.title);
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

      {showSuggestions && (
        <div className="absolute top-full left-0 right-0 bg-white border border-gray-200 rounded-md shadow-lg z-10 mt-1">
          {isLoading ? (
            <div className="px-4 py-3 text-gray-500 text-center">
              검색 중...
            </div>
          ) : suggestions.length > 0 ? (
            suggestions.map((movie) => (
              <div
                key={movie.movieId}
                className="px-4 py-3 hover:bg-gray-50 cursor-pointer border-b last:border-b-0"
                onClick={() => handleSuggestionClick(movie)}
              >
                <div className="flex items-center space-x-3">
                  <img
                    src={movie.imageUrl || "/placeholder.svg"}
                    alt={movie.title}
                    className="w-10 h-14 object-cover rounded"
                  />
                  <div>
                    <div className="font-medium">{movie.title}</div>
                    <div className="text-sm text-gray-500">
                      {movie.releaseDate} •{" "}
                      {movie.genres?.map((g) => g.genreName).join(", ")}
                    </div>
                  </div>
                </div>
              </div>
            ))
          ) : (
            searchQuery && (
              <div className="px-4 py-3 text-gray-500 text-center">
                검색 결과가 없습니다.
              </div>
            )
          )}
        </div>
      )}
    </div>
  );
}
