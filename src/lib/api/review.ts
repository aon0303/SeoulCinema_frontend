import { Review } from "@/types/movie/Review";
import { useAuthStore } from "@/stores/authStore";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL;

interface CreateReviewRequest {
  movieId: number;
  customerId: number;
  starRating: number;
  contentDesc: string;
}

export const createReview = async (
  reviewData: CreateReviewRequest
): Promise<Review> => {
  const token = useAuthStore.getState().user?.token;

  const headers: HeadersInit = {
    "Content-Type": "application/json",
  };
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}/api/reviews`, {
    method: "POST",
    headers,
    body: JSON.stringify(reviewData),
  });

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.message || "리뷰 등록에 실패했습니다.");
  }

  return response.json();
};
