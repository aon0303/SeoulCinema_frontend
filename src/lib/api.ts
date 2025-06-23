const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8080";

// API 호출 유틸리티 함수
async function apiCall(endpoint: string, options: RequestInit = {}) {
  const url = `${API_BASE_URL}${endpoint}`;

  console.log(`🌐 API Call: ${options.method || "GET"} ${url}`);

  const defaultHeaders: Record<string, string> = {
    "Content-Type": "application/json",
  };

  // 토큰이 있으면 Authorization 헤더 추가
  // 클라이언트 사이드에서만 localStorage 접근
  let token = null;
  if (typeof window !== "undefined") {
    token = localStorage.getItem("admin_token");
  }

  if (token) {
    defaultHeaders["Authorization"] = `Bearer ${token}`;
    console.log(`🔐 Using token: ${token.substring(0, 10)}...`);
    console.log("토큰:", JSON.stringify(token));
  } else {
    console.log("⚠️ No admin token found");
  }

  const config: RequestInit = {
    ...options,
    headers: {
      ...defaultHeaders,
      ...options.headers,
    },
  };

  console.log(`📝 Request config:`, config);

  try {
    const response = await fetch(url, config);

    console.log(
      `📡 Response status: ${response.status} ${response.statusText}`
    );

    if (!response.ok) {
      const errorText = await response.text();
      console.error(`❌ API Error: ${response.status} - ${errorText}`);
      throw new Error(
        `HTTP error! status: ${response.status}, message: ${errorText}`
      );
    }

    // 204 No Content의 경우 body가 없음
    if (response.status === 204) {
      console.log("✅ Success: No content returned");
      return null;
    }

    const data = await response.json();
    console.log(`✅ Success: Received data`, data);
    return data;
  } catch (error) {
    console.error(`💥 API call failed: ${endpoint}`, error);
    throw error;
  }
}

// 영화 관리 API
export const movieApi = {
  // 모든 영화 조회
  getAllMovies: () => apiCall("/admin/movies"),

  // 영화 생성
  createMovie: (movieData: any) =>
    apiCall("/admin/movies", {
      method: "POST",
      body: JSON.stringify(movieData),
    }),

  // 영화 수정
  updateMovie: (movieId: number, movieData: any) =>
    apiCall(`/admin/movies/${movieId}`, {
      method: "PUT",
      body: JSON.stringify(movieData),
    }),

  // 영화 삭제
  deleteMovie: (movieId: number) =>
    apiCall(`/admin/movies/${movieId}`, {
      method: "DELETE",
    }),

  // 영화 장르 수정
  updateMovieGenres: async (movieId: number, genreIds: number[]) => {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_API_BASE_URL}/admin/movie-genre/${movieId}`,
      {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${localStorage.getItem("admin_token")}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ movieGenres: genreIds }),
      }
    );

    if (res.status === 204) return; // ✅ No Content면 json() 하지 말기
    if (!res.ok) throw new Error("장르 수정 실패");

    const contentType = res.headers.get("Content-Type");
    if (contentType?.includes("application/json")) {
      return await res.json();
    } else {
      return; // 빈 응답일 경우 아무것도 하지 않음
    }
  },

  // 영화 배우 수정
  updateMovieActors: async (movieId: number, actorIds: number[]) => {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_API_BASE_URL}/admin/movie-actor/${movieId}`,
      {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${localStorage.getItem("admin_token")}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ movieActors: actorIds }),
      }
    );

    if (res.status === 204) return;
    if (!res.ok) throw new Error("배우 수정 실패");

    const contentType = res.headers.get("Content-Type");
    if (contentType?.includes("application/json")) {
      return await res.json();
    } else {
      return;
    }
  },
};

