export interface CustomerProfile {
  customerId: number;
  customerInputId: string;
  customerName: string;
  birthDate: string;
  phone: string;
  joinDate: string;
  points: number;
  levelId: number;
  levelName: string;
  rewardRate: number;
}

export interface CustomerUpdateRequest {
  currentPassword?: string;
  newPassword?: string;
  customerName?: string;
  birthDate?: string;
  phone?: string;
}

export interface Coupon {
  couponId: number;
  couponName: string;
  couponDescription: string;
  startDate: string;
  endDate: string;
  isUsable?: boolean;
  customerInputId?: string;
  customerName?: string;
}

export interface Review {
  reviewId: number;
  movieId: number;
  movieName: string;
  customerId: number;
  customerName: string;
  starRating: number;
  contentDesc: string;
  dateCreated: string;
}

// 예매내역 타입
export interface Booking {
  bookingId: number;
  movieTitle: string;
  showDate: string;
  showTime: string;
  theater: string;
  seatNumber: string;
  totalPrice: number;
  paymentMethod: string;
  status: string;
  bookingDate: string;
  bookingNumber: string;
  imageUrl: String;
}

// 관람 완료 영화 타입 (무비로그)
export interface WatchedMovie {
  movieId: number;
  title: string;
  poster: string;
  watchDate: string;
  theater: string;
  genre: string;
  reviewId?: number;
  starRating?: number;
  reviewContent?: string;
  hasReview: boolean;
} 