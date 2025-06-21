"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Calendar, MapPin, Users, Film } from "lucide-react";
import type { Movie } from "@/types/movie/Movie";
import type { Schedule } from "@/types/theater/Schedule";

interface AllMoviesScheduleProps {
  movies: Movie[];
  schedule: Schedule[];
  onShowTimeSelect: (schedule: Schedule, movie: Movie) => void;
  onMovieSelect: (movieId: number) => void;
  initialMovieId?: number;
}

export default function AllMoviesSchedule({
  movies,
  schedule,
  onShowTimeSelect,
  onMovieSelect,
  initialMovieId,
}: AllMoviesScheduleProps) {
  const [selectedMovie, setSelectedMovie] = useState<Movie | null>(null);
  const [selectedDate, setSelectedDate] = useState<string>("");

  useEffect(() => {
    if (initialMovieId && movies.length > 0 && !selectedMovie) {
      const movieToSelect = movies.find((m) => m.movieId === initialMovieId);
      if (movieToSelect) {
        setSelectedMovie(movieToSelect);
        onMovieSelect(movieToSelect.movieId);
      }
    }
  }, [initialMovieId, movies, onMovieSelect, selectedMovie]);

  // 선택된 영화의 사용 가능한 날짜 목록 생성
  const getAvailableDates = () => {
    if (!selectedMovie) return [];

    return Array.from(
      new Set(
        schedule
          .filter((st) => st.movieId === selectedMovie.movieId)
          .map((st) => st.scheduleDate)
      )
    ).sort();
  };

  // 날짜 포맷팅
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    if (date.toDateString() === today.toDateString()) {
      return "오늘";
    } else if (date.toDateString() === tomorrow.toDateString()) {
      return "내일";
    } else {
      return date.toLocaleDateString("ko-KR", {
        month: "long",
        day: "numeric",
      });
    }
  };

  const formatWeekday = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("ko-KR", { weekday: "short" });
  };

  const formatTime = (dateStr: string) => {
    const date = new Date(dateStr);
    const hours = `0${date.getHours()}`.slice(-2);
    const minutes = `0${date.getMinutes()}`.slice(-2);

    return `${hours}:${minutes}`;
  };

  // 선택된 영화와 날짜의 상영시간 조회
  const getShowTimes = () => {
    if (!selectedMovie || !selectedDate) return [];

    return schedule
      .filter(
        (st) =>
          st.movieId === selectedMovie.movieId &&
          st.scheduleDate === selectedDate
      )
      .sort((a, b) => a.scheduleStartTime.localeCompare(b.scheduleStartTime));
  };

  return (
    <div className="space-y-6">
      {/* 영화 선택 */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Film className="w-5 h-5" />
            <span>영화 선택</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <div className="flex space-x-4 pb-4">
              {movies.map((movie) => (
                <Button
                  key={movie.movieId}
                  variant={
                    selectedMovie?.movieId === movie.movieId
                      ? "default"
                      : "outline"
                  }
                  className="h-auto p-4 flex flex-col space-y-3 min-w-[180px] flex-shrink-0"
                  onClick={() => {
                    setSelectedMovie(movie);
                    setSelectedDate(""); // 영화 변경 시 날짜 초기화
                    onMovieSelect(movie.movieId);
                  }}
                >
                  <img
                    src={movie.imageUrl || "/placeholder.svg"}
                    alt={movie.title}
                    className="w-32 h-44 object-cover rounded mx-auto shadow-md"
                  />
                  <div className="text-center space-y-2">
                    <div className="font-semibold text-sm leading-tight">
                      {movie.title}
                    </div>
                    <div className="flex items-center justify-center space-x-1">
                      <Badge variant="secondary" className="text-xs">
                        {movie.viewRating}
                      </Badge>
                    </div>
                  </div>
                </Button>
              ))}
            </div>
          </div>
          <div className="text-center text-xs text-gray-500 mt-2">
            ← 좌우로 스크롤하여 영화를 선택하세요 →
          </div>
        </CardContent>
      </Card>

      {/* 날짜 선택 - 영화 선택 후에만 표시 */}
      {selectedMovie && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Calendar className="w-5 h-5" />
              <span>날짜 선택</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-7 gap-2">
              {getAvailableDates().map((date) => (
                <Button
                  key={date}
                  variant={selectedDate === date ? "default" : "outline"}
                  className="h-16 flex flex-col"
                  onClick={() => setSelectedDate(date)}
                >
                  <span className="text-sm font-medium">
                    {formatDate(date)}
                  </span>
                  <span className="text-xs text-gray-500">
                    {formatWeekday(date)}
                  </span>
                </Button>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* 영화별 상영시간 */}
      {selectedDate && selectedMovie && (
        <div className="space-y-4">
          <h2 className="text-xl font-semibold">상영 시간표</h2>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-start space-x-4">
                {/* 영화 포스터 */}
                <img
                  src={selectedMovie.imageUrl || "/placeholder.svg"}
                  alt={selectedMovie.title}
                  className="w-20 h-28 object-cover rounded"
                />
                {/* 영화 정보 */}
                <div className="flex-1">
                  <div className="mb-3">
                    <h3 className="text-lg font-semibold mb-2">
                      {selectedMovie.title}
                    </h3>
                    <div className="flex items-center space-x-2">
                      <Badge variant="outline">
                        {selectedMovie.viewRating}
                      </Badge>
                      {selectedMovie.genres?.map((genre) => (
                        <Badge key={genre.genreId} variant="outline">
                          {genre.genreName}
                        </Badge>
                      ))}
                      <Badge variant="outline">
                        {selectedMovie.runningTime}분
                      </Badge>
                    </div>
                  </div>
                  <div className="text-sm text-gray-600">
                    {formatDate(selectedDate)} ({formatWeekday(selectedDate)})
                  </div>
                </div>
              </div>
              {/* 상영시간 목록 */}
              {getShowTimes().length > 0 ? (
                <div className="space-y-2 mt-6">
                  <h4 className="font-medium text-gray-700">상영시간</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                    {getShowTimes().map((schedule) => (
                      <div
                        key={schedule.scheduleId}
                        className="border rounded-lg p-3 hover:bg-gray-50 cursor-pointer transition-colors"
                        onClick={() =>
                          onShowTimeSelect(schedule, selectedMovie)
                        }
                      >
                        <div className="flex items-center justify-between mb-2">
                          <div className="font-semibold text-lg">
                            {`시작 시간: ${formatTime(
                              schedule.scheduleStartTime
                            )}`}
                          </div>
                          <div className="text-sm text-gray-500">
                            {`종료 시간: ${formatTime(
                              schedule.scheduleEndTime
                            )}`}
                          </div>
                        </div>
                        <div className="flex items-center justify-between text-sm text-gray-600">
                          <div className="flex items-center space-x-1">
                            <MapPin className="w-3 h-3" />
                            <span>{schedule.theaterName}</span>
                          </div>
                          <div className="flex items-center space-x-1">
                            <Users className="w-3 h-3" />
                            <span>{schedule.availableSeatCount}석</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="text-center py-8">
                  <p className="text-gray-500">
                    선택한 영화와 날짜에 상영시간이 없습니다.
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
