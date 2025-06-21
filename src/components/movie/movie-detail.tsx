"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Star, StarHalf, X, Clock, Calendar, MapPin } from "lucide-react";
import type { Movie } from "@/types/movie/Movie";
import type { Review } from "@/types/movie/Review";
import { isCurrentlyShowing } from "@/utils/isCurrentlyShowing";
import { useAuthStore } from "@/stores/authStore";
import { createReview } from "@/lib/api/review";

interface MovieDetailProps {
  movie: Movie;
  reviews: Review[];
  isLoggedIn: boolean;
  isLoading: boolean;
  onClose: () => void;
  onBookingClick: () => void;
  onLoginRequired: () => void;
  onReviewSubmit: () => void;
}

export default function MovieDetail({
  movie,
  reviews,
  isLoggedIn,
  isLoading,
  onClose,
  onBookingClick,
  onLoginRequired,
  onReviewSubmit,
}: MovieDetailProps) {
  const { user } = useAuthStore();
  const [rating, setRating] = useState(0);
  const [reviewText, setReviewText] = useState("");
  const [hoveredRating, setHoveredRating] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleReviewSubmit = async () => {
    if (!isLoggedIn || !user) {
      onLoginRequired();
      return;
    }

    if (rating === 0 || !reviewText.trim()) {
      alert("별점과 리뷰를 모두 입력해주세요.");
      return;
    }

    setIsSubmitting(true);
    try {
      await createReview({
        movieId: movie.movieId,
        customerId: Number(user.customerInputId),
        starRating: rating,
        contentDesc: reviewText,
      });

      setRating(0);
      setReviewText("");
      alert("리뷰가 성공적으로 등록되었습니다.");
      onReviewSubmit(); // 리뷰 목록 새로고침
    } catch (error) {
      console.error("리뷰 등록 실패:", error);
      alert(
        error instanceof Error ? error.message : "리뷰 등록에 실패했습니다."
      );
    } finally {
      setIsSubmitting(false);
    }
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
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                <div className="space-y-2">
                  <div className="flex items-center space-x-2">
                    <span className="font-medium">감독:</span>
                    <span>{movie.director}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className="font-medium">출연:</span>
                    <span>{movie.actors?.join(", ")}</span>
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
                  {movie.movieDesc}
                </p>
              </div>
            </div>
          </div>

          {isLoggedIn && (
            <>
              {/* 리뷰 작성 배너 */}
              <div className="bg-gradient-to-r from-red-500 to-red-600 text-white p-4 rounded-lg mb-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-bold text-lg">
                      영화 리뷰를 작성하고 포인트를 받으세요!
                    </h3>
                    <p className="text-red-100">
                      관람 후 리뷰 작성 시 100포인트 지급
                    </p>
                  </div>
                  <div className="text-2xl">🎬</div>
                </div>
              </div>

              {/* 리뷰 작성 폼 */}
              <div className="bg-gray-50 p-6 rounded-lg mb-6">
                <h3 className="font-bold text-lg mb-4">리뷰 작성</h3>

                <div className="mb-4">
                  <label className="block text-sm font-medium mb-2">별점</label>
                  <div
                    className="flex space-x-1"
                    onMouseLeave={() => setHoveredRating(0)}
                  >
                    {[1, 2, 3, 4, 5].map((starIndex) => {
                      const currentRating = hoveredRating || rating;
                      let starIcon;
                      if (currentRating >= starIndex) {
                        starIcon = (
                          <Star className="w-8 h-8 fill-yellow-400 text-yellow-400" />
                        );
                      } else if (currentRating >= starIndex - 0.5) {
                        starIcon = (
                          <StarHalf className="w-8 h-8 fill-yellow-400 text-yellow-400" />
                        );
                      } else {
                        starIcon = <Star className="w-8 h-8 text-gray-300" />;
                      }

                      return (
                        <div
                          key={starIndex}
                          className="relative cursor-pointer"
                        >
                          <div
                            className="absolute w-1/2 h-full left-0 top-0 z-10"
                            onMouseEnter={() =>
                              setHoveredRating(starIndex - 0.5)
                            }
                            onClick={() => setRating(starIndex - 0.5)}
                          ></div>
                          <div
                            className="absolute w-1/2 h-full right-0 top-0 z-10"
                            onMouseEnter={() => setHoveredRating(starIndex)}
                            onClick={() => setRating(starIndex)}
                          ></div>
                          {starIcon}
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="mb-4">
                  <label className="block text-sm font-medium mb-2">리뷰</label>
                  <Textarea
                    placeholder="영화에 대한 감상을 자유롭게 작성해주세요."
                    value={reviewText}
                    onChange={(e) => setReviewText(e.target.value)}
                    rows={4}
                    disabled={isSubmitting}
                  />
                </div>

                <Button onClick={handleReviewSubmit} disabled={isSubmitting}>
                  {isSubmitting ? "등록 중..." : "리뷰 등록"}
                </Button>
              </div>
            </>
          )}

          {/* 리뷰 목록 */}
          <div>
            <h3 className="font-bold text-lg mb-4">관람객 리뷰</h3>
            {reviews.length > 0 ? (
              <div className="space-y-4">
                {reviews.map((rev) => (
                  <div key={rev.reviewId} className="border-b pb-4">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center space-x-2">
                        <span className="font-medium">{rev.customerName}</span>
                        <div className="flex">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <Star
                              key={star}
                              className={`w-4 h-4 ${
                                star <= rev.starRating
                                  ? "fill-yellow-400 text-yellow-400"
                                  : "text-gray-300"
                              }`}
                            />
                          ))}
                        </div>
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
                아직 등록된 리뷰가 없습니다. 첫 번째 리뷰를 작성해보세요!
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
