"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Calendar, MapPin, Users } from "lucide-react";
import type { Movie } from "@/types/movie/Movie";
import type { Schedule } from "@/types/theater/Schedule;";

interface AllMoviesScheduleProps {
  movies: Movie[];
  schedule: Schedule[];
  onShowTimeSelect: (schedule: Schedule, movie: Movie) => void;
}

export default function AllMoviesSchedule({
  movies,
  schedule,
  onShowTimeSelect,
}: AllMoviesScheduleProps) {
  const [selectedDate, setSelectedDate] = useState<string>("");
  // 사용 가능한 날짜 목록 생성
  const availableDates = Array.from(
    new Set(schedule.map((st) => st.scheduleDate))
  ).sort();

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

  // 선택된 날짜의 영화별 상영시간 그룹화
  const getMovieSchedules = () => {
    if (!selectedDate) return [];

    const dateShowTimes = schedule.filter(
      (st) => st.scheduleDate === selectedDate
    );

    return movies
      .map((movie) => {
        const movieShowTimes = dateShowTimes.filter(
          (st) => st.movie.movieId === movie.movieId
        );
        return {
          movie,
          schedule: movieShowTimes.sort((a, b) =>
            a.scheduleStartTime.localeCompare(b.scheduleStartTime)
          ),
        };
      })
      .filter((item) => item.schedule.length > 0);
  };

  return (
    <div className="space-y-6">
      {/* 날짜 선택 */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Calendar className="w-5 h-5" />
            <span>날짜 선택</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-7 gap-2">
            {availableDates.map((date) => (
              <Button
                key={date}
                variant={selectedDate === date ? "default" : "outline"}
                className="h-16 flex flex-col"
                onClick={() => setSelectedDate(date)}
              >
                <span className="text-sm font-medium">{formatDate(date)}</span>
                <span className="text-xs text-gray-500">
                  {formatWeekday(date)}
                </span>
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* 영화별 상영시간 */}
      {selectedDate && (
        <div className="space-y-4">
          <h2 className="text-xl font-semibold">상영 시간표</h2>
          {getMovieSchedules().map(({ movie, schedule: movieShowTimes }) => (
            <Card key={movie.movieId}>
              <CardContent className="p-6">
                <div className="flex items-start space-x-4">
                  {/* 영화 포스터 */}
                  <img
                    src={movie.imageUrl || "/placeholder.svg"}
                    alt={movie.title}
                    className="w-20 h-28 object-cover rounded"
                  />

                  {/* 영화 정보 */}
                  <div className="flex-1">
                    <div className="mb-3">
                      <h3 className="text-lg font-semibold mb-2">
                        {movie.title}
                      </h3>
                      <div className="flex items-center space-x-2">
                        <Badge variant="outline">{movie.viewRating}</Badge>
                        <Badge variant="outline">{movie.genres}</Badge>
                        <Badge variant="outline">{movie.runningTime}분</Badge>
                      </div>
                    </div>

                    {/* 상영시간 목록 */}
                    <div className="space-y-2">
                      <h4 className="font-medium text-gray-700">상영시간</h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                        {movieShowTimes.map((schedule) => (
                          <div
                            key={schedule.scheduleId}
                            className="border rounded-lg p-3 hover:bg-gray-50 cursor-pointer transition-colors"
                            onClick={() => onShowTimeSelect(schedule, movie)}
                          >
                            <div className="flex items-center justify-between mb-2">
                              <div className="font-semibold text-lg">
                                {schedule.scheduleStartTime}
                              </div>
                              <div className="text-sm text-gray-500">
                                ~{schedule.scheduleEndTime}
                              </div>
                            </div>

                            <div className="flex items-center justify-between text-sm text-gray-600">
                              <div className="flex items-center space-x-1">
                                <MapPin className="w-3 h-3" />
                                <span>{schedule.theater.theaterName}</span>
                              </div>
                              <div className="flex items-center space-x-1">
                                <Users className="w-3 h-3" />
                                <span>{schedule.availableSeats}석</span>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}

          {getMovieSchedules().length === 0 && (
            <Card>
              <CardContent className="p-8 text-center">
                <p className="text-gray-500">
                  선택한 날짜에 상영하는 영화가 없습니다.
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      )}
    </div>
  );
}
