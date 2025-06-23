"use client";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Star, X, Clock, Calendar, MapPin } from "lucide-react";
import type { Movie } from "@/types/movie/Movie";
import type { Review } from "@/types/movie/Review";
import { isCurrentlyShowing } from "@/utils/isCurrentlyShowing";

interface MovieDetailProps {
  movie: Movie;
  reviews: Review[];
  isLoading: boolean;
  onClose: () => void;
  onBookingClick: () => void;
}

export default function MovieDetail({
  movie,
  reviews,
  isLoading,
  onClose,
  onBookingClick,
}: MovieDetailProps) {
  // 평점 계산 함수
  const calculateAverageRating = () => {
    if (reviews.length === 0) return 0;
    const totalRating = reviews.reduce((sum, review) => sum + review.starRating, 0);
    return totalRating / reviews.length;
  };

  const averageRating = calculateAverageRating();

  // 별점 표시 함수
  const renderStars = (rating: number, size: string = "w-4 h-4") => {
    return (
      <div className="flex">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`${size} ${
              star <= rating
                ? "fill-yellow-400 text-yellow-400"
                : "text-gray-300"
            }`}
          />
        ))}
      </div>
    );
  };

  if (isLoading) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-lg max-w-4xl w-full h-96 flex items-center justify-center">
          <div className="animate-spin rounded-full h-24 w-24 border-t-2 border-b-2 border-gray-900"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b px-6 py-4 flex items-center justify-between">
          <h2 className="text-xl font-bold">영화 상세정보</h2>
          <Button variant="ghost" size="sm" onClick={onClose}>
            <X className="w-4 h-4" />
          </Button>
        </div>

        <div className="p-6">
          <div className="grid md:grid-cols-3 gap-6 mb-8">
            {/* 포스터 */}
            <div className="space-y-4">
              <img
                src={movie.imageUrl || "/placeholder.svg"}
                alt={movie.title}
                className="w-full rounded-lg shadow-md"
              />
              <Button
                className="w-full"
                size="lg"
                onClick={onBookingClick}
                disabled={!isCurrentlyShowing(movie.releaseDate)}
              >
                {isCurrentlyShowing(movie.releaseDate)
                  ? "예매하기"
                  : "상영예정"}
              </Button>
            </div>

            {/* 영화 정보 */}
            <div className="md:col-span-2 space-y-4">
              <div>
                <h1 className="text-3xl font-bold mb-2">{movie.title}</h1>
                <div className="flex items-center space-x-2 mb-4">
                  <Badge
                    variant={
                      isCurrentlyShowing(movie.releaseDate)
                        ? "default"
                        : "secondary"
                    }
                  >
                    {isCurrentlyShowing(movie.releaseDate)
                      ? "상영중"
                      : "상영예정"}
                  </Badge>
                  <Badge variant="outline">{movie.viewRating}</Badge>
                  <Badge variant="outline">
                    {movie.genres?.map((g) => g.genreName).join(", ")}
                  </Badge>
                </div>

                {/* 평점 표시 */}
                {reviews.length > 0 && (
                  <div className="flex items-center space-x-2 mb-4">
                    {renderStars(averageRating, "w-5 h-5")}
                    <span className="text-lg font-semibold">
                      {averageRating.toFixed(1)}
                    </span>
                    <span className="text-gray-500">
                      ({reviews.length}개의 리뷰)
                    </span>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                <div className="space-y-2">
                  <div className="flex items-center space-x-2">
                    <span className="font-medium">감독:</span>
                    <span>{movie.director}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className="font-medium">출연:</span>
                    <span>{movie.actors?.map(actor => actor.actorName).join(", ")}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className="font-medium">장르:</span>
                    <span>
                      {movie.genres?.map((g) => g.genreName).join(", ")}
                    </span>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center space-x-2">
                    <Clock className="w-4 h-4" />
                    <span className="font-medium">상영시간:</span>
                    <span>{movie.runningTime}분</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <MapPin className="w-4 h-4" />
                    <span className="font-medium">제작국가:</span>
                    <span>{movie.coo}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Calendar className="w-4 h-4" />
                    <span className="font-medium">개봉일:</span>
                    <span>{movie.releaseDate}</span>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="font-medium mb-2">줄거리</h3>
                <p className="text-gray-700 leading-relaxed">
                  {movie.description}
                </p>
              </div>
            </div>
          </div>

          {/* 리뷰 목록 (읽기 전용) */}
          <div>
            <h3 className="font-bold text-lg mb-4">관람객 리뷰</h3>
            {reviews.length > 0 ? (
              <div className="space-y-4">
                {reviews.map((rev) => (
                  <div key={rev.reviewId} className="border-b pb-4">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center space-x-2">
                        <span className="font-medium">{rev.customerName}</span>
                        {renderStars(rev.starRating)}
                      </div>
                      <span className="text-sm text-gray-500">
                        {new Date(rev.dateCreated).toLocaleDateString()}
                      </span>
                    </div>
                    <p className="text-gray-700">{rev.content}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500 text-center py-8">
                아직 등록된 리뷰가 없습니다.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
