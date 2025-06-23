import {
  CustomerProfile,
  CustomerUpdateRequest,
  Coupon,
  Review,
  Booking,
  WatchedMovie,
} from '@/types/member/profile';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8080';

// API 요청 헬퍼 함수
async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const token = localStorage.getItem('token');
  
  const config: RequestInit = {
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
      ...options.headers,
    },
    ...options,
  };

  const response = await fetch(`${API_BASE_URL}${endpoint}`, config);

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`API 요청 실패: ${response.status} - ${errorText}`);
  }

  return response.json();
}

// 고객 프로필 API
export const profileAPI = {
  // 프로필 조회
  getProfile: async (): Promise<CustomerProfile> => {
    const token = localStorage.getItem('token');
    const response = await fetch(`${API_BASE_URL}/api/customer/profile`, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`API 요청 실패: ${response.status} - ${response.statusText}`);
    }

    return response.json();
  },

  // 프로필 업데이트
  updateProfile: async (data: CustomerUpdateRequest): Promise<CustomerProfile> => {
    const token = localStorage.getItem('token');
    const response = await fetch(`${API_BASE_URL}/api/customer/profile`, {
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      throw new Error(`프로필 업데이트 실패: ${response.status}`);
    }

    return response.json();
  },
};

// 쿠폰 API
export const couponAPI = {
  // 내 쿠폰 조회
  getMyCoupons: async (): Promise<Coupon[]> => {
    const token = localStorage.getItem('token');
    const response = await fetch(`${API_BASE_URL}/coupons/my-coupons`, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      // 쿠폰 API 실패 시 빈 배열 반환
      console.warn('쿠폰 API 요청 실패:', response.status);
      return [];
    }

    return response.json();
  },
};

// 예매내역 API
export const bookingAPI = {
  // 내 예매내역 조회
  getMyBookings: async (): Promise<Booking[]> => {
    const token = localStorage.getItem('token');
    const response = await fetch(`${API_BASE_URL}/ticketing/my-bookings`, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`예매내역 조회 실패: ${response.status} - ${response.statusText}`);
    }

    return response.json();
  },

  // 예매 취소 (결제 취소)
  cancelBooking: async (paymentId: number): Promise<string> => {
    const token = localStorage.getItem('token');
    const response = await fetch(`${API_BASE_URL}/payment/cancel?paymentId=${paymentId}`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`예매 취소 실패: ${response.status} - ${errorText}`);
    }

    return response.text();
  },
};

// 무비로그 API
export const movieLogAPI = {
  // 관람 완료한 영화 조회
  getWatchedMovies: async (): Promise<WatchedMovie[]> => {
    const token = localStorage.getItem('token');
    const response = await fetch(`${API_BASE_URL}/ticketing/watched-movies`, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`무비로그 조회 실패: ${response.status} - ${response.statusText}`);
    }

    return response.json();
  },
};

// 리뷰 API
export const reviewAPI = {
  // 내 리뷰 조회
  getMyReviews: async (): Promise<Review[]> => {
    const token = localStorage.getItem('token');
    const response = await fetch(`${API_BASE_URL}/api/reviews/my`, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`리뷰 조회 실패: ${response.status} - ${response.statusText}`);
    }

    return response.json();
  },

  // 리뷰 작성
  createReview: async (movieId: number, rating: number, content: string): Promise<Review> => {
    const token = localStorage.getItem('token');
    const response = await fetch(`${API_BASE_URL}/api/reviews`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        movieId,
        rating,
        content,
      }),
    });

    if (!response.ok) {
      throw new Error(`리뷰 작성 실패: ${response.status}`);
    }

    return response.json();
  },

  // 리뷰 수정
  updateReview: async (reviewId: number, rating: number, content: string): Promise<Review> => {
    const token = localStorage.getItem('token');
    const response = await fetch(`${API_BASE_URL}/api/reviews/${reviewId}`, {
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        starRating: rating,
        contentDesc: content,
      }),
    });

    if (!response.ok) {
      throw new Error(`리뷰 수정 실패: ${response.status}`);
    }

    return response.json();
  },

  // 무비로그용 리뷰 작성 (관람한 영화에 대해서만)
  createMovieReview: async (movieId: number, customerId: number, rating: number, content: string): Promise<Review> => {
    const token = localStorage.getItem('token');
    const response = await fetch(`${API_BASE_URL}/api/reviews`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        movieId,
        customerId,
        starRating: rating,
        contentDesc: content,
      }),
    });

    if (!response.ok) {
      throw new Error(`리뷰 작성 실패: ${response.status}`);
    }

    return response.json();
  },

  // 리뷰 삭제
  deleteReview: async (reviewId: number): Promise<void> => {
    const token = localStorage.getItem('token');
    const response = await fetch(`${API_BASE_URL}/api/reviews/${reviewId}`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`리뷰 삭제 실패: ${response.status}`);
    }
  },
}; 