// 배우 관리 API
export const actorApi = {
  // 모든 배우 조회
  getAllActors: () => apiCall("/admin/actors"),

  // 배우 생성
  createActor: (actorData: any) =>
    apiCall("/admin/actors", {
      method: "POST",
      body: JSON.stringify(actorData),
    }),

  // 배우 수정
  updateActor: (actorId: number, actorData: any) =>
    apiCall(`/admin/actors/${actorId}`, {
      method: "PUT",
      body: JSON.stringify(actorData),
    }),

  // 배우 삭제
  deleteActor: (actorId: number) =>
    apiCall(`/admin/actors/${actorId}`, {
      method: "DELETE",
    }),
};

// 장르 관리 API
export const genreApi = {
  // 모든 장르 조회
  getAllGenres: () => apiCall("/admin/genres"),

  // 장르 생성
  createGenre: (genreData: any) =>
    apiCall("/admin/genres", {
      method: "POST",
      body: JSON.stringify(genreData),
    }),

  // 장르 수정
  updateGenre: (genreId: number, genreData: any) =>
    apiCall(`/admin/genres/${genreId}`, {
      method: "PUT",
      body: JSON.stringify(genreData),
    }),

  // 장르 삭제
  deleteGenre: (genreId: number) =>
    apiCall(`/admin/genres/${genreId}`, {
      method: "DELETE",
    }),
};

// 상영 스케줄 관리 API
export const scheduleApi = {
  // 모든 상영일정 조회
  getAllSchedules: () => apiCall("/admin/schedules"),

  // 상영일정 생성 (간단)
  createSchedule: (scheduleData: {
    movieId: number;
    theaterId: number;
    scheduleStartTime: string;
    scheduleEndTime: string;
  }) =>
    apiCall("/admin/schedules", {
      method: "POST",
      body: JSON.stringify(scheduleData),
    }),

  // 상영일정 삭제
  deleteSchedule: (scheduleId: number) =>
    apiCall(`/admin/schedules/${scheduleId}`, {
      method: "DELETE",
    }),
};

// 상영관 관리 API
export const theaterApi = {
  // 모든 상영관 조회
  getAllTheaters: () => apiCall("/admin/theaters"),

  // 상영관과 좌석 함께 생성
  createTheater: (theaterData: {
    theaterName: string;
    rows: number;
    columns: number;
    layoutType?: string;
  }) =>
    apiCall("/admin/theaters", {
      method: "POST",
      body: JSON.stringify(theaterData),
    }),

  // 상영관 수정
  updateTheater: (theaterId: number, theaterData: any) =>
    apiCall(`/admin/theaters/${theaterId}`, {
      method: "PUT",
      body: JSON.stringify(theaterData),
    }),

  // 상영관 삭제
  deleteTheater: (theaterId: number) =>
    apiCall(`/admin/theaters/${theaterId}`, {
      method: "DELETE",
    }),

  // 상영관 좌석 수 재계산
  recalculateSeats: (theaterId: number) =>
    apiCall(`/admin/theaters/${theaterId}/recalculate-seats`, {
      method: "PUT",
    }),

  // 특정 상영관의 좌석 조회
  getTheaterSeats: (theaterId: number) =>
    apiCall(`/admin/theaters/${theaterId}/seats`),

  // 특정 상영관의 모든 좌석 삭제
  deleteAllTheaterSeats: (theaterId: number) =>
    apiCall(`/admin/theaters/${theaterId}/seats`, {
      method: "DELETE",
    }),
};

// 좌석 관리 API
export const seatApi = {
  // 모든 좌석 조회
  getAllSeats: () => apiCall("/admin/seats"),

  // 좌석 생성 (개별)
  createSeat: (seatData: {
    theaterId: number;
    rowNumber: number;
    columnNumber: number;
  }) =>
    apiCall("/admin/seats", {
      method: "POST",
      body: JSON.stringify(seatData),
    }),

  // 좌석 일괄 생성 (권장)
  createSeatsInBulk: (bulkData: {
    theaterId: number;
    seats: Array<{ rowNumber: number; columnNumber: number }>;
  }) =>
    apiCall("/admin/seats/bulk", {
      method: "POST",
      body: JSON.stringify(bulkData),
    }),

  // 좌석 수정
  updateSeat: (
    seatId: number,
    seatData: { theaterId: number; rowNumber: number; columnNumber: number }
  ) =>
    apiCall(`/admin/seats/${seatId}`, {
      method: "PUT",
      body: JSON.stringify(seatData),
    }),

  // 좌석 삭제
  deleteSeat: (seatId: number) =>
    apiCall(`/admin/seats/${seatId}`, {
      method: "DELETE",
    }),
};

// 쿠폰 관리 API
export const couponApi = {
  // 모든 쿠폰 조회
  getAllCoupons: () => apiCall("/admin/coupons"),

  // 쿠폰 생성
  createCoupon: (couponData: any) =>
    apiCall("/admin/coupons", {
      method: "POST",
      body: JSON.stringify(couponData),
    }),

  // 쿠폰 수정
  updateCoupon: (couponId: number, couponData: any) =>
    apiCall(`/admin/coupons/${couponId}`, {
      method: "PUT",
      body: JSON.stringify(couponData),
    }),

  // 쿠폰 삭제
  deleteCoupon: (couponId: number) =>
    apiCall(`/admin/coupons/${couponId}`, {
      method: "DELETE",
    }),
};

// 사용자 관리 API
export const userApi = {
  // 모든 사용자 조회
  getAllUsers: () => apiCall("/admin/users"),

  // 사용자 정보 수정
  updateUser: (customerInputId: string, userData: any) =>
    apiCall(`/admin/users/${customerInputId}`, {
      method: "PUT",
      body: JSON.stringify(userData),
    }),

  // 사용자 삭제
  deleteUser: (customerInputId: string) =>
    apiCall(`/admin/users/${customerInputId}`, {
      method: "DELETE",
    }),

  // 사용자 등급 직접 변경 (관리자용)
  updateUserLevelDirect: (customerInputId: string, levelId: number) =>
    apiCall(`/admin/users/${customerInputId}/level?levelId=${levelId}`, {
      method: "PUT",
    }),

  // 특정 사용자에게 쿠폰 발급
  issueCouponToUser: (customerInputId: string, couponId: number) =>
    apiCall(`/admin/issue-coupon/${customerInputId}/${couponId}`, {
      method: "POST",
    }),

  // 특정 사용자의 쿠폰 발급 취소
  revokeCouponFromUser: (customerInputId: string, couponId: number) =>
    apiCall(`/admin/revoke-coupon/${customerInputId}/${couponId}`, {
      method: "DELETE",
    }),

  // 특정 사용자의 발급된 쿠폰 목록 조회
  getUserCoupons: (customerInputId: string) =>
    apiCall(`/admin/customer-coupons/${customerInputId}`),

  // 사용자 등급 업데이트 (기존 방식 - 티켓 수 기반)
  updateUserLevel: (customerInputId: string, ticketCount: number) =>
    apiCall(`/level/update/${customerInputId}?ticketCount=${ticketCount}`, {
      method: "POST",
    }),
};

// 등급 관리 API
export const levelApi = {
  // 모든 등급 조회
  getAllLevels: () => apiCall("/admin/client-levels"),

  // 등급 생성
  createLevel: (levelData: any) =>
    apiCall("/admin/client-levels", {
      method: "POST",
      body: JSON.stringify(levelData),
    }),

  // 등급 수정
  updateLevel: (levelId: number, levelData: any) =>
    apiCall(`/admin/client-levels/${levelId}`, {
      method: "PUT",
      body: JSON.stringify(levelData),
    }),

  // 등급 삭제
  deleteLevel: (levelId: number) =>
    apiCall(`/admin/client-levels/${levelId}`, {
      method: "DELETE",
    }),
};

// 대시보드 통계 API (백엔드에 통계 API가 있다면 사용)
export const dashboardApi = {
  // 대시보드 통계 조회
  getStats: () => apiCall("/admin/dashboard/stats"),
};